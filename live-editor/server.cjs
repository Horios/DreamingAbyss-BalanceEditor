#!/usr/bin/env node
/* 即時平衡器本機伺服器：
 * 以遊戲資料夾為網站根目錄，並在 index.html 注入 live-editor.js（同源，平衡器可直接操作遊戲）。
 * 另提供：
 *   GET  /__live-editor/status   遊戲資料夾與 git 狀態
 *   POST /__live-editor/publish  在暫存工作樹中寫入平衡模組檔、建立新分支並提交（可選推送），不動遊戲資料夾的檔案與目前分支
 * 用法：node live-editor/server.cjs [遊戲資料夾] [--port 8787]
 * 預設遊戲資料夾為 ../DreamingAbyss（與本 repository 並列）。
 */
'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),os=require('node:os');
const args=process.argv.slice(2);
const portIndex=args.indexOf('--port');
const PORT=Number(portIndex>=0?args.splice(portIndex,2)[1]:process.env.PORT)||8787;
const GAME=path.resolve(args[0]||process.env.GAME_DIR||path.join(__dirname,'..','..','DreamingAbyss'));
// 依序注入頁面的編輯器程式
const EDITOR_FILES=['editor-model.cjs','live-editor.js'];
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.cjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.gif':'image/gif','.ico':'image/x-icon','.woff2':'font/woff2','.woff':'font/woff','.mp3':'audio/mpeg','.ogg':'audio/ogg','.wav':'audio/wav'};

function gitAt(dir,...a){return cp.execFileSync('git',['-C',dir,...a],{encoding:'utf8',stdio:['ignore','pipe','pipe'],maxBuffer:1<<28}).trim();}
const git=(...a)=>gitAt(GAME,...a);
const gitOk=(...a)=>{try{git(...a);return true;}catch{return false;}};
const gitConfig=key=>{try{return git('config',key);}catch{return '';}};
const errorText=e=>String(e?.stdout||'').trim()+'\n'+String(e?.stderr||e?.message||e).trim();
function gitStatus(){
 try{git('rev-parse','--is-inside-work-tree');}catch{return {git:false,game:GAME};}
 const branch=git('rev-parse','--abbrev-ref','HEAD');
 const dirty=git('status','--porcelain','--','data').length>0;
 return {git:true,game:GAME,branch,dirty,head:git('rev-parse','HEAD')};
}
function json(res,code,obj){res.writeHead(code,{'Content-Type':TYPES['.json'],'Cache-Control':'no-store'});res.end(JSON.stringify(obj));}
function readBody(req,limit=64<<20){return new Promise((resolve,reject)=>{let size=0;const chunks=[];req.on('data',c=>{size+=c.length;if(size>limit){reject(Error('資料過大'));req.destroy();}else chunks.push(c);});req.on('end',()=>resolve(Buffer.concat(chunks).toString('utf8')));req.on('error',reject);});}

// 只接受本機頁面：檢查 Host（擋 DNS rebinding）與 Origin
const LOCAL_HOST=/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i;
const localRequest=req=>LOCAL_HOST.test(req.headers.host||'')&&(!req.headers.origin||LOCAL_HOST.test(req.headers.origin.replace(/^https?:\/\//,'')));

// 遊戲規定每個提交都要把預覽版號升一步（scripts/check-preview-version.cjs）；平衡調整升尾碼。
function bumpPreviewVersion(dir){
 const file=path.join(dir,'data','preview-version.json');if(!fs.existsSync(file))return null;
 const raw=fs.readFileSync(file,'utf8');let data;try{data=JSON.parse(raw);}catch{return null;}
 const m=/^v(\d+)\.(\d{3})(?:\.(\d{2}))?$/.exec(data.version||'');if(!m)return null;
 const patch=Number(m[3]||0),main=Number(m[1])*1000+Number(m[2]);
 const next=patch<99?'v'+m[1]+'.'+m[2]+'.'+String(patch+1).padStart(2,'0'):'v'+Math.floor((main+1)/1000)+'.'+String((main+1)%1000).padStart(3,'0');
 fs.writeFileSync(file,raw.replace(data.version,next));return {file:'data/preview-version.json',from:data.version,to:next};
}
let publishing=false;
async function publish(req,res){
 if(!/^application\/json\b/i.test(req.headers['content-type']||''))return json(res,415,{ok:false,error:'只接受 JSON 請求'});
 let body;try{body=JSON.parse(await readBody(req));}catch(e){return json(res,400,{ok:false,error:'請求格式錯誤：'+e.message});}
 const st=gitStatus();if(!st.git)return json(res,400,{ok:false,error:'遊戲資料夾不是 git repository'});
 if(st.dirty)return json(res,409,{ok:false,error:'遊戲資料夾的 data/ 有未提交的修改，請先處理'});
 const branch=String(body?.branch||'').trim();
 if(!/^[\w.\-/]+$/.test(branch)||branch.startsWith('-')||branch.includes('..')||!gitOk('check-ref-format','--branch',branch))return json(res,400,{ok:false,error:'分支名稱不合法'});
 if(gitOk('show-ref','--verify','--quiet','refs/heads/'+branch))return json(res,409,{ok:false,error:'分支「'+branch+'」已存在，請換一個名稱'});
 const files=body.files&&typeof body.files==='object'?body.files:{},names=Object.keys(files);if(!names.length)return json(res,400,{ok:false,error:'沒有檔案'});
 const inData=(dir,n)=>path.resolve(dir,n).startsWith(path.join(dir,'data')+path.sep);
 for(const n of names)if(!n.startsWith('data/')||!inData(GAME,n)||typeof files[n]!=='string')return json(res,400,{ok:false,error:'不允許的檔案路徑：'+n});
 if(publishing)return json(res,409,{ok:false,error:'另一個提交正在進行'});
 publishing=true;
 // 在暫存工作樹中提交：遊戲資料夾的檔案、暫存區與目前分支都不受影響
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'da-publish-')),tree=path.join(tmp,'game');let created=false,done=false;
 try{
  git('worktree','add','--quiet','-b',branch,tree,st.head);created=true;
  for(const n of names){const full=path.resolve(tree,n);fs.mkdirSync(path.dirname(full),{recursive:true});fs.writeFileSync(full,files[n]);}
  // 以遊戲自己的檢查確認模組、manifest 與整合檔一致
  let note='';
  const checker=path.join(tree,'scripts','balance-modules.cjs');
  if(fs.existsSync(checker)){try{cp.execFileSync(process.execPath,[checker,'check'],{cwd:tree,encoding:'utf8',stdio:['ignore','pipe','pipe']});note='模組檢查通過。';}
   catch(e){throw Error('遊戲模組檢查未通過：'+errorText(e));}}
  const version=bumpPreviewVersion(tree);if(version)note+='預覽版號 '+version.from+' → '+version.to+'。';
  gitAt(tree,'add','--',...names,...(version?[version.file]:[]));
  const title=String(body.message||'').trim().slice(0,500)||'平衡調整（即時平衡器）';
  const message=version&&!title.startsWith('v')?version.to+': '+title:title;
  gitAt(tree,'-c','user.name='+(process.env.GIT_AUTHOR_NAME||gitConfig('user.name')||'Live Balance Editor'),'-c','user.email='+(process.env.GIT_AUTHOR_EMAIL||gitConfig('user.email')||'live-editor@localhost'),'commit','--quiet','-m',message);
  const commit=gitAt(tree,'rev-parse','HEAD');done=true;
  let pushed=false;
  if(body.push){try{gitAt(tree,'push','-u','origin',branch);pushed=true;}catch(e){note+='推送失敗：'+errorText(e).trim()+'（已在本機提交）';}}
  return json(res,200,{ok:true,branch,commit,pushed,version:version?.to||null,note:note+'遊戲資料夾仍在 '+(st.branch==='HEAD'?st.head.slice(0,7):st.branch)+'，檔案未變動。'});
 }catch(e){
  return json(res,500,{ok:false,error:(e.stderr?errorText(e):String(e.message||e)).trim().slice(0,2000)});
 }finally{
  try{git('worktree','remove','--force',tree);}catch{}
  fs.rmSync(tmp,{recursive:true,force:true});try{git('worktree','prune');}catch{}
  // 只刪除這次建立、且沒有完成提交的分支
  if(created&&!done)try{git('branch','-D',branch);}catch{}
  publishing=false;
 }
}

if(require.main===module&&!fs.existsSync(path.join(GAME,'index.html'))){console.error('找不到遊戲 index.html：'+GAME+'\n請指定遊戲資料夾：node live-editor/server.cjs <路徑>');process.exit(1);}
const TAG=EDITOR_FILES.map(f=>'<script src="/__live-editor/'+f+'?v='+Date.now()+'"></script>').join('');
function injectEditor(html){let i=-1;for(const m of html.matchAll(/<\/body>/gi))i=m.index;return i<0?html+TAG:html.slice(0,i)+TAG+html.slice(i);}
function sendFile(res,file,type){const s=fs.createReadStream(file);s.on('open',()=>{res.writeHead(200,{'Content-Type':type});s.pipe(res);});s.on('error',()=>{if(!res.headersSent)res.writeHead(404);res.end();});}
const server=http.createServer((req,res)=>{
 if(!localRequest(req))return json(res,403,{ok:false,error:'只接受本機頁面的請求'});
 let rel;try{rel=decodeURIComponent(new URL(req.url,'http://localhost').pathname);}catch{res.writeHead(400,{'Content-Type':'text/plain; charset=utf-8'});return res.end('網址格式錯誤');}
 res.setHeader('Cache-Control','no-store');
 const editor=EDITOR_FILES.find(f=>rel==='/__live-editor/'+f);if(editor)return sendFile(res,path.join(__dirname,editor),TYPES['.js']);
 if(rel==='/__live-editor/status')return json(res,200,gitStatus());
 if(rel==='/__live-editor/publish'&&req.method==='POST')return void publish(req,res).catch(e=>{if(!res.headersSent)json(res,500,{ok:false,error:String(e?.message||e)});});
 if(rel.endsWith('/'))rel+='index.html';
 const file=path.join(GAME,path.normalize(rel).replace(/^([/\\])+/,''));
 if(rel.includes('\0')||!file.startsWith(GAME+path.sep)||path.relative(GAME,file).split(path.sep).some(x=>x.startsWith('.'))){res.writeHead(403);return res.end();}
 fs.stat(file,(err,st)=>{
  if(err||!st.isFile()){res.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'});return res.end('Not found');}
  const type=TYPES[path.extname(file).toLowerCase()]||'application/octet-stream';
  if(path.basename(file)==='index.html'){return fs.readFile(file,'utf8',(e,html)=>{if(e){res.writeHead(500);return res.end();}res.writeHead(200,{'Content-Type':type});res.end(injectEditor(html));});}
  sendFile(res,file,type);
 });
});
server.on('error',e=>{if(require.main!==module)return;console.error(e.code==='EADDRINUSE'?'連接埠 '+PORT+' 已被使用。請關閉另一個即時平衡器，或以 --port 指定其他連接埠。':String(e.message||e));process.exit(1);});
if(require.main===module)server.listen(PORT,'127.0.0.1',()=>console.log('夢淵 即時平衡器：http://localhost:'+PORT+'/\n遊戲資料夾：'+GAME));
module.exports={server,GAME};
