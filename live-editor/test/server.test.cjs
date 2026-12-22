#!/usr/bin/env node
/* server.cjs 的測試：在暫存的小型 git repository 上驗證靜態檔案、請求檢查與提交流程（不啟瀏覽器）。 */
'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),http=require('node:http'),cp=require('node:child_process');
const TMP=fs.mkdtempSync(path.join(os.tmpdir(),'da-server-test-')),GAME=path.join(TMP,'game');
const git=(...a)=>cp.execFileSync('git',['-C',GAME,...a],{encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
const write=(rel,text)=>{const f=path.join(GAME,rel);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,text);};
write('index.html','<body>遊戲</body>');write('js/a.js','a');write('data/balance.json','{"v":1}');write('data/preview-version.json','{"version":"v0.100"}');
write('scripts/balance-modules.cjs',"const s=require('fs').readFileSync('data/balance.json','utf8');if(s.includes('bad')){console.error('模組不一致');process.exit(1);}");
cp.execFileSync('git',['init','-q','-b','main',GAME]);git('add','-A');git('-c','user.name=t','-c','user.email=t@localhost','commit','-qm','init');
process.argv[2]=GAME;process.env.GIT_CONFIG_GLOBAL=os.devNull;
const {server}=require('../server.cjs');let port;
test.before(()=>new Promise(r=>server.listen(0,'127.0.0.1',()=>{port=server.address().port;r();})));
test.after(()=>{server.close();fs.rmSync(TMP,{recursive:true,force:true});});
const request=(url,{method='GET',headers={},body}={})=>new Promise((resolve,reject)=>{const r=http.request({host:'127.0.0.1',port,path:url,method,headers:{Host:'localhost:'+port,...headers}},res=>{let t='';res.setEncoding('utf8');res.on('data',d=>t+=d);res.on('end',()=>resolve({status:res.statusCode,text:t,json:()=>JSON.parse(t)}));});r.on('error',reject);r.end(body);});
const publish=(body,headers={})=>request('/__live-editor/publish',{method:'POST',headers:{'Content-Type':'application/json',...headers},body:JSON.stringify(body)});
const snapshot=()=>JSON.stringify([git('rev-parse','HEAD'),git('symbolic-ref','HEAD'),git('status','--porcelain'),fs.readFileSync(path.join(GAME,'js/a.js'),'utf8')]);

test('首頁注入編輯器程式，順序為資料邏輯在前',async()=>{const t=(await request('/')).text;assert.ok(t.indexOf('editor-model.cjs')>0&&t.indexOf('editor-model.cjs')<t.indexOf('live-editor.js'));assert.ok(t.endsWith('</body>'));
 for(const f of ['editor-model.cjs','live-editor.js'])assert.equal((await request('/__live-editor/'+f)).status,200);});
test('壞網址、資料夾外路徑與隱藏檔案被拒絕，伺服器繼續運作',async()=>{
 assert.equal((await request('/%E0%A4%A')).status,400);assert.equal((await request('/.git/config')).status,403);assert.notEqual((await request('/..%2f..%2fetc/passwd')).status,200);assert.equal((await request('/js/a.js')).status,200);});
test('非本機來源的請求被拒絕',async()=>{
 assert.equal((await request('/',{headers:{Host:'evil.example'}})).status,403);assert.equal((await publish({branch:'x',files:{'data/balance.json':'{}'}},{Origin:'https://evil.example'})).status,403);
 assert.equal((await request('/__live-editor/publish',{method:'POST',body:'{}'})).status,415);});
test('提交建立新分支並升版號，遊戲資料夾的檔案、暫存區與分支不變',async()=>{
 fs.writeFileSync(path.join(GAME,'js/a.js'),'未提交的修改');write('js/staged.js','s');git('add','js/staged.js');const before=snapshot();
 const r=await publish({branch:'balance/one',message:'調整',files:{'data/balance.json':'{"v":2}'}}),j=r.json();assert.equal(r.status,200,r.text);
 assert.equal(snapshot(),before);assert.equal(git('show','balance/one:data/balance.json'),'{"v":2}');assert.equal(JSON.parse(git('show','balance/one:data/preview-version.json')).version,'v0.100.01');
 assert.equal(git('show','--name-only','--format=%s','balance/one').replace(/\n+/g,'|'),'v0.100.01: 調整|data/balance.json|data/preview-version.json');
 assert.equal(j.commit,git('rev-parse','balance/one'));assert.equal(git('worktree','list').split('\n').length,1);});
test('分支已存在時拒絕，且既有分支保持不變',async()=>{
 const head=git('rev-parse','balance/one'),r=await publish({branch:'balance/one',files:{'data/balance.json':'{"v":3}'}});assert.equal(r.status,409);assert.match(r.json().error,/已存在/);assert.equal(git('rev-parse','balance/one'),head);});
test('模組檢查未通過時不留下分支與工作樹',async()=>{
 const before=snapshot(),r=await publish({branch:'balance/bad',files:{'data/balance.json':'bad'}});assert.equal(r.status,500);assert.match(r.json().error,/模組不一致/);
 assert.equal(snapshot(),before);assert.equal(git('branch','--list','balance/bad'),'');assert.equal(git('worktree','list').split('\n').length,1);});
test('推送失敗時保留本機提交並說明原因',async()=>{const j=(await publish({branch:'balance/push',push:true,files:{'data/balance.json':'{"v":4}'}})).json();assert.equal(j.ok,true);assert.equal(j.pushed,false);assert.match(j.note,/推送失敗/);assert.ok(git('rev-parse','balance/push'));});
test('不合法的分支名稱與 data 以外的檔案被拒絕',async()=>{
 for(const branch of ['','-x','a..b','a b','a.lock'])assert.equal((await publish({branch,files:{'data/balance.json':'{}'}})).status,400,branch);
 for(const f of ['js/a.js','data/../js/a.js','../x'])assert.equal((await publish({branch:'balance/x',files:{[f]:'x'}})).status,400,f);});
test('data 有未提交修改時拒絕提交',async()=>{write('data/balance.json','{"v":9}');assert.equal((await publish({branch:'balance/dirty',files:{'data/balance.json':'{}'}})).status,409);git('checkout','--','data');});
