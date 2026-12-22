#!/usr/bin/env node
/* editor-model.cjs 的單元測試（不啟瀏覽器）。用法：node live-editor/test/model.test.cjs [遊戲資料夾] */
'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const M=require('../editor-model.cjs');
const GAME=path.resolve(process.env.GAME_DIR||path.join(__dirname,'..','..','..','DreamingAbyss'));
const DOC=JSON.parse(fs.readFileSync(path.join(GAME,'data','balance.json'),'utf8'));
const copy=()=>M.clone(DOC);
const inspect=(()=>{const D=require(path.join(GAME,'js','balance','balance-document.js'));return doc=>D.inspect(M.clone(doc));})();
// 固定種子的亂數，失敗時可重現
const random=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const roundTrip=(base,draft)=>{const ops=M.diff(base,draft),{doc,conflicts}=M.apply(base,ops);assert.deepEqual(doc,draft);assert.equal(conflicts.length,0);assert.equal(M.diff(doc,draft).length,0);return ops;};

test('複製一筆只產生一處變更，其他筆不受影響',()=>{
 const d=copy(),row={...M.clone(d.items[1]),id:'copied-item'};d.items.splice(2,0,row);
 const ops=roundTrip(DOC,d);assert.deepEqual(ops.map(o=>o.type),['add']);
 const look=M.baseLookup(DOC,d);
 assert.equal(look(['items',2]).found,false);assert.equal(look(['items',3]).value.id,DOC.items[2].id);assert.equal(look(['items',3,'cost']).value,DOC.items[2].cost);
});
test('刪除、改值、排序、改名各自成為獨立變更',()=>{
 const d=copy();d.items[5].cost+=1;const gone=d.items.splice(1,1)[0];d.items.push(d.items.shift());d.items[8].id='renamed-item';
 const ops=roundTrip(DOC,d);assert.deepEqual(ops.map(o=>o.type).sort(),['order','remove','set','set']);
 assert.equal(ops.find(o=>o.type==='remove').from.id,gone.id);
 assert.ok(ops.some(o=>o.type==='set'&&o.path.at(-1)==='id'&&o.to==='renamed-item'));
});
test('只套用部分變更時，其他變更不影響結果',()=>{
 const d=copy();d.items[0].cost=123;d.items[3].cost=456;d.items.splice(1,1);
 const ops=M.diff(DOC,d).filter(o=>o.path[1]?.v===DOC.items[3].id),{doc}=M.apply(DOC,ops);
 const want=copy();want.items[3].cost=456;assert.deepEqual(doc,want);
});
test('遊戲改版後延續變更：保留新版內容並列出衝突',()=>{
 const d=copy();d.items[0].cost=777;d.items[1].cost=888;d.items[2].sellPrice=1;const ops=M.diff(DOC,d);
 const next=copy();next.items.unshift({...M.clone(next.items[4]),id:'new-item'});next.items.find(x=>x.id===DOC.items[1].id).cost=5;next.items=next.items.filter(x=>x.id!==DOC.items[2].id);next.items[6].cost+=9;
 const {doc,conflicts}=M.apply(next,ops),by=id=>doc.items.find(x=>x.id===id);
 assert.equal(by(DOC.items[0].id).cost,777);assert.equal(by(DOC.items[1].id).cost,888);assert.ok(by('new-item'));assert.equal(doc.items[6].cost,next.items[6].cost);
 assert.deepEqual(conflicts.map(c=>c.reason).sort(),['changed','missing']);
});
test('隨機增刪改、排序與改名後，變更可完整重建草稿',()=>{
 const lists=[];(function find(v,p){if(!v||typeof v!=='object')return;if(Array.isArray(v)&&v.length&&v.every(x=>x&&typeof x==='object'))lists.push(p);for(const k of Object.keys(v))find(v[k],p.concat(Array.isArray(v)?Number(k):k));})(DOC,[]);
 for(let seed=1;seed<=60;seed++){
  const r=random(seed),pick=a=>a[Math.floor(r()*a.length)],d=copy();
  for(let n=0;n<12;n++){
   const list=M.resolve(d,pick(lists));if(!Array.isArray(list)||!list.length)continue;const i=Math.floor(r()*list.length),row=list[i],op=Math.floor(r()*6);
   if(op===0)list.splice(i,1);
   else if(op===1){const c=M.clone(row);if(c&&'id' in c)c.id=String(c.id)+'-c'+n;list.splice(Math.floor(r()*(list.length+1)),0,c);}
   else if(op===2)list.splice(Math.floor(r()*list.length),0,list.splice(i,1)[0]);
   else if(op===3&&row&&typeof row.id==='string')row.id+='-r'+n;
   else if(op===4&&row&&!Array.isArray(row)){const k=pick(Object.keys(row));if(k)delete row[k];}
   else if(row&&!Array.isArray(row)){const k=pick(Object.keys(row));if(k)row[k]=pick([1,'x',null,true,{a:1},[1,2]]);row['extra'+n]=n;}
  }
  try{roundTrip(DOC,d);}catch(e){e.message='seed '+seed+'：'+e.message.slice(0,600);throw e;}
 }
});
test('穩定路徑在增刪後仍指向同一筆',()=>{
 const p=['items',3,'cost'],s=M.toStable(DOC,p),d=copy();d.items.splice(0,2);
 assert.deepEqual(M.toIndex(d,s),['items',1,'cost']);d.items.splice(1,1);assert.equal(M.toIndex(d,s),null);
});
test('指紋能分辨同長度的單字改動',()=>{
 const text=JSON.stringify(DOC),seen=new Set([M.signature(DOC)]);let n=0;
 for(let i=0;i<text.length&&n<40;i+=9973){const at=text.slice(i).search(/[1-9]/);if(at<0)break;const j=i+at,alt=text.slice(0,j)+(text[j]==='9'?'8':'9')+text.slice(j+1);if(alt===text)continue;let d;try{d=JSON.parse(alt);}catch{continue;}seen.add(M.signature(d));n++;}
 assert.equal(seen.size,n+1);assert.ok(n>10);
});

// ---------- 改名 ----------
const KINDS={skill:['skillSystem','definitions'],item:['items'],companion:['companions'],monster:['balanceSettings','monsters','catalog'],map:['balanceSettings','maps','catalog'],status:['statusDefinitions'],class:['classes'],quest:['story','quests'],token:['companionTokens','catalog'],gear:['story','gearRewards'],pool:['wishingLake','pools'],tutorial:['tutorials','modules'],side:['balanceSettings','quests','design','side']};
for(const [kind,at] of Object.entries(KINDS))test('改名後引用全部更新、文件檢查結果不變：'+kind,()=>{
 const rows=M.resolve(DOC,at);
 rows.forEach((row,i)=>{
  const d=copy(),path=at.concat(i),old=row.id,next='zz-'+String(i)+'-renamed';assert.equal(M.definitionKind(path),kind);
  const refs=M.references(d,path);M.rename(d,path,next);
  assert.equal(M.references(d,path).length,refs.length,old+' 引用數改變');
  // 換回原名必須與原文件完全相同（鍵順序也相同），代表沒有改到不相干的欄位
  const back=M.clone(d);M.rename(back,path,old);assert.equal(JSON.stringify(back),JSON.stringify(DOC),old+' 無法還原');
  const issues=inspect(d);assert.deepEqual(issues.map(x=>x.field+'：'+x.reason).filter(t=>/不存在|無效引用|引用/.test(t)),[],old);
 });
});
test('裝備類型改名更新掉落的 form: 引用，以及商店與新手包的 formId',()=>{
 let n=0;const formId=(doc,id)=>JSON.stringify(doc).split('"formId":"'+id+'"').length-1;
 for(const [cls,slots] of Object.entries(DOC.equipmentForms))slots.forEach((list,s)=>list.forEach((f,i)=>{
  const c=M.clone(DOC),path=['equipmentForms',cls,s,i],users=JSON.stringify(DOC).split('"form:'+f.id+'"').length-1;M.rename(c,path,'zz-form');
  assert.ok(!JSON.stringify(c).includes('"form:'+f.id+'"'));assert.equal(JSON.stringify(c).split('"form:zz-form"').length-1,users);
  assert.equal(formId(c,f.id),0);assert.equal(formId(c,'zz-form'),formId(DOC,f.id));n+=users+formId(DOC,f.id);}));
 assert.ok(n>0);
});
test('代碼欄位與顯示文字不會被當成引用',()=>{
 const d=copy();d.items[0].id='fire';const before=JSON.stringify(d.skillSystem.definitions);
 M.rename(d,['items',0],'zz-item');assert.equal(JSON.stringify(d.skillSystem.definitions),before);
});
test('同種類已有的識別碼不可重複使用',()=>{const d=copy();assert.throws(()=>M.rename(d,['items',0],DOC.items[1].id),/已有相同識別碼/);});

test('技能對照列由定義產生：發布資料不變；修改、刪除定義後同步',()=>{
 assert.equal(JSON.stringify(M.syncSkills(copy())),JSON.stringify(DOC));
 const d=copy(),i=d.skillSystem.definitions.findIndex(s=>s.adapters),skill=d.skillSystem.definitions[i];skill.name='新名稱';delete skill.duration;d.classes[0].skills[0].name='直接改對照列';M.syncSkills(d);
 for(const a of skill.adapters){const row=d.classes.find(c=>c.id===a.job).skills.find(r=>r.id===skill.id+'-job-'+a.job);assert.equal(row.name,'新名稱');assert.ok(!('duration' in row));}
 assert.equal(d.classes[0].skills[0].name,DOC.classes[0].skills[0].name);
 const n=d.classes[0].skills.length;M.remove(d,['skillSystem','definitions',i]);M.syncSkills(d);assert.equal(d.classes[0].skills.length,n-1);assert.ok(!JSON.stringify(d.classes).includes('"'+skill.id));
});
test('對照列可找回技能定義的位置',()=>{
 DOC.classes.forEach((c,ci)=>c.skills.forEach((r,i)=>{const at=M.definitionOfRow(DOC,['classes',ci,'skills',i]);assert.ok(r.id.startsWith(M.resolve(DOC,at).id));}));
 assert.deepEqual(M.definitionOfRow(DOC,['passiveDefinitions',0,'name']).slice(-1),['name']);assert.equal(M.definitionOfRow(DOC,['items',0]),null);
});
for(const [kind,at] of [['技能',['skillSystem','definitions']],['夥伴',['companions']],['地圖',['balanceSettings','maps','catalog']],['怪物',['balanceSettings','monsters','catalog']],['教學',['tutorials','modules']],['教學步驟',['tutorials','modules',0,'steps']],['道具',['items']],['裝備類型',['equipmentForms',DOC.classes[0].id,0]],['狀態',['statusDefinitions']],['任務',['story','quests']],['信物',['companionTokens','catalog']],['支線',['balanceSettings','quests','design','side']]])
 test('複製後文件檢查結果不變：'+kind,()=>{
  M.resolve(DOC,at).forEach((row,i)=>{const d=copy(),r=M.duplicate(d,at.concat(i)),c=M.resolve(d,r.path);assert.notEqual(c.id,row.id);assert.equal(JSON.stringify(M.syncSkills(M.clone(d))),JSON.stringify(d),row.id+' 對照列不一致');
   assert.deepEqual(inspect(d),[],row.id);M.duplicate(d,at.concat(i));assert.deepEqual(inspect(d),[],row.id+' 第二次複製');});
 });
test('複製夥伴時一併建立自己的技能',()=>{const d=copy(),r=M.duplicate(d,['companions',0]),c=d.companions[1];assert.ok(r.extra.length);for(const id of [...c.core,...c.support,...c.passives]){const s=d.skillSystem.definitions.find(x=>x.id===id);assert.equal(s.partnerId,c.id);assert.ok(!DOC.skillSystem.definitions.some(x=>x.id===id));}assert.deepEqual(d.companions[0],DOC.companions[0]);});
test('只憑變更清單也能重建職業改名後的技能表',()=>{
 const d=copy();M.rename(d,['classes',0],'zz-class');M.syncSkills(d);
 const ops=M.diff(DOC,d).filter(o=>!M.derivedSkillRow(o.path)),{doc}=M.apply(DOC,ops);M.syncSkills(doc);
 assert.deepEqual(Object.keys(doc.supportSkills),doc.classes.map(c=>c.id));assert.equal(doc.supportSkills['zz-class'].length,DOC.supportSkills[DOC.classes[0].id].length);assert.deepEqual(inspect(doc),[]);
});
test('修改被動技能的槽位編號不會產生重複的對照列，變更清單可重建相同內容',()=>{
 for(const index of [17,2,-1,null]){
  const d=copy(),skill=d.skillSystem.definitions.find(s=>s.type==='passive'),count=d.passiveDefinitions.length;
  skill.iconType='custom:icon_3';M.syncSkills(d);skill.adapter.index=index;M.syncSkills(d); // index-ok: 測試槽位編號欄位
  assert.equal(d.passiveDefinitions.length,count);assert.equal(new Set(d.passiveDefinitions.map(r=>r.id)).size,count);
  assert.equal(d.passiveDefinitions[skill.adapter.index].id,skill.id); // index-ok: 測試槽位編號欄位
  const {doc}=M.apply(DOC,M.diff(DOC,d).filter(o=>!M.derivedSkillRow(o.path)));M.syncSkills(doc);assert.ok(M.same(doc,d));
 }
});
