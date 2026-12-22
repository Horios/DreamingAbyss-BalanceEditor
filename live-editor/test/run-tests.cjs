#!/usr/bin/env node
/* 即時平衡器整合測試：在 headless Chromium 中開啟真正的遊戲，逐項驗證平衡器功能。
 * 用法：node live-editor/test/run-tests.cjs [遊戲資料夾] [--only 群組名稱]
 * 預設遊戲資料夾為 ../DreamingAbyss。所有寫入都在遊戲的暫存 clone 上進行，不動原資料夾。
 * 各群組使用獨立的瀏覽器環境（存檔、草稿互不影響）並同時執行；群組內依序執行。
 */
'use strict';
const path=require('node:path'),fs=require('node:fs'),os=require('node:os'),cp=require('node:child_process');
let chromium;try{({chromium}=require('playwright'));}catch{try{({chromium}=require(path.join(cp.execSync('npm root -g',{encoding:'utf8'}).trim(),'playwright')));}catch{console.error('需要 playwright：npm i --no-save playwright && npx playwright install chromium');process.exit(1);}}
const args=process.argv.slice(2),onlyAt=args.indexOf('--only'),ONLY=onlyAt>=0?args.splice(onlyAt,2)[1]:'';
const GAME_SRC=path.resolve(args[0]||process.env.GAME_DIR||path.join(__dirname,'..','..','..','DreamingAbyss'));
const SERVER=path.join(__dirname,'..','server.cjs'),BUILD=path.join(__dirname,'..','build-html.cjs');
const PARALLEL=Math.max(1,Math.min(4,Number(process.env.TEST_PARALLEL)||os.cpus().length));
let passed=0,failed=0;
function assert(c,m){if(!c)throw Error(m||'assert failed');}
const git=(dir,...a)=>cp.execFileSync('git',['-C',dir,...a],{encoding:'utf8',stdio:['ignore','pipe','pipe'],maxBuffer:1<<28}).trim();
function startServer(game){
 const port=18000+Math.floor(Math.random()*20000),child=cp.spawn(process.execPath,[SERVER,game,'--port',String(port)],{stdio:['ignore','pipe','pipe']});
 return new Promise((resolve,reject)=>{let out='';child.stdout.on('data',d=>{out+=d;if(out.includes('http://'))resolve({url:'http://localhost:'+port+'/',stop:()=>child.kill()});});child.stderr.on('data',d=>out+=d);child.on('exit',c=>reject(Error('server exit '+c+': '+out)));setTimeout(()=>reject(Error('server timeout: '+out)),15000).unref();});
}
// 解開編輯器產生的 ZIP（不壓縮格式），回傳 {檔名:內容}
function unzip(buf){const files={};let i=0;while(buf.readUInt32LE(i)===0x04034b50){const size=buf.readUInt32LE(i+18),nl=buf.readUInt16LE(i+26),el=buf.readUInt16LE(i+28),from=i+30+nl+el;files[buf.slice(i+30,i+30+nl).toString()]=buf.slice(from,from+size).toString('utf8');i=from+size;}return files;}
const READY=()=>window.DreamingAbyssLiveEditor?.draft&&document.getElementById('da-live-editor');
const groups=[];const group=(name,fn)=>groups.push({name,fn});
const ITEM0='input[data-field=\'["items",0,"cost"]\']';

group('編輯',async({test,page,host,E,status,setField})=>{
  await test('分類依遊戲系統分組',async()=>{const names=await host.locator('.sysname').allInnerTexts();assert(names.length>1&&new Set(names).size===names.length&&names.includes('道具與裝備'),names.join());});

  await test('修改道具價格並套用到遊戲',async()=>{
   await host.locator('[data-cat=items]').click();await host.locator('.list .item').first().click();
   await setField('input[data-field=\'["items",0,"cost"]\']',777);
   assert(await E(()=>exportableBalance().items[0].cost)===777,'遊戲未套用');assert((await status()).includes('已套用'));});

  await test('參數顯示中文名稱與單位',async()=>{const t=await host.locator('.panel .body').innerText();assert(t.includes('價格')&&t.includes('賣出價格'),'缺中文名稱');});

  await test('驗證錯誤指到出錯欄位',async()=>{try{
   await setField('input[data-field=\'["items",0,"cost"]\']',-5);
   assert((await status()).includes('套用失敗'));assert(await host.locator('.field.err').count()>=1,'沒有標示錯誤欄位');
   assert(await host.locator('[data-status] a').count()>=1,'狀態列沒有欄位連結');
   assert((await host.locator('.note.warn').allInnerTexts()).some(t=>t.includes('負數')),'沒有數值範圍提示');
  }finally{await E(()=>{DreamingAbyssLiveEditor.draft.items[0].cost=777;DreamingAbyssLiveEditor.apply();});}});

  await test('代碼欄位提供選單與中文說明',async()=>{
   await host.locator('[data-cat=monsters]').click();await host.locator('.list .item').first().click();
   assert(await host.locator('select[data-field=\'["balanceSettings","monsters","catalog",0,"element"]\']').count()===1,'屬性不是下拉選單');
   assert(await host.locator('.sec').count()>=2,'欄位沒有分組');});

  await test('彈窗開啟時仍可定位並同步編輯同名資料',async()=>{try{
   // 名稱取自目前資料：一個名稱唯一且有冷卻的技能，與一種多筆掉落共用的素材
   const {skill,cd,mat}=await E(()=>{const d=DreamingAbyssLiveEditor.draft,all=JSON.stringify(d),rows=d.balanceSettings.drops.entries,defs=d.skillSystem.definitions;
    const s=defs.find(s=>s.timing?.cooldownSeconds>0&&!s.adapters&&defs.filter(x=>x.name.includes(s.name)).length===1&&all.split('"'+s.name+'"').length<=3);return {skill:s.name,cd:s.timing.cooldownSeconds,mat:rows.find(r=>r.type==='material'&&rows.filter(x=>x.name===r.name).length>1)?.name||rows.find(r=>r.type==='ore').name};});
   await E(([n,cd])=>{const m=document.getElementById('modal');m.innerHTML='<h2>技能</h2><article><h3>'+n+'</h3><p>冷卻 '+cd+' 秒</p></article>';m.showModal();},[skill,cd]);
   await page.waitForTimeout(200);
   assert(await E(()=>document.getElementById('da-live-editor').parentNode.id)==='modal','平衡器不在彈窗內');
   await host.locator('.head [data-act=pick-inspect]').click();await page.locator('#modal h3').click();await page.waitForTimeout(200);
   // 技能只列出本體，不列職業技能表的對照列；開啟後標示畫面上的數值
   const hits=host.locator('[data-act=inspect-open]').filter({hasText:skill});assert(await hits.count()===1,skill+' 列出 '+await hits.count()+' 筆');await hits.first().click();
   assert(await host.locator('.field.hl').count()>=1,'沒有標示畫面上的欄位');
   await E(n=>{const m=document.getElementById('modal').querySelector('article');m.innerHTML='<h3>'+n+'</h3><p>數量 1</p>';},mat);
   await host.locator('.head [data-act=pick-inspect]').click();await page.locator('#modal h3').click();await page.waitForTimeout(200);
   await host.locator(`[data-act=group-open][data-name="${mat}"]`).click();
   const n=await E(()=>DreamingAbyssLiveEditor.ui.group.paths.length);assert(n>=2,'同步筆數 '+n);
   await setField('input[data-field$=\',"quantityMax"]\']',4);
   const vals=await E(()=>{const E=DreamingAbyssLiveEditor;return E.ui.group.paths.map(p=>p.reduce((o,k)=>o?.[k],E.draft)?.quantityMax);});
   assert(vals.every(v=>v===4),'不是每筆都改到：'+vals);
   assert(await host.locator('.field input[disabled]').count()>=1,'識別碼沒有鎖定');
   // 取消勾選一筆後只改其餘
   await host.locator('[data-group-pick]').nth(1).uncheck();
   assert(await E(()=>DreamingAbyssLiveEditor.ui.group.paths.length)===n-1);
  }finally{await E(()=>{const m=document.getElementById('modal');m.innerHTML='<p>x</p>';if(m.open)m.close();});const x=host.locator('[data-act=group-exit]');if(await x.count())await x.click();}});

  await test('刪除前列出引用',async()=>{
   await host.locator('[data-cat=monsters]').click();await host.locator('.list .item').first().click();
   await host.locator('.card [data-act=del]').first().click();
   assert(await host.locator('.card.warn').count()===1,'沒有刪除確認');
   assert((await host.locator('.card.warn').innerText()).includes('引用'),'沒有列出引用');
   await host.locator('[data-act=del-cancel]').click();});

  await test('識別碼改名並更新引用',async()=>{try{
   const id=await E(()=>{const d=DreamingAbyssLiveEditor.draft;const refs=(d.shopSettings?.randomOffers?.entries||[]).concat(d.shopSettings?.fixedOffers?.entries||[]).filter(r=>r.type==='item').map(r=>r.key);return d.items.find(x=>refs.includes(x.id)&&x.type==='timedBoost')?.id;});
   assert(id,'找不到被商店引用的道具');
   const idx=await E(id=>DreamingAbyssLiveEditor.draft.items.findIndex(x=>x.id===id),id);
   await host.locator('[data-cat=items]').click();await host.locator(`.list .item[data-open='["items",${idx}]']`).click();
   await host.locator('[data-act=rename]').click();await host.locator('[data-rename]').fill(id+'_renamed');await host.locator('[data-act=rename-confirm]').click();await E(()=>DreamingAbyssLiveEditor.apply());
   const left=await E(id=>JSON.stringify(DreamingAbyssLiveEditor.draft).split('"'+id+'"').length-1,id);
   assert(left===0,'仍有 '+left+' 處舊識別碼');assert((await status()).includes('已套用'),await status());
   }finally{await host.locator('.foot [data-act=undo]').click();await E(()=>DreamingAbyssLiveEditor.apply());}});

  await test('表格檢視與批次調整',async()=>{
   await host.locator('[data-cat=items]').click();await host.locator('[data-act=toggle-table]').click();
   assert(await host.locator('table').count()===1);
   const before=await E(()=>DreamingAbyssLiveEditor.draft.items.map(x=>x.sellPrice));
   await host.locator('[data-batch-col]').selectOption('sellPrice');await host.locator('[data-batch-op]').selectOption('mul');await host.locator('[data-batch-val]').fill('2');
   await host.locator('[data-act=batch]').click();await page.waitForTimeout(500);
   const after=await E(()=>DreamingAbyssLiveEditor.draft.items.map(x=>x.sellPrice));
   assert(after.every((v,i)=>typeof before[i]!=='number'||Math.abs(v-before[i]*2)<1e-6),'批次結果錯誤');
   await host.locator('th[data-sort=sellPrice]').click();
   await host.locator('.foot [data-act=undo]').click();await host.locator('[data-act=toggle-table]').click();});

  await test('全域搜尋',async()=>{await host.locator('[data-gsearch]').fill(await E(()=>DreamingAbyssLiveEditor.draft.balanceSettings.monsters.catalog[0].name));await page.waitForTimeout(200);assert(await host.locator('.list .item').count()>=1);await host.locator('[data-gsearch]').fill('');});
});

group('輸出',async({test,page,host,E,status,setField,url,TMP,GAME})=>{
  await host.locator('[data-cat=items]').click();await host.locator('.list .item').first().click();await setField(ITEM0,777);
  await test('改字時提示資料來源與文字覆寫',async()=>{
   await host.locator('.head [data-act=pick-text]').click();await page.locator('header .brand span').first().click();await page.waitForTimeout(200);
   await host.locator('[data-pending]').fill('夢淵X');await host.locator('[data-act=text-save]').click();await page.waitForTimeout(500);
   assert((await page.locator('header .brand').innerText()).includes('夢淵X'));
   await E(()=>{const d=document.createElement('p');d.id='t-src';d.textContent=DreamingAbyssLiveEditor.draft.skillSystem.definitions[0].description;document.body.appendChild(d);});
   await host.locator('.head [data-act=pick-text]').click();await page.locator('#t-src').click();await page.waitForTimeout(200);
   assert(await host.locator('[data-act=text-src]').count()>=1,'沒有列出資料來源');await host.locator('[data-act=text-cancel]').click();});

  await test('變更依系統分組、可排除並下載報告',async()=>{
   await host.locator('[data-tab=changes]').click();assert(await host.locator('.sec').count()>=1);
   const [dl]=await Promise.all([page.waitForEvent('download'),host.locator('[data-act=report]').click()]);
   const md=fs.readFileSync(await dl.path(),'utf8');assert(md.includes('# 夢淵 平衡調整報告'));});

  await test('匯出完整 JSON',async()=>{
   await host.locator('[data-tab=export]').click();
   const [dl]=await Promise.all([page.waitForEvent('download'),host.locator('.body [data-act=export]').click()]);
   const j=JSON.parse(fs.readFileSync(await dl.path(),'utf8'));assert(j.items[0].cost===777);assert(j.textOverrides.entries.some(x=>x.text==='夢淵X'));
   assert(await E(j=>EmberwildBalanceDocument.inspect(j).length,j)===0,'完整檢查不通過');});

  await test('輸出模組 ZIP',async()=>{
   const [dl]=await Promise.all([page.waitForEvent('download'),host.locator('[data-act=modules-changed]').click()]);
   const buf=fs.readFileSync(await dl.path());assert(buf.readUInt32LE(0)===0x04034b50,'不是 ZIP');
   const names=[];for(let i=0;i<buf.length-4;i++)if(buf.readUInt32LE(i)===0x02014b50){const n=buf.readUInt16LE(i+28);names.push(buf.slice(i+46,i+46+n).toString());}
   assert(names.includes('data/balance.json')&&names.includes('data/balance/manifest.json'),names.join(','));
   assert(names.some(n=>/^data\/balance\/items\//.test(n)),'沒有道具模組：'+names.join(','));});

  await test('排除變更後只匯出勾選部分',async()=>{
   await host.locator('[data-tab=changes]').click();await host.locator('[data-act=ex-none]').click();
   await host.locator('[data-tab=export]').click();
   const [dl]=await Promise.all([page.waitForEvent('download'),host.locator('.body [data-act=export]').click()]);
   const j=JSON.parse(fs.readFileSync(await dl.path(),'utf8'));assert(j.items[0].cost!==777,'被排除的變更仍匯出');
   await host.locator('[data-tab=changes]').click();await host.locator('[data-act=ex-all]').click();});

  await test('直接提交到遊戲分支（暫存 clone）',async()=>{
   await host.locator('[data-tab=export]').click();await page.waitForTimeout(500);
   await host.locator('[data-pub=branch]').fill('balance/test-run');await host.locator('[data-act=publish]').click();
   await page.waitForFunction(()=>/已提交|提交失敗/.test(document.getElementById('da-live-editor').shadowRoot.querySelector('[data-status]').textContent),null,{timeout:60000});
   const s=await status();assert(s.includes('已提交'),s);
   const files=cp.execFileSync('git',['-C',GAME,'show','--name-only','--format=','balance/test-run'],{encoding:'utf8'});
   assert(files.includes('data/balance.json'),files);
   const dir=path.join(TMP,'published');git(GAME,'worktree','add','--quiet','--detach',dir,'balance/test-run');
   for(const c of [['balance-modules.cjs','check'],['check-preview-version.cjs']])cp.execFileSync(process.execPath,[path.join(dir,'scripts',c[0]),...c.slice(1)],{cwd:dir,stdio:'pipe'});
   const doc=JSON.parse(fs.readFileSync(path.join(dir,'data','balance.json'),'utf8'));assert(doc.items[0].cost===777,'提交內容錯誤');assert(git(GAME,'status','--porcelain')==='','遊戲資料夾被改動');});

  await test('ZIP 解壓到遊戲後通過模組檢查並可正常啟動',async()=>{
   const dir=path.join(TMP,'zip-game');cp.execFileSync('git',['clone','--quiet',GAME,dir]);
   const [dl]=await Promise.all([page.waitForEvent('download'),host.locator('[data-act=modules-all]').click()]);
   const files=unzip(fs.readFileSync(await dl.path()));assert(Object.keys(files).length>30,'檔案數 '+Object.keys(files).length);
   for(const [n,t] of Object.entries(files)){fs.mkdirSync(path.dirname(path.join(dir,n)),{recursive:true});fs.writeFileSync(path.join(dir,n),t);}
   cp.execFileSync(process.execPath,[path.join(dir,'scripts','balance-modules.cjs'),'check'],{cwd:dir,stdio:'pipe'});
   const changed=git(dir,'status','--porcelain').split('\n').map(x=>x.trim().split(' ').pop());assert(changed.every(f=>/^data\/balance(\.json|\/manifest\.json|\/items\/items\.json|\/systems\/shop\.json|\/meta\/document\.json)$/.test(f)),'改到不相干的檔案：'+changed);
   const s=await startServer(dir);try{const p=await page.context().browser().newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(s.url);await p.waitForFunction(READY,null,{timeout:60000});
    assert(await p.evaluate(()=>exportableBalance().items[0].cost)===777,'遊戲沒有讀到新數值');assert(!errs.length,errs.join());await p.close();}finally{s.stop();}});

  await test('匯出的 JSON 可由遊戲匯入，也可由編輯器匯入且差異相同',async()=>{
   const doc=await E(()=>JSON.stringify(DreamingAbyssLiveEditor.selectedDoc())),n=await E(()=>DreamingAbyssLiveEditor.changes.length);
   const p=await (await page.context().browser().newContext()).newPage();p.on('dialog',d=>d.accept());await p.goto(url);await p.waitForFunction(READY,null,{timeout:60000});
   const ok=await p.evaluate(async t=>{const r=await importBalanceJSON({target:{files:[new File([t],'a.json')],value:''}});return [r,exportableBalance().items[0].cost,exportableBalance().textOverrides?.entries?.length];},doc);assert(ok[0]===true&&ok[1]===777&&ok[2]>=1,JSON.stringify(ok));
   const runtime=await p.evaluate(()=>JSON.stringify(exportableBalance()));
   // 發布格式與遊戲執行期匯出的格式都要得到相同的變更數
   await p.evaluate(()=>{localStorage.clear();});await p.reload();await p.waitForFunction(READY,null,{timeout:60000});const h=p.locator('#da-live-editor');await h.locator('button.fab').click();
   for(const [name,text] of [['發布格式',doc],['執行期格式',runtime]]){
    await h.locator('[data-tab=export]').click();await h.locator('[data-import]').setInputFiles({name:'in.json',mimeType:'application/json',buffer:Buffer.from(text)});
    await p.waitForFunction(()=>/已匯入|匯入失敗/.test(document.getElementById('da-live-editor').shadowRoot.querySelector('[data-status]').textContent));
    const got=await p.evaluate(()=>[DreamingAbyssLiveEditor.changes.length,DreamingAbyssLiveEditor.draft.items[0].cost,document.getElementById('da-live-editor').shadowRoot.querySelector('[data-status]').textContent]);
    assert(got[0]===n&&got[1]===777,name+'：'+JSON.stringify(got)+' 應為 '+n);
    await p.evaluate(()=>{const e=DreamingAbyssLiveEditor;while(e.changes.length)e.undo();});}
   await p.context().close();});
});

group('寶石與圖示',async({test,page,host,E})=>{
  await test('寶石顯示名稱並可修改各階名稱',async()=>{
   await host.locator('[data-tab=data]').click();await host.locator('[data-cat=gems]').click();
   const want=await E(()=>{const g=DreamingAbyssLiveEditor.draft.skillSystem.gems[0].base;return g.unit==='ratio'?Math.round(g.values[0]*1e4)/100+'%':String(g.values[0]);});assert((await host.locator('.list').innerText()).includes('+'+want),'清單沒有顯示寶石效果 +'+want);
   await host.locator('.list .item').first().click();
   const f=host.locator('input[data-field*="displayName"]').first();await f.fill('測試寶石・1階');await f.dispatchEvent('change');await E(()=>DreamingAbyssLiveEditor.apply());
   assert(await E(()=>GEMS[0].name)==='測試寶石・1階','遊戲寶石名稱未更新');
   await host.locator('.foot [data-act=undo]').click();await E(()=>DreamingAbyssLiveEditor.apply());
  });

  await test('資料格式版本為唯讀',async()=>{
   const r=await E(()=>{const e=DreamingAbyssLiveEditor,bad=[];let n=0;const walk=(v,p)=>{if(v&&typeof v==='object')for(const k in v){const q=p.concat(Array.isArray(v)?Number(k):k);if(/^version$|Version$/.test(k)&&typeof v[k]==='number'){n++;if(!e.unusedField(q))bad.push(q.join('.'));}else walk(v[k],q);}};walk(e.draft,[]);return {n,bad};});
   assert(r.n>5&&!r.bad.length,JSON.stringify(r));});
  await test('修改寶石數值時自動產生的說明一併更新，自訂說明保留，復原後還原',async()=>{
   const r=await E(()=>{const e=DreamingAbyssLiveEditor,row=id=>e.draft.inventoryIcons.find(r=>r.kind==='gem'&&r.key===id).description,gem=k=>d=>d.skillSystem.gems.find(g=>g.kind===k);
    const was=row('gem-life-1'),n=e.changes.length;e.edit(d=>{gem('life')(d).base.values[0]=77;});const auto=row('gem-life-1');e.undo();const back=row('gem-life-1');
    e.edit(d=>{d.inventoryIcons.find(r=>r.key==='gem-life-1').description='自訂說明';});e.edit(d=>{gem('life')(d).base.values[0]=78;});const own=row('gem-life-1');e.undo();e.undo();return {was,auto,back,own,left:e.changes.length-n,describe:!!globalThis.EmberwildGemIds?.describe};});
   assert(r.auto===(r.describe?'生命 +77':r.was)&& /* 舊版遊戲不產生說明，內容不變 */ r.back===r.was&&r.own==='自訂說明'&&r.left===0,JSON.stringify(r));});

  await test('圖示製作器：繪製 SVG 並套用到技能與裝備',async()=>{
   if(!(await host.locator('.panel').count()))await host.locator('button.fab').click();
   await host.locator('[data-tab=icons]').click();
   const before=await E(()=>(DreamingAbyssLiveEditor.draft.skillIcons||[]).length);
   await host.locator('[data-im-act=example]').click();
   assert(await E(()=>DreamingAbyssLiveEditor.draft.skillIcons.length)===before+1,'沒有新增圖示');
   const box=await host.locator('[data-im-canvas]').boundingBox(),at=(x,y)=>[box.x+box.width*x,box.y+box.height*y];
   const drag=async(a,b)=>{await page.mouse.move(...a);await page.mouse.down();await page.mouse.move(...b,{steps:5});await page.mouse.up();};
   await host.locator('[data-im-tool=line]').click();await drag(at(.2,.2),at(.7,.8));
   await host.locator('[data-im-tool=curve]').click();await drag(at(.15,.85),at(.85,.85));
   await host.locator('[data-im-tool=erase]').click();await drag(at(.3,.85),at(.6,.85));
   await host.locator('[data-im-add=rect]').click();await host.locator('[data-im-tool=fill]').click();await page.mouse.click(...at(.5,.5));
   const layers=await E(()=>DreamingAbyssLiveEditor.draft.skillIcons.at(-1).layers);
   assert(layers.length===5,'圖層數 '+layers.length);assert(layers[2].kind==='line'&&layers[3].kind==='curve','直線／曲線');
   assert(layers[3].eraseStrokes?.length===1,'沒有擦除');assert(layers[4].filled===true,'沒有填色');
   await host.locator('[data-im-lucide]').first().click();
   assert((await E(()=>DreamingAbyssLiveEditor.draft.skillIcons.at(-1).layers[4].icon)).startsWith('lucide:'),'Lucide 沒有套用');
   const id=await E(()=>DreamingAbyssLiveEditor.draft.skillIcons.at(-1).id),skill=await E(()=>DreamingAbyssLiveEditor.draft.skillSystem.definitions.find(s=>s.adapter?.kind==='core'&&!s.adapters).name);
   await host.locator('[data-im-tsearch]').fill(skill);await host.locator('[data-im-target]').first().click();await host.locator('[data-im-act=assign]').click();
   await host.locator('[data-im-tsearch]').fill('裝備');await host.locator('[data-im-target]').first().click();await host.locator('[data-im-act=assign]').click();
   await E(()=>DreamingAbyssLiveEditor.apply());
   const r=await E(({id,skill})=>{const d=DreamingAbyssLiveEditor.draft,s=d.skillSystem.definitions.find(x=>x.name===skill),g=exportableBalance();
    return {skill:s.iconType,legacy:d.classes.flatMap(c=>c.skills||[]).find(r=>r.id===s.id)?.iconType,inv:d.inventoryIcons.filter(x=>x.iconType==='custom:'+id).length,game:(g.skillIcons||[]).some(x=>x.id===id),gameInv:(g.inventoryIcons||[]).some(x=>x.iconType==='custom:'+id)};},{id,skill});
   assert(r.skill==='custom:'+id&&r.legacy==='custom:'+id,'技能沒有套用 '+JSON.stringify(r));assert(r.inv===1&&r.gameInv,'裝備沒有套用');assert(r.game,'遊戲沒有收到圖示');
   await host.locator('[data-im-act=delete]').click();await host.locator('[data-im-act=delete]').click();
   const after=await E(({id,skill})=>{const d=DreamingAbyssLiveEditor.draft;return {gone:!d.skillIcons.some(x=>x.id===id),skill:d.skillSystem.definitions.find(x=>x.name===skill).iconType,inv:d.inventoryIcons.filter(x=>x.iconType==='custom:'+id).length};},{id,skill});
   assert(after.gone&&after.skill==='auto'&&after.inv===0,'刪除後引用未清除 '+JSON.stringify(after));
   await E(()=>DreamingAbyssLiveEditor.apply());
  });
});

group('操作',async({test,page,host,E,status,setField,open,errors})=>{
  const ed=fn=>E(fn),items=async()=>{await host.locator('[data-tab=data]').click();await host.locator('[data-cat=items]').click();};
  await test('返回清單回到原本的分類與捲動位置',async()=>{
   await items();await host.locator('.body').evaluate(b=>{b.scrollTop=260;});await host.locator('.list .item').nth(9).click();
   assert(await host.locator('.body').evaluate(b=>b.scrollTop)===0,'開啟資料後沒有從頂端開始');
   await host.locator('[data-act=back]').click();assert(await E(()=>DreamingAbyssLiveEditor.ui.cat)==='items','分類改變');
   assert(Math.abs(await host.locator('.body').evaluate(b=>b.scrollTop)-260)<3,'捲動位置沒有恢復');});
  await test('改完欄位直接點按鈕，第一次點擊就有效',async()=>{
   await host.locator('.list .item').first().click();await host.locator(ITEM0).fill('123');await host.locator('[data-act=pin]').click();
   const r=await E(()=>[DreamingAbyssLiveEditor.draft.items[0].cost,DreamingAbyssLiveEditor.ui.pins.length]);assert(r[0]===123&&r[1]===1,JSON.stringify(r));});
  await test('Tab 移到下一欄後焦點保留，自動套用不打斷輸入',async()=>{
   await host.locator(ITEM0).fill('124');await page.keyboard.press('Tab');
   const f=await E(()=>document.getElementById('da-live-editor').shadowRoot.activeElement?.tagName);assert(f,'焦點消失');
   const sell=host.locator('input[data-field=\'["items",0,"sellPrice"]\']');await sell.click();await sell.fill('');await page.keyboard.type('5');await page.waitForTimeout(1700);await page.keyboard.type('6');
   assert(await sell.inputValue()==='56','輸入被打斷：'+await sell.inputValue());await page.keyboard.press('Enter');
   assert(await E(()=>DreamingAbyssLiveEditor.draft.items[0].sellPrice)===56);});
  await test('中文輸入法組字期間搜尋框不會重建',async()=>{
   await items();const same=await E(()=>{const r=document.getElementById('da-live-editor').shadowRoot,i=r.querySelector('[data-filter]');i.focus();i.dispatchEvent(new CompositionEvent('compositionstart'));i.value='ㄐㄧㄣ';i.dispatchEvent(new InputEvent('input',{bubbles:true,isComposing:true}));return r.querySelector('[data-filter]')===i&&r.activeElement===i&&i.value==='ㄐㄧㄣ';});
   assert(same,'搜尋框被重建');await host.locator('[data-filter]').fill('');});
  await test('數字欄位清空時恢復原值，未寫入草稿',async()=>{
   await host.locator('.list .item').first().click();const f=host.locator(ITEM0),before=await f.inputValue();await f.fill('');await f.dispatchEvent('change');
   assert(await f.inputValue()===before,'沒有恢復');assert(await E(()=>DreamingAbyssLiveEditor.draft.items[0].cost)===Number(before));});
  await test('子項目的展開狀態在編輯後保留',async()=>{
   await host.locator('[data-cat=skills]').click();await host.locator('.list .item').first().click();const d=host.locator('.body details').first();
   const was=await d.evaluate(x=>x.open);await d.locator('summary').first().click({position:{x:4,y:6}});assert(await d.evaluate(x=>x.open)!==was,'沒有切換');
   const n=host.locator('.body > .field input[type=number]').first();await n.fill(String(Number(await n.inputValue())+1));await n.dispatchEvent('change');await page.waitForTimeout(1500);
   assert(await d.evaluate(x=>x.open)!==was,'展開狀態被重設');await host.locator('.foot [data-act=undo]').click();});
  await test('批次調整未填數值時不修改',async()=>{
   await E(()=>DreamingAbyssLiveEditor.apply()); // 先完成前一項「復原」的延遲套用，避免完成訊息蓋掉提示
   await items();await host.locator('[data-act=toggle-table]').click();const before=await E(()=>JSON.stringify(DreamingAbyssLiveEditor.draft.items));
   await host.locator('[data-batch-col]').selectOption('sellPrice');await host.locator('[data-act=batch]').click();
   assert(await E(()=>JSON.stringify(DreamingAbyssLiveEditor.draft.items))===before,'資料被改動');assert((await status()).includes('輸入數值'));await host.locator('[data-act=toggle-table]').click();});
  await test('表格可批次調整子欄位（技能冷卻秒數），遊戲戰鬥使用新數值',async()=>{
   await host.locator('[data-cat=skills]').click();await host.locator('[data-act=toggle-table]').click();
   const cols=await host.locator('[data-batch-col] option').evaluateAll(o=>o.map(x=>x.value));assert(cols.includes('timing.cooldownSeconds')&&!cols.includes('cooldown'),cols.join());
   await host.locator('[data-batch-col]').selectOption('timing.cooldownSeconds');await host.locator('[data-batch-op]').selectOption('add');await host.locator('[data-batch-val]').fill('2');await host.locator('[data-act=batch]').click();
   const r=await E(()=>{const e=DreamingAbyssLiveEditor;e.apply();const n=e.base.skillSystem.definitions.findIndex(s=>s.timing.cooldownSeconds>0),d=e.base.skillSystem.definitions[n];return [d.timing.cooldownSeconds,__EMBERWILD_SKILLS.byId(d.id).timing.cooldownSeconds,e.selectedDoc().skillSystem.definitions[n].timing.cooldownSeconds];});
   assert(r[1]===r[0]+2&&r[2]===r[0]+2,r.join());await host.locator('[data-act=toggle-table]').click();});
  await test('複製一筆後，只有新資料標為已修改，其他筆的原值正確',async()=>{
   await E(()=>{const e=DreamingAbyssLiveEditor;while(e.changes.length)e.undo();});await items();await host.locator('.list .item').nth(2).click();await host.locator('.card [data-act=dup]').click();await page.waitForTimeout(100);
   await items();assert(await host.locator('.list .item b').count()===1,'標記數 '+await host.locator('.list .item b').count());
   await host.locator('.list .item').nth(6).click();const orig=await E(()=>DreamingAbyssLiveEditor.base.items[5].cost);
   await setField('input[data-field=\'["items",6,"cost"]\']',orig+7);assert((await host.locator('.note.was').first().innerText()).includes('原值：'+orig),await host.locator('.note.was').first().innerText());
   await host.locator('.note.was [data-act=revert]').first().click();assert(await E(()=>DreamingAbyssLiveEditor.draft.items[6].cost)===orig&&await E(()=>DreamingAbyssLiveEditor.changes.length)===1,'還原錯誤');});
  await test('刪除前面的資料後，釘選與最近仍指向同一筆',async()=>{
   await E(()=>{const e=DreamingAbyssLiveEditor;e.ui.pins=[];e.openPath(['items',8]);});const id=await E(()=>DreamingAbyssLiveEditor.draft.items[8].id);await host.locator('[data-act=pin]').click();
   await E(()=>{DreamingAbyssLiveEditor.edit(d=>{d.items.splice(5,1);});DreamingAbyssLiveEditor.render();});
   assert(await E(()=>DreamingAbyssLiveEditor.ui.path[1])===7,'開啟中的資料位移');await items();await host.locator('.chips .chip').first().click();
   assert(await E(()=>{const e=DreamingAbyssLiveEditor;return e.draft.items[e.ui.path[1]].id;})===id,'釘選指向錯誤');await host.locator('.foot [data-act=undo]').click();});
  await test('沒有實際改變時不產生復原紀錄；取消改字不留下空資料',async()=>{
   const before=await E(()=>JSON.stringify(DreamingAbyssLiveEditor.changes));const f=host.locator('.body > .field input[type=number]').first();await f.dispatchEvent('change');
   await host.locator('.head [data-act=pick-text]').click();await page.locator('header .brand span').first().click();await host.locator('[data-act=text-cancel]').click();
   assert(await E(()=>JSON.stringify(DreamingAbyssLiveEditor.changes))===before);});
  await test('快捷鍵 Ctrl+S 會納入尚未離開的欄位',async()=>{
   await E(()=>DreamingAbyssLiveEditor.openPath(['items',0]));await host.locator(ITEM0).fill('321');await page.keyboard.press('Control+s');
   assert(await E(()=>exportableBalance().items[0].cost)===321);});
  await test('技能表列開啟技能本體，修改後遊戲與匯出檔一致',async()=>{
   await E(()=>{DreamingAbyssLiveEditor.openPath(['classes',0]);});await host.locator('[data-key=class-skills] .chip').first().click();
   const r=await E(()=>{const e=DreamingAbyssLiveEditor;return [e.ui.path.slice(0,2).join(),e.draft.skillSystem.definitions[e.ui.path[2]].id,e.draft.classes[0].skills[0].id];});assert(r[0]==='skillSystem,definitions'&&r[1]===r[2],r.join());
   const n=await E(()=>DreamingAbyssLiveEditor.changes.length);await setField(`input[data-field='${JSON.stringify([...(await E(()=>DreamingAbyssLiveEditor.ui.path)),'name'])}']`,'改過的技能');
   const v=await E(()=>[DreamingAbyssLiveEditor.changes.length,DreamingAbyssLiveEditor.selectedDoc().classes[0].skills[0].name,exportableBalance().classes[0].skills[0].name]);assert(v[0]===n+1&&v[1]==='改過的技能'&&v[2]==='改過的技能',JSON.stringify(v));});
  await test('變更可逐項與整筆還原',async()=>{
   await host.locator('[data-tab=changes]').click();const n=await E(()=>DreamingAbyssLiveEditor.changes.length);assert(n===3,'變更數 '+n);
   await host.locator('.diff [data-act=revert]').first().click();assert(await E(()=>DreamingAbyssLiveEditor.changes.length)===n-1);
   while(await host.locator('[data-act=revert-entity]').count())await host.locator('[data-act=revert-entity]').first().click();
   assert(await E(()=>JSON.stringify(DreamingAbyssLiveEditor.draft)===JSON.stringify(DreamingAbyssLiveEditor.base)),'還原後與發布版本不同');});
});

group('草稿',async({test,page,host,E,status,setField,open})=>{
  await host.locator('[data-cat=items]').click();await host.locator('.list .item').first().click();await setField(ITEM0,777);
  await test('測試工具（存檔外操作）在未進遊戲時提示',async()=>{await host.locator('[data-tab=test]').click();assert((await host.locator('.body').innerText()).includes('請先進入遊戲'));});

  await test('快捷鍵 Alt+B 開關面板',async()=>{await page.keyboard.press('Alt+KeyB');assert(await host.locator('.panel').count()===0);await page.keyboard.press('Alt+KeyB');assert(await host.locator('.panel').count()===1);});

  await test('重新整理後保留草稿',async()=>{await page.reload();await page.waitForFunction(()=>window.DreamingAbyssLiveEditor?.draft,null,{timeout:90000});await page.waitForTimeout(800);assert(await E(()=>exportableBalance().items[0].cost)===777);});

  await test('排除的變更在重新整理後仍然排除',async()=>{
   await E(()=>{const e=DreamingAbyssLiveEditor;e.edit(d=>{d.items[1].cost=888;});e.render();});await host.locator('[data-tab=changes]').click();
   await host.locator('[data-exclude]').nth(1).uncheck();await open();
   const r=await E(()=>{const d=DreamingAbyssLiveEditor.selectedDoc(),e=DreamingAbyssLiveEditor;return [d.items[0].cost,d.items[1].cost===e.base.items[1].cost,e.draft.items[1].cost];});
   assert(r[0]===777&&r[1]&&r[2]===888,JSON.stringify(r));});
  await test('同長度的改動也能保存',async()=>{await E(()=>{const e=DreamingAbyssLiveEditor;e.edit(d=>{d.items[0].cost=778;});});await open();assert(await E(()=>DreamingAbyssLiveEditor.draft.items[0].cost)===778);});
  await test('遊戲更新後沿用自己的修改、保留新版內容並列出重疊處',async()=>{
   const next=await E(()=>{const d=JSON.parse(JSON.stringify(DreamingAbyssLiveEditor.base));d.items[0].cost=55;d.items[4].cost+=9;return [JSON.stringify(d),d.items[4].cost];});
   await page.route('**/data/balance.json*',r=>r.fulfill({contentType:'application/json',body:next[0]}));await page.route('**/data/balance/manifest.json*',r=>r.fulfill({status:404,body:''}));
   await open();const r=await E(()=>{const e=DreamingAbyssLiveEditor;return {mine:e.draft.items[0].cost,fresh:e.draft.items[4].cost,c:e.conflicts.length,n:e.changes.length,game:exportableBalance().items[4].cost};});
   assert(r.mine===778&&r.fresh===next[1]&&r.game===next[1]&&r.c===1&&r.n===2,JSON.stringify(r));assert((await status()).includes('遊戲已更新'),await status());
   await host.locator('[data-tab=changes]').click();await host.locator('[data-act=conflict-new]').click();
   assert(await E(()=>DreamingAbyssLiveEditor.draft.items[0].cost)===55&&await host.locator('[data-act=conflict-ok]').count()===0,'採用新版失敗');
   await page.unroute('**/data/balance.json*');await page.unroute('**/data/balance/manifest.json*');});
  await test('沿用舊版平衡器留下的草稿',async()=>{
   await E(()=>{const d=exportableBalance(),k='da-live-editor-draft-v1';const o=JSON.parse(JSON.stringify(d));o.items[2].cost=4242;const s=JSON.stringify(d);let h=0;for(let i=0;i<s.length;i+=7)h=(h*31+s.charCodeAt(i))|0;localStorage.removeItem('da-live-editor-draft-v2');localStorage.setItem(k,JSON.stringify({base:'old',draft:o}));});
   await open();const r=await E(()=>{const e=DreamingAbyssLiveEditor;return [e.draft.items[2].cost,e.changes.filter(o=>o.path[1]?.v===e.base.items[2].id).length,localStorage.getItem('da-live-editor-draft-v1')];});
   assert(r[0]===4242&&r[1]===1&&r[2]===null,JSON.stringify(r));});
});

group('遊戲中',async({test,page,host,E,status})=>{
  await page.locator('text=空欄位').first().click();await page.waitForFunction(()=>typeof prologueFinishIntro==='function');
  await E(async()=>{prologueFinishIntro();const i=document.querySelector('input[type=text],input:not([type])');i.value='測試';i.dispatchEvent(new Event('input',{bubbles:true}));prologueConfirmName();prologuePickClass(0);prologueConfirmClass();});
  await page.waitForFunction(()=>state,null,{timeout:10000});
  await test('進入遊戲後測試工具可用，素材寫入正確欄位',async()=>{
   if(!(await host.locator('.panel').count()))await host.locator('button.fab').click();await host.locator('[data-tab=test]').click();
   const before=await E(()=>[state.gold,state.dust,state.materials?.粉塵??0]);
   await host.locator('[data-act=t-gold]').click();await host.locator('[data-t-mat]').fill('粉塵');await host.locator('[data-act=t-mat]').click();
   const after=await E(()=>[state.gold,state.dust,state.materials?.粉塵??0]);assert(after[0]===before[0]+10000&&after[1]===before[1]+20&&after[2]===before[2],JSON.stringify([before,after]));});
  await test('技能資料顯示依目前角色計算的傷害',async()=>{
   await E(()=>{const e=DreamingAbyssLiveEditor;e.openPath(['skillSystem','definitions',e.draft.skillSystem.definitions.findIndex(s=>s.power>0)]);});assert((await host.locator('.card .note.ref').first().innerText()).includes('目前角色攻擊'));});
  await test('套用後遊戲畫面重繪',async()=>{await E(()=>{window.__renders=0;const r=render;render=function(...a){window.__renders++;return r.apply(this,a);};DreamingAbyssLiveEditor.edit(d=>{d.items[0].cost=640;});DreamingAbyssLiveEditor.apply();});assert(await E(()=>window.__renders)>0);});
  await test('探索或戰鬥中不套用並說明原因，停止後自動套用',async()=>{
   await E(()=>{window.__busy=__EMBERWILD_TEAMS.busy;__EMBERWILD_TEAMS.busy=()=>true;const e=DreamingAbyssLiveEditor;e.edit(d=>{d.items[0].cost=650;});e.apply();});
   assert((await status()).includes('暫不接受'),await status());assert(await E(()=>exportableBalance().items[0].cost)===640);
   await E(()=>{__EMBERWILD_TEAMS.busy=window.__busy;});await page.waitForFunction(()=>exportableBalance().items[0].cost===650,null,{timeout:9000});assert((await status()).includes('已套用'));});
});

// 各分類的改名與複製：編輯器產生的結果必須能被遊戲接受並完整匯出
const LISTS={道具:['items'],技能:['skillSystem','definitions'],夥伴:['companions'],怪物:['balanceSettings','monsters','catalog'],地圖:['balanceSettings','maps','catalog'],狀態:['statusDefinitions'],職業:['classes'],任務:['story','quests'],信物:['companionTokens','catalog'],掉落:['balanceSettings','drops','entries'],許願池:['wishingLake','pools'],教學:['tutorials','modules'],支線:['balanceSettings','quests','design','side'],固定商品:['shopSettings','fixedOffers','entries']};
// 在頁面中執行一種操作，回傳遊戲與完整檢查的問題
const operate=({at,op})=>{
 const e=DreamingAbyssLiveEditor,M=__DA_EDITOR_MODEL__,copy=x=>JSON.parse(JSON.stringify(x)),out=[],n=M.resolve(e.draft,at).length;
 for(const i of new Set([0,n-1])){
  const old=M.resolve(e.draft,at)[i].id;if(op==='rename'&&/^(imbue|ward|elementTonic)_/.test(old))continue; // 內建元素道具不可改名
  e.edit(d=>op==='rename'?M.rename(d,at.concat(i),at[0]==='tutorials'?'zz_renamed':'zz-renamed'):M.duplicate(d,at.concat(i)));
  const doc=e.selectedDoc();let err='';try{validateBalanceConfig(copy(doc));}catch(x){err=x.message;}
  const issues=EmberwildBalanceDocument.inspect(copy(doc));if(err||issues.length)out.push(old+'：'+(err||JSON.stringify(issues[0])));
  if(!i&&!err){try{if(applyBalanceConfig(copy(doc),{persist:false})===false)out.push(old+'：遊戲拒絕套用');}catch(x){out.push(old+'：'+x.message);}}
  while(e.changes.length)e.undo();
 }
 return out;
};
for(const [op,name] of [['rename','改名'],['duplicate','複製']])group('各分類'+name,async({test,E})=>{
  await E(()=>{DreamingAbyssLiveEditor.ui.auto=false;});
  for(const [kind,at] of Object.entries(LISTS))if(op==='rename'||kind!=='職業')await test(name+'後遊戲接受並可完整匯出：'+kind,async()=>{const r=await E(operate,{at,op});assert(!r.length,r.join('\n'));});
});

// 每種結構的欄位各取一處，改值後套用並讀回：遊戲忽略的欄位必須在編輯器標為唯讀，其餘必須生效
for(const part of [0,1])group('欄位生效 '+(part+1),async({test,E})=>{
  await test('可編輯的欄位套用後生效，不生效的欄位為唯讀（第 '+(part+1)+' 部分）',async()=>{
   const r=await E(part=>{
    const e=DreamingAbyssLiveEditor,M=__DA_EDITOR_MODEL__,copy=x=>JSON.parse(JSON.stringify(x)),get=(o,p)=>p.reduce((x,k)=>x?.[k],o),found=new Map(),bad=[];let checked=0,rejected=0;e.ui.auto=false;
    const walk=(v,p)=>{if(['_reference','notes','skillIcons','textOverrides'].includes(p[0])||M.derivedSkillRow(p))return;if(v&&typeof v==='object'){for(const k of Object.keys(v))walk(v[k],p.concat(Array.isArray(v)?+k:k));return;}
     const k=p[p.length-1];if(typeof v==='string'?!/^(name|title|label|description|text|hint)$/.test(k):!['number','boolean'].includes(typeof v))return;if(/[vV]ersion$/.test(k))return;
     const shape=p.map(x=>typeof x==='number'?'*':e.base.classes.some(c=>c.id===x)||x==='shared'?'~':x).join('.');if(!found.has(shape))found.set(shape,p);};walk(e.base,[]);
    const bump=(v,k)=>typeof v==='boolean'?!v:typeof v==='string'?v+'改':v===99?98:Number.isInteger(v)?v+1:v*1.01;
    // 先以驗證（較快）二分找出遊戲接受的欄位，再整批套用並讀回；單一欄位仍被拒絕則略過（數值規則不允許，畫面會顯示原因）
    const make=list=>{const doc=copy(e.base),want=list.map(p=>{const o=get(doc,p.slice(0,-1)),k=p[p.length-1];return [p,o[k]=bump(o[k],k)];});M.syncSkills(doc);return {doc,want};};
    const halves=(list,f)=>{const n=list.length>>1;return [...f(list.slice(0,n)),...f(list.slice(n))];};
    const accepted=list=>{try{validateBalanceConfig(make(list).doc);return list;}catch{if(list.length===1){rejected++;return [];}return halves(list,accepted);}};
    const run=list=>{const {doc,want}=make(list);try{if(applyBalanceConfig(doc,{persist:false})===false)throw Error('busy');}catch{if(list.length===1){rejected++;return [];}return halves(list,run);}
     const now=copy(exportableBalance());for(const [p,v] of want){checked++;const got=get(now,p),works=got===v||typeof v==='number'&&Math.abs(got-v)<1e-9;if(works===!!e.unusedField(p))bad.push(p.join('.')+(works?' 有作用卻被標為唯讀':' 不生效：設為 '+JSON.stringify(v)+'，遊戲為 '+JSON.stringify(got)));}return [];};
    const all=[...found.values()].filter((_,i)=>i%2===part),fine=[];for(let i=0;i<all.length;i+=16)fine.push(...accepted(all.slice(i,i+16)));for(let i=0;i<fine.length;i+=100)run(fine.slice(i,i+100));
    return {bad,checked,rejected,total:all.length};},part);
   assert(!r.bad.length,r.bad.join('\n'));assert(r.checked>300&&r.checked+r.rejected===r.total,JSON.stringify(r));});
});

group('單檔 HTML',async({test,TMP,GAME,browser})=>{
  await test('打包後可直接開啟、編輯並輸出；資料含特殊字元時仍完整',async()=>{
   // 在資料中放入會影響內嵌的字串
   const dir=path.join(TMP,'bundle-game');cp.execFileSync('git',['clone','--quiet',GAME,dir]);const M=require(path.join(dir,'scripts','balance-modules.cjs'));void M;
   const f=path.join(dir,'data','balance','items','items.json'),odd="</script><!--$&$'";const items=JSON.parse(fs.readFileSync(f,'utf8'));items[0].description=odd;fs.writeFileSync(f,JSON.stringify(items,null,2)+'\n');cp.execFileSync(process.execPath,['scripts/balance-modules.cjs','build'],{cwd:dir,stdio:'pipe'});
   const out=path.join(TMP,'bundle.html');cp.execFileSync(process.execPath,[BUILD,dir,out],{stdio:'pipe'});
   const page=await (await browser.newContext({acceptDownloads:true})).newPage(),errs=[];page.on('pageerror',e=>errs.push(e.message));page.on('dialog',d=>d.accept());
   await page.goto('file://'+out);await page.waitForFunction(READY,null,{timeout:60000});const h=page.locator('#da-live-editor');
   assert(await page.evaluate(()=>DreamingAbyssLiveEditor.base.items[0].description)===odd,'特殊字元被改寫');
   const art=await page.evaluate(async()=>{const urls=[__DA_ART__('data/art/portraits/mage.webp'),__DA_ART__('data/art/monsters/forest-wolf.webp'),__DA_ART__('data/art/backgrounds/map0.webp')];
    const load=src=>new Promise(r=>{const i=new Image();i.onload=()=>r(i.naturalWidth>0);i.onerror=()=>r(false);i.src=src;});
    return {urls:await Promise.all(urls.map(load)),vars:/^url\("data:image/.test(getComputedStyle(document.documentElement).getPropertyValue('--da-art-backgrounds-map0-webp').trim())};});
   assert(art.urls.every(Boolean)&&art.vars,'圖片沒有內嵌：'+JSON.stringify(art));
   await h.locator('button.fab').click();await h.locator('[data-cat=items]').click();await h.locator('.list .item').first().click();await h.locator(ITEM0).fill('777');await h.locator('[data-tab=export]').click();
   const [dl]=await Promise.all([page.waitForEvent('download'),h.locator('[data-act=modules-changed]').click()]);const files=unzip(fs.readFileSync(await dl.path()));
   assert(JSON.parse(files['data/balance/items/items.json'])[0].cost===777&&files['data/balance/manifest.json'],Object.keys(files).join());assert(!errs.length,errs.join('\n'));await page.context().close();});
});

(async()=>{
 if(!fs.existsSync(path.join(GAME_SRC,'index.html'))){console.error('找不到遊戲：'+GAME_SRC);process.exit(1);}
 const TMP=fs.mkdtempSync(path.join(os.tmpdir(),'da-live-')),GAME=path.join(TMP,'game');
 cp.execFileSync('git',['clone','--quiet',GAME_SRC,GAME]);
 const server=await startServer(GAME),browser=await chromium.launch(),started=Date.now();
 const list=groups.filter(g=>!ONLY||g.name.includes(ONLY)),queue=list.slice();
 async function run({name,fn}){
  const lines=[],ctx=await browser.newContext({viewport:{width:1500,height:950},acceptDownloads:true}),page=await ctx.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
  const host=page.locator('#da-live-editor'),E=(f,a)=>page.evaluate(f,a),status=()=>host.locator('[data-status]').textContent();
  const test=async(title,run)=>{const t=Date.now();try{await run();passed++;lines.push('  ✔ '+title+' ('+(Date.now()-t)+'ms)');}catch(e){failed++;if(process.env.SHOTS)try{await page.screenshot({path:path.join(process.env.SHOTS,'fail-'+failed+'.png')});}catch{}lines.push('  ✘ '+title+'\n      '+String(e&&e.stack||e).split('\n').slice(0,6).join('\n      '));}};
  const open=async()=>{await page.goto(server.url);await page.waitForFunction(READY,null,{timeout:90000});};
  const setField=async(sel,val)=>{const i=host.locator(sel).first();await i.fill(String(val));await i.dispatchEvent('change');await E(()=>DreamingAbyssLiveEditor.apply());};
  try{
   if(name!=='單檔 HTML'){await open();await host.locator('button.fab').click();}
   await fn({test,page,host,E,status,setField,open,errors,url:server.url,browser,TMP,GAME});
   await test('頁面沒有執行錯誤',async()=>assert(!errors.length,errors.join('\n')));
  }catch(e){failed++;lines.push('  ✘ 群組中斷：'+String(e&&e.stack||e).split('\n').slice(0,5).join('\n      '));}
  await ctx.close();console.log(name+'\n'+lines.join('\n'));
 }
 try{await Promise.all(Array.from({length:Math.min(PARALLEL,queue.length)},async()=>{while(queue.length)await run(queue.shift());}));}
 finally{await browser.close();server.stop();fs.rmSync(TMP,{recursive:true,force:true});}
 console.log('\n'+passed+'／'+(passed+failed)+' 通過（'+Math.round((Date.now()-started)/1000)+' 秒）');
 process.exit(failed||!passed?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
