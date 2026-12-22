/* 即時平衡器的資料邏輯（純函式，不碰畫面與遊戲）。
 * 由 server.cjs、build-html.cjs 排在 live-editor.js 之前載入；測試以 require 直接使用。
 *
 * - 差異：陣列中的資料依識別欄位配對（id、kind＋key、key、job、formId、source），新增、刪除、排序不會讓其他筆被視為已修改。
 * - 變更（op）：可套用到另一個版本的文件，用於匯出勾選的變更、復原歷史、遊戲改版後延續草稿。
 * - 引用：依資料種類判斷哪些欄位指向某個識別碼，供刪除前提示與改名使用。
 */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.__DA_EDITOR_MODEL__=api;})(globalThis,function(){
'use strict';
const clone=v=>v===undefined?undefined:JSON.parse(JSON.stringify(v));
const isObj=v=>v!==null&&typeof v==='object';
const isMap=v=>isObj(v)&&!Array.isArray(v);
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const scalar=v=>typeof v==='string'||typeof v==='number';
const startsWith=(p,pre)=>pre.length<=p.length&&pre.every((k,i)=>p[i]===k);
function same(a,b){
 if(a===b)return true;
 if(!isObj(a)||!isObj(b)||Array.isArray(a)!==Array.isArray(b))return false;
 if(Array.isArray(a))return a.length===b.length&&a.every((x,i)=>same(x,b[i]));
 const ka=Object.keys(a);return ka.length===Object.keys(b).length&&ka.every(k=>has(b,k)&&same(a[k],b[k]));
}

// ---------- 陣列元素的識別 ----------
const field=k=>v=>scalar(v[k])?String(v[k]):null;
const IDENTITIES={
 id:field('id'),
 'kind+key':v=>scalar(v.kind)&&scalar(v.key)?v.kind+':'+v.key:null,
 key:field('key'),job:field('job'),formId:field('formId'),source:field('source')
};
const IDENTITY_FIELDS={id:['id'],'kind+key':['kind','key'],key:['key'],job:['job'],formId:['formId'],source:['source']};
// 陣列內每一筆都有值且不重複時，回傳識別值清單；否則 null
function identities(arr,name){
 const get=IDENTITIES[name],out=[],seen=new Set();
 for(const v of arr){if(!isMap(v))return null;const id=get(v);if(id===null||seen.has(id))return null;seen.add(id);out.push(id);}
 return out;
}
function identityName(...arrays){
 for(const name of Object.keys(IDENTITIES))if(arrays.every(a=>identities(a,name)))return name;
 return null;
}
// 兩側同一段空隙中，數量相同的未配對資料視為改名（識別欄位被改掉，其餘是同一筆）
function pair(a,b){
 if(!a.length&&!b.length)return {name:null,toA:[],toB:[]};
 const name=a.length||b.length?identityName(a,b):null;
 if(!name){
  if(a.length!==b.length)return null; // 無法逐筆比對，整個陣列視為一處
  const idx=a.map((_,i)=>i);return {name:null,toA:idx,toB:idx};
 }
 const ia=identities(a,name),ib=identities(b,name),posA=new Map(ia.map((x,i)=>[x,i])),posB=new Map(ib.map((x,i)=>[x,i]));
 const toB=ia.map(x=>posB.has(x)?posB.get(x):-1),toA=ib.map(x=>posA.has(x)?posA.get(x):-1);
 const gaps=(to,ids)=>{const out=new Map();let prev='';to.forEach((m,i)=>{if(m>=0)prev=ids[i];else{if(!out.has(prev))out.set(prev,[]);out.get(prev).push(i);}});return out;};
 const ga=gaps(toB,ia),gb=gaps(toA,ib);
 for(const [k,la] of ga){const lb=gb.get(k);if(!lb||lb.length!==la.length)continue;
  la.forEach((i,n)=>{if(!alike(a[i],b[lb[n]]))return;toB[i]=lb[n];toA[lb[n]]=i;});}
 return {name,ia,ib,toA,toB};
}
// 改名的判斷：除了識別欄位以外，至少一半的欄位相同
function alike(x,y){
 const keys=new Set([...Object.keys(x),...Object.keys(y)]);let n=0,eq=0;
 for(const k of keys){if(['id','key','kind','job','formId','source'].includes(k))continue;n++;if(same(x[k],y[k]))eq++;}
 return n>0&&eq*2>=n;
}

// ---------- 差異 ----------
/* 每個變更：
 *  {type:'set',path,from,to}       欄位值改變；from 為 undefined 表示新增欄位，to 為 undefined 表示刪除欄位
 *  {type:'add',path,to,after}      陣列新增一筆；after 為前一筆的識別值（null 表示在最前面）
 *  {type:'remove',path,from}       陣列刪除一筆
 *  {type:'order',path,to}          陣列順序改變；to 為新的識別值順序
 * path 是穩定路徑：陣列中的一筆以 {$:識別欄位,v:識別值} 表示，不受增刪與排序影響。
 * at 是該欄位在草稿中的索引路徑（已刪除的資料為 null，另以 within 表示所在陣列），只供畫面使用。 */
function diff(base,draft,{skip=[]}={}){
 const ops=[];
 const walk=(a,b,path,at)=>{
  if(a===b)return;
  if(Array.isArray(a)&&Array.isArray(b)){
   const p=pair(a,b);
   if(!p){ops.push({type:'set',path,from:a,to:b,at});return;}
   if(!p.name){for(let i=0;i<b.length;i++)walk(a[i],b[i],path.concat(i),at.concat(i));return;}
   const refA=i=>({$:p.name,v:p.ia[i]}),refB=j=>({$:p.name,v:p.ib[j]});
   p.toB.forEach((j,i)=>{if(j<0)ops.push({type:'remove',path:path.concat(refA(i)),from:a[i],at:null,within:at});});
   p.toA.forEach((i,j)=>{if(i>=0)walk(a[i],b[j],path.concat(refA(i)),at.concat(j));});
   // 模擬「刪除後依序插入」的結果；與草稿順序不同才記錄順序變更
   const order=p.toB.map(j=>j<0?null:p.ib[j]).filter(x=>x!==null);
   p.toA.forEach((i,j)=>{if(i>=0)return;const after=j?p.ib[j-1]:null;
    ops.push({type:'add',path:path.concat(refB(j)),to:b[j],after,at:at.concat(j)});
    const k=after===null?0:order.indexOf(after)+1;order.splice(after!==null&&k===0?order.length:k,0,p.ib[j]);});
   if(order.some((x,k)=>x!==p.ib[k]))ops.push({type:'order',path,by:p.name,from:p.ia,to:p.ib,at});
   return;
  }
  if(isMap(a)&&isMap(b)){
   for(const k of Object.keys(b)){if(!path.length&&skip.includes(k))continue;const v=has(a,k)?a[k]:undefined;
    if(v===undefined)ops.push({type:'set',path:path.concat(k),from:undefined,to:b[k],at:at.concat(k)});else walk(v,b[k],path.concat(k),at.concat(k));}
   for(const k of Object.keys(a))if(!has(b,k)&&!(!path.length&&skip.includes(k)))ops.push({type:'set',path:path.concat(k),from:a[k],to:undefined,at:at.concat(k)});
   return;
  }
  ops.push({type:'set',path,from:a,to:b,at});
 };
 walk(base,draft,[],[]);
 return ops;
}
const samePath=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const opKey=o=>o.type+JSON.stringify(o.path);

// ---------- 穩定路徑 ----------
function stepInto(cur,step){
 if(!isObj(cur))return undefined;
 if(isMap(step)){if(!Array.isArray(cur))return undefined;const get=IDENTITIES[step.$];return get?cur.find(v=>isMap(v)&&get(v)===step.v):undefined;}
 return cur[step];
}
function resolve(doc,path){let cur=doc;for(const s of path){cur=stepInto(cur,s);if(cur===undefined)return undefined;}return cur;}
// 索引路徑 → 穩定路徑
function toStable(doc,path){
 const out=[];let cur=doc;
 for(const k of path){
  if(Array.isArray(cur)&&typeof k==='number'){const name=identityName(cur);out.push(name&&isMap(cur[k])?{$:name,v:IDENTITIES[name](cur[k])}:k);}else out.push(k);
  cur=isObj(cur)?cur[k]:undefined;
 }
 return out;
}
// 穩定路徑 → 索引路徑；找不到時回傳 null
function toIndex(doc,path){
 const out=[];let cur=doc;
 for(const s of path){
  if(isMap(s)){if(!Array.isArray(cur))return null;const get=IDENTITIES[s.$],i=cur.findIndex(v=>isMap(v)&&get?.(v)===s.v);if(i<0)return null;out.push(i);cur=cur[i];}
  else{if(!isObj(cur)||!has(cur,s))return null;out.push(s);cur=cur[s];}
 }
 return out;
}

// ---------- 套用變更 ----------
/* 把變更套用到 doc（回傳新文件）。用在同一份 base 上會得到草稿；用在新版 base 上時，
 * conflicts 列出找不到位置（missing）或原值已不同（changed）的變更；changed 仍會套用使用者的值。 */
function apply(doc,ops){
 const out=clone(doc),conflicts=[],steps=[];
 // 先以原本的識別值找出所有位置，再開始修改，避免改名影響後面的查找
 for(const op of ops){
  if(op.type==='set'){
   const parent=resolve(out,op.path.slice(0,-1)),key=op.path[op.path.length-1];
   if(!op.path.length){steps.push(()=>{});conflicts.push({op,reason:'missing'});continue;}
   if(!isObj(parent)||Array.isArray(parent)&&(typeof key!=='number'||key>=parent.length)){conflicts.push({op,reason:'missing'});continue;}
   if(!same(parent[key],op.from)&&!same(parent[key],op.to))conflicts.push({op,reason:'changed',now:clone(parent[key])});
   steps.push([0,()=>{if(op.to===undefined)delete parent[key];else parent[key]=clone(op.to);}]);
  }else if(op.type==='remove'){
   const list=resolve(out,op.path.slice(0,-1)),row=resolve(out,op.path);
   if(!Array.isArray(list)||row===undefined)continue; // 新版已經沒有這一筆
   if(!same(row,op.from))conflicts.push({op,reason:'changed',now:clone(row)});
   steps.push([0,()=>{const i=list.indexOf(row);if(i>=0)list.splice(i,1);}]);
  }else if(op.type==='add'){
   const list=resolve(out,op.path.slice(0,-1)),ref=op.path[op.path.length-1];
   if(!Array.isArray(list)){conflicts.push({op,reason:'missing'});continue;}
   steps.push([1,()=>{
    if(stepInto(list,ref)!==undefined){conflicts.push({op,reason:'exists'});return;}
    const prev=op.after===null?-1:list.indexOf(stepInto(list,{$:ref.$,v:op.after}));
    list.splice(op.after!==null&&prev<0?list.length:prev+1,0,clone(op.to));}]);
  }else if(op.type==='order'){
   const list=resolve(out,op.path);if(!Array.isArray(list)){conflicts.push({op,reason:'missing'});continue;}
   steps.push([2,()=>{
    const get=IDENTITIES[op.by],rank=new Map(op.to.map((x,i)=>[x,i]));let last=-1;
    const keyed=list.map((v,i)=>{const id=isMap(v)?get(v):null,r=rank.has(id)?rank.get(id):last+.5;if(rank.has(id))last=r;return [r,i,v];});
    keyed.sort((x,y)=>x[0]-y[0]||x[1]-y[1]);list.splice(0,list.length,...keyed.map(x=>x[2]));}]);
  }
 }
 for(const phase of [0,1,2])for(const s of steps)if(Array.isArray(s)&&s[0]===phase)s[1]();
 return {doc:out,conflicts};
}

// ---------- 對照原始資料 ----------
// 回傳查詢函式：草稿的索引路徑 → {found,value,path}。新增的資料與無法逐筆比對的陣列 found 為 false。
function baseLookup(base,draft){
 const cache=new Map();
 const pairOf=(a,b)=>{let p=cache.get(b);if(p===undefined){p=pair(a,b);cache.set(b,p);}return p;};
 return path=>{
  let a=base,b=draft;const out=[];
  for(const k of path){
   if(Array.isArray(b)&&Array.isArray(a)&&typeof k==='number'){const p=pairOf(a,b),i=p?p.toA[k]:-1;if(i===undefined||i<0)return {found:false};a=a[i];b=b[k];out.push(i);}
   else{if(!isObj(a)||!has(a,k)||Array.isArray(a)!==Array.isArray(b))return {found:false};a=a[k];b=isObj(b)?b[k]:undefined;out.push(k);}
  }
  return {found:true,value:a,path:out};
 };
}

// ---------- 文件指紋 ----------
// 逐字計算兩組 32 位元雜湊；任何一個字不同都會得到不同結果
function signature(doc){
 const s=JSON.stringify(doc);let a=0x811c9dc5,b=0x1505;
 for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,0x01000193);b=(Math.imul(b,33)+c)|0;}
 return 'v2:'+s.length+':'+(a>>>0).toString(16)+':'+(b>>>0).toString(16);
}

// ---------- 識別碼引用 ----------
// 定義所在位置 → 資料種類。被動能力同時存在於 skillSystem.definitions，視為同一種。
const DEFINITIONS=[
 ['skill',['skillSystem','definitions']],['skill',['passiveDefinitions']],['item',['items']],['companion',['companions']],
 ['monster',['balanceSettings','monsters','catalog']],['map',['balanceSettings','maps','catalog']],['status',['statusDefinitions']],
 ['class',['classes']],['quest',['story','quests']],['token',['companionTokens','catalog']],['gear',['story','gearRewards']],
 ['pool',['wishingLake','pools']],['tutorial',['tutorials','modules']],['side',['balanceSettings','quests','design','side']]
];
const KIND_NAME={skill:'技能',item:'道具',companion:'夥伴',monster:'怪物',map:'地圖',status:'狀態',class:'職業',quest:'任務',questStage:'任務階段',token:'信物',gear:'任務裝備',pool:'許願池',tutorial:'教學',side:'支線',form:'裝備類型',other:'資料'};
function definitionKind(path){
 for(const [kind,p] of DEFINITIONS)if(path.length===p.length+1&&startsWith(path,p))return kind;
 if(path[0]==='equipmentForms'&&path.length===4)return 'form';
 if(path[0]==='classes'&&path[2]==='skills'&&path.length===4||path[0]==='supportSkills'&&path.length===3)return 'skill';
 if(path[0]==='story'&&path[1]==='quests'&&path[3]==='stages'&&path.length===5)return 'questStage';
 return 'other';
}
function definitionsOf(doc,kind){
 const out=[];
 if(kind==='form'){for(const slots of Object.values(doc.equipmentForms||{}))for(const list of slots||[])for(const f of list||[])if(f)out.push(f);return out;}
 for(const [k,p] of DEFINITIONS)if(k===kind)for(const v of resolve(doc,p)||[])if(v)out.push(v);
 return out;
}
// 顯示文字與固定代碼：即使內容剛好與識別碼相同也不是引用
const FREE_TEXT=/^(name|title|label|text|description|hint|dialogue|notifyText|displayName|homeDescription|homeFooter|homeTitle|gameTitle|gameSubtitle|chapterTitle|chapterSubtitle|browserTitle|homeEyebrow|speaker|scene|completion)$/;
const CODE_FIELD=/^(element|elements|race|races|type|types|kind|kinds|effect|activation|quality|stat|unit|event|op|iconType|icon|category|slot|weapon|weaponType|weaponTypes|main|mode|usageScope|tone|color|resource|targetType|condition|schema|poolType)$/;
const FIELD_KIND=[
 [/^(skillId|skill|skills|fixedSkill|affixSkill|core|active|proc|support|passives|controlId|sharedId)$|SkillId$|PassiveId$/,'skill'],
 [/^(itemId|item|questItem|consumable)$|ItemId$/,'item'],[/^(companionId|partnerId|companion)$|CompanionId$/,'companion'],
 [/^(monsterId|monster|sources|enemies|monsters)$|MonsterId$/,'monster'],[/^(statusId|status)$|StatusId$/,'status'],[/^(formId|form)$|FormId$/,'form'],
 [/^(mapId|maps)$|MapIds?$/,'map'],[/^(questId|questIds|nextQuests|quests)$|QuestId$/,'quest'],[/^(job|jobs|wearableJobs|classId)$/,'class'],[/^poolId$/,'pool'],[/^tokenId$/,'token']
];
const KEY_KIND={item:'item',items:'item',skill:'skill',token:'token',equipment:'form',form:'form',monster:'monster',map:'map',companion:'companion',quest:'quest'};
const PREFIX_KIND={form:'form',item:'item',skill:'skill',token:'token',companion:'companion',monster:'monster',map:'map',quest:'quest',status:'status'};
// 其他清單中沿用同一識別碼的欄位（職業技能表、商店商品）
const ID_COPY={skill:/^(classes\.#\.skills|supportSkills\.[^.]+|passiveDefinitions|skillSystem\.definitions)\.#\.id$/,item:/^shopSettings\.(randomOffers|fixedOffers)\.entries\.#\.id$/,form:/^shopSettings\.equipmentStages\.#\.entries\.#\.id$/};
const fieldKind=k=>FIELD_KIND.find(([re])=>re.test(k))?.[1]||null;
const shape=path=>path.map(k=>typeof k==='number'?'#':k).join('.');

/* 這個欄位若引用 old，回傳改名後的值；沒有引用則回傳 null。
 * ctx：{kind,old,quest（任務階段所屬任務）,unique（old 只有一種資料在用）} */
function rewrite(value,next,path,owner,ctx){
 const {kind,old}=ctx;if(typeof value!=='string'||!value)return null;
 const k=[...path].reverse().find(x=>typeof x==='string')||'';
 if(FREE_TEXT.test(k))return null;
 if(value===old){
  if(CODE_FIELD.test(k)&&!fieldKind(k))return null;
  if(kind==='questStage')return /stage/i.test(k)&&path[0]==='story'&&path[2]===ctx.questIndex?next:null;
  if(k==='id')return ID_COPY[kind]?.test(shape(path))?next:null;
  const fk=fieldKind(k);if(fk)return fk===kind?next:null;
  if(k==='key'||k==='keys'){const own=KEY_KIND[owner?.kind]||KEY_KIND[owner?.type];if(own)return own===kind?next:null;return ctx.unique||/[-_]/.test(old)?next:null;}
  if(k==='prerequisites')return kind==='side'&&path[0]==='balanceSettings'||kind==='quest'&&path[0]==='story'||kind==='tutorial'&&path[0]==='tutorials'?next:null;
  return ctx.unique&&/[-_]/.test(old)?next:null;
 }
 if(!value.includes(old)||/\s/.test(value))return null;
 // boss:<地圖>:<職業>、種類:識別碼
 const parts=value.split(':');
 if(parts.length>1){
  if(parts[0]==='boss'&&parts.length===3){const i=kind==='map'?1:kind==='class'?2:0;if(i&&parts[i]===old){parts[i]=next;return parts.join(':');}return null;}
  const inner=rewritePlain(parts.slice(1).join(':'),next,ctx);
  if(inner!==null)return parts[0]+':'+inner;
  return PREFIX_KIND[parts[0]]===kind&&parts.slice(1).join(':')===old?parts[0]+':'+next:null;
 }
 return rewritePlain(value,next,ctx);
}
function rewritePlain(value,next,{kind,old,quest}){
 if(kind==='companion'&&value==='companion-ticket-'+old)return 'companion-ticket-'+next;
 if(kind==='skill'&&value.startsWith(old+'-job-'))return next+value.slice(old.length);
 if(kind==='class'&&value.endsWith('-job-'+old))return value.slice(0,value.length-old.length)+next;
 const slash=value.indexOf('/');
 if(slash>0){if(kind==='quest'&&value.slice(0,slash)===old)return next+value.slice(slash);
  if(kind==='questStage'&&value===quest+'/'+old)return quest+'/'+next;}
 return null;
}
function context(doc,defPath){
 const def=resolve(doc,defPath),kind=definitionKind(defPath),old=def?.id;
 const ctx={kind,old:typeof old==='string'?old:null,def};
 if(kind==='questStage'){ctx.questIndex=defPath[2];ctx.quest=doc.story.quests[defPath[2]]?.id;}
 if(ctx.old){const kinds=new Set();for(const k of [...new Set(DEFINITIONS.map(d=>d[0])),'form'])if(definitionsOf(doc,k).some(v=>v.id===ctx.old))kinds.add(k);ctx.unique=kinds.size<=1;}
 return ctx;
}
// 列出引用某筆資料的欄位：[{path,key?:true}]；key 為 true 表示識別碼用作物件的鍵
function references(doc,defPath,next=null){
 const ctx=context(doc,defPath),out=[];if(!ctx.old)return out;
 const classIds=ctx.kind==='class'?new Set((doc.classes||[]).map(c=>c?.id)):null;
 const walk=(v,path,owner)=>{
  if(isObj(v)){
   if(classIds&&!Array.isArray(v)&&has(v,ctx.old)&&Object.keys(v).every(k=>classIds.has(k)||k==='shared'))out.push({path:path.concat(ctx.old),key:true});
   for(const k of Object.keys(v)){if(!path.length&&(k==='_reference'||k==='notes'||k==='textOverrides'))continue;const p=path.concat(Array.isArray(v)?Number(k):k);
    walk(v[k],p,Array.isArray(v)?owner:v);}
   return;
  }
  if(path.length===defPath.length+1&&startsWith(path,defPath)&&path[path.length-1]==='id')return;
  const to=rewrite(v,next??ctx.old+'\u0001',path,owner,ctx);if(to!==null)out.push({path,to});
 };
 walk(doc,[],doc);
 return out;
}
// 改名並更新引用（直接修改 doc），回傳更新的引用數
function rename(doc,defPath,next){
 const ctx=context(doc,defPath);if(!ctx.old)throw Error('這筆資料沒有識別碼');
 if(ctx.kind!=='other'&&ctx.kind!=='questStage'&&definitionsOf(doc,ctx.kind).some(v=>v.id===next&&v!==ctx.def))throw Error('已有相同識別碼的'+KIND_NAME[ctx.kind]+'：'+next);
 if(ctx.kind==='questStage'&&(doc.story.quests[defPath[2]].stages||[]).some(v=>v.id===next&&v!==ctx.def))throw Error('同一任務已有相同識別碼的階段：'+next);
 const refs=references(doc,defPath,next);
 for(const r of refs)if(!r.key){const parent=resolve(doc,r.path.slice(0,-1));parent[r.path[r.path.length-1]]=r.to;}
 ctx.def.id=next;
 // 物件的鍵最後處理；保留原本的鍵順序
 for(const r of refs.filter(x=>x.key).sort((a,b)=>b.path.length-a.path.length)){
  const obj=resolve(doc,r.path.slice(0,-1)),entries=Object.entries(obj);for(const [k] of entries)delete obj[k];for(const [k,v] of entries)obj[k===ctx.old?next:k]=v;
 }
 return refs.length;
}
// ---------- 複製與刪除：連同遊戲必要的相關資料 ----------
/* 技能定義（skillSystem.definitions）在職業技能表、輔助技能表、被動表各有一份對照列，遊戲啟動時由定義覆寫內容，
 * 但列本身必須存在。回傳某技能的對照列：[{list,index,adapter}]。 */
function skillRows(doc,skill){
 const out=[];
 for(const a of skill.adapters||[skill.adapter]){
  if(!a)continue;
  const list=a.kind==='passive'?doc.passiveDefinitions:a.kind==='support'?doc.supportSkills?.[a.job]:(doc.classes||[]).find(c=>c.id===a.job)?.skills;
  if(!Array.isArray(list))continue;
  const index=list.findIndex(r=>r&&(r.id===skill.id||r.id===skill.id+'-job-'+a.job));
  if(index>=0)out.push({list,index,adapter:a});
 }
 return out;
}
const derivedSkillRow=path=>path[0]==='classes'&&path[2]==='skills'||path[0]==='supportSkills'||path[0]==='passiveDefinitions';
// 由定義產生對照列內容；規則與遊戲 js/skills/skill-system-model.js 的 project 相同
function skillRow(skill,adapter){
 const {adapters,adapter:primary,type,jobs,sources,disabled,...row}=clone(skill);
 if(adapters)row.id=skill.id+'-job-'+adapter.job; // index-ok: 共用技能複本為 -job-職業id
 if(adapter.kind==='core'){row.activation=type;row.requiredLevel??=1;row.requiresAdvanced=false;row.powerPerLevel??=0;if(type==='proc'){row.procChancePerLevel??=0;row.procBaseChance??=.245;}}
 else if(adapter.kind==='support')row.level??=0;
 return row;
}
/* 讓所有對照列與技能定義一致：內容更新、缺少的補上、沒有定義的移除（被動以位置編號，不移除）。就地修改 doc。 */
function syncSkills(doc){
 const defs=doc.skillSystem?.definitions;if(!Array.isArray(defs)||!Array.isArray(doc.classes))return doc;
 if(isObj(doc.supportSkills)&&!Array.isArray(doc.supportSkills)){ // 鍵與職業一致（職業改名、新增、刪除時）
  const ids=doc.classes.map(c=>c?.id);
  if(!same(Object.keys(doc.supportSkills),ids))doc.supportSkills=Object.fromEntries(ids.map(id=>[id,doc.supportSkills[id]||[]]));
 }
 const known=new Set();
 for(const skill of defs)for(const adapter of skill?.adapters||[skill?.adapter]){
  if(!adapter)continue;const {kind,job}=adapter,next=skillRow(skill,adapter);known.add(kind+':'+(kind==='passive'?'':job)+':'+next.id);
  const list=kind==='passive'?doc.passiveDefinitions:kind==='support'?doc.supportSkills?.[job]:doc.classes.find(c=>c.id===job)?.skills;
  if(!Array.isArray(list))continue;
  let i=list.findIndex(r=>r?.id===next.id);
  // 被動表的槽位編號由表內位置決定；技能剛改名時沿用原槽位，但不可佔用其他技能的列
  if(kind==='passive'){if(i<0&&list[adapter.index]&&!defs.some(s=>s?.id===list[adapter.index].id))i=adapter.index;if(i>=0)adapter.index=i;} // index-ok: 被動技能的槽位編號
  if(i<0||i>=list.length){list.push(next);if(kind==='passive')adapter.index=list.length-1;continue;} // index-ok: 被動技能的槽位編號
  if(same(list[i],next))continue;
  const row={};for(const k of Object.keys(list[i]||{}))if(has(next,k))row[k]=next[k];for(const k of Object.keys(next))row[k]=next[k];list[i]=row; // 保留欄位順序
 }
 const prune=(list,kind,job)=>{if(Array.isArray(list))for(let i=list.length-1;i>=0;i--)if(!known.has(kind+':'+job+':'+list[i]?.id))list.splice(i,1);};
 for(const c of doc.classes)prune(c?.skills,'core',c?.id);
 for(const [job,list] of Object.entries(doc.supportSkills||{}))prune(list,'support',job);
 return doc;
}
// 對照列（或其中欄位）的位置 → 技能定義的位置；找不到回傳 null
function definitionOfRow(doc,path){
 const n=path[0]==='classes'?4:path[0]==='supportSkills'?3:2;if(!derivedSkillRow(path)||path.length<n)return null;
 const id=resolve(doc,path.slice(0,n))?.id,job=path[0]==='classes'?doc.classes[path[1]]?.id:path[1];
 const i=(doc.skillSystem?.definitions||[]).findIndex(s=>s.id===id||s.id+'-job-'+job===id);
 if(i<0)return null;const at=['skillSystem','definitions',i],rest=at.concat(path.slice(n));return resolve(doc,rest)===undefined?at:rest;
}
function freeId(id,rows,sep){const stem=id.replace(/[-_]copy\d*$/,'');let n=2,next;do next=stem+sep+'copy'+n++;while(rows.some(x=>x?.id===next));return next;}
function freeName(name,rows){const stem=name.replace(/（複製\d*）$/,'');let n=1,next;do next=stem+'（複製'+(n++>1?n-1:'')+'）';while(rows.some(x=>x?.name===next));return next;}
function copyOf(row,rows,sep='-'){
 const c=clone(row);if(!isObj(c)||Array.isArray(c))return c;
 if(typeof c.id==='string')c.id=freeId(c.id,rows,sep);else if(typeof c.id==='number')c.id=Math.max(...rows.map(x=>Number(x?.id)||0))+1;
 if(typeof c.name==='string')c.name=freeName(c.name,rows);
 return c;
}
function duplicateSkill(doc,skill){
 const defs=doc.skillSystem.definitions,c=copyOf(skill,defs),rows=skillRows(doc,skill);
 for(const {list,index,adapter} of rows){
  const row=clone(list[index]);row.id=c.id+row.id.slice(skill.id.length);row.name=c.name;list.push(row);
  if(adapter.kind==='passive')for(const a of c.adapters||[c.adapter])if(a.job===adapter.job&&a.kind==='passive')a.index=list.length-1; // index-ok: 被動技能的槽位編號
 }
 defs.splice(defs.indexOf(skill)+1,0,c);return c;
}
/* 複製一筆資料並插在原資料之後，就地修改 doc。夥伴連同名下技能、地圖連同怪物一起複製。
 * 回傳 {path,extra}：新資料的位置與一併建立的資料說明。 */
function duplicate(doc,defPath){
 const rows=resolve(doc,defPath.slice(0,-1)),i=defPath[defPath.length-1],src=rows?.[i],kind=definitionKind(defPath),extra=[];
 if(!Array.isArray(rows)||src===undefined)throw Error('找不到要複製的資料');
 if(derivedSkillRow(defPath))throw Error('這份技能列由「技能」資料產生，請到「技能」分類複製');
 const at=defPath.slice(0,-1).concat(i+1);
 if(kind==='skill'&&defPath[0]==='skillSystem'){duplicateSkill(doc,src);return {path:at,extra};}
 const c=copyOf(src,rows,defPath[0]==='tutorials'?'_':'-');
 if(kind==='companion'){
  if(Array.from(c.name).length>20)c.name=freeName(Array.from(src.name).slice(0,14).join(''),rows);
  const map=new Map();
  for(const skill of (doc.skillSystem?.definitions||[]).filter(x=>x.partnerId===src.id)){
   const s=duplicateSkill(doc,skill);map.set(skill.id,s.id);extra.push('技能「'+s.name+'」');
   const own=x=>{x.partnerId=c.id;for(const y of x.sources||[])if(y.companionId===src.id)y.companionId=c.id;};
   own(s);for(const {list,index} of skillRows(doc,s))own(list[index]);
  }
  for(const k of ['core','active','proc','support','passives'])if(Array.isArray(c[k]))c[k]=c[k].map(id=>map.get(id)??id);
 }
 if(kind==='map'){
  const list=doc.balanceSettings?.monsters?.catalog||[];
  for(const m of list.filter(x=>x.mapId===src.id)){const n=copyOf(m,list);n.mapId=c.id;list.push(n);extra.push('怪物「'+n.name+'」');}
 }
 rows.splice(i+1,0,c);return {path:at,extra};
}
// 刪除一筆資料，就地修改 doc。技能連同對照列一起刪除；被動的對照列以位置編號，只有最後一列可移除。
function remove(doc,defPath){
 const rows=resolve(doc,defPath.slice(0,-1)),i=defPath[defPath.length-1];if(!Array.isArray(rows)||!(i in rows))return false;
 if(definitionKind(defPath)==='skill'&&defPath[0]==='skillSystem')for(const {list,index,adapter} of skillRows(doc,rows[i]))if(adapter.kind!=='passive'||index===list.length-1)list.splice(index,1);
 rows.splice(i,1);return true;
}

return {clone,same,samePath,startsWith,identityName,IDENTITY_FIELDS,diff,apply,opKey,resolve,toStable,toIndex,baseLookup,signature,definitionKind,definitionsOf,KIND_NAME,FREE_TEXT,references,rename,duplicate,remove,derivedSkillRow,syncSkills,definitionOfRow};
});
