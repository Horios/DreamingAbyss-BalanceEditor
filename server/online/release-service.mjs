import {randomToken,digest,decodeGitContent} from './github-app.mjs';
const root={};
(function(root){
 const labels={cooldownSeconds:'技能冷卻（秒）',durationSeconds:'效果持續（秒）',baseIntervalSeconds:'普攻基礎間隔（秒）',minimumActionIntervalSeconds:'最短間隔（秒）',mpCost:'技能 MP 消耗',maxMp:'最大 MP',regenPerSecond:'每秒恢復 MP',costMultiplier:'MP 消耗倍率',castSeconds:'個別詠唱（秒）',actionCostSeconds:'個別動作鎖定（秒）',mpRegenMultiplier:'脫戰 MP 恢復倍率',minimumHpRatio:'下一場最低 HP 比例',minimumMpRatio:'下一場最低 MP 比例',periodicIntervalSeconds:'DOT／HOT 間隔（秒）',triggerIntervalSeconds:'觸發間隔（秒）',power:'傷害／效果倍率',cooldown:'冷卻回合',cost:'購買價格',sellPrice:'售價',name:'名稱',requiredLevel:'解鎖等級',hp:'生命',atk:'攻擊',def:'防禦',chance:'機率',chanceByDifficulty:'各難度機率',quantityMin:'最少數量',quantityMax:'最多數量',enabled:'啟用',periodMs:'動作時間（毫秒）',description:'說明',value:'效果值',element:'元素',maxTargets:'最大目標數',hitCount:'命中次數',powerPerLevel:'每級倍率'};
 const omit=new Set(['_reference','notes']);
 function stable(x){if(Array.isArray(x))return '['+x.map(stable).join(',')+']';if(x&&typeof x==='object')return '{'+Object.keys(x).filter(k=>!omit.has(k)).sort().map(k=>JSON.stringify(k)+':'+stable(x[k])).join(',')+'}';return JSON.stringify(x);}
 function system(p){if(/^skillSystem/.test(p))return '技能與鑲嵌';if(/\.skills\.|^supportSkills/.test(p))return '技能';if(/^classes/.test(p))return '職業';if(/^companions|^companionSettings/.test(p))return '夥伴';if(/^passive/.test(p))return '被動';if(/^status/.test(p))return '狀態';if(/^companionTokens/.test(p))return '信物';if(/monsters/.test(p))return '怪物';if(/maps/.test(p))return '地圖';if(/drops/.test(p))return '掉落';if(/^equipmentForms|^equipmentPowerSystem|^starterPacks/.test(p))return '裝備';if(/affixes/.test(p))return '詞綴';if(/^shopSettings/.test(p))return '商店';if(/materialPrices|materialBuyPrices/.test(p))return '材料';if(/^items/.test(p))return '消耗品';if(/progression/.test(p))return '成長';if(/combat/.test(p))return '戰鬥公式';if(/^crafting/.test(p))return '製作';if(/quests/.test(p))return '委託與支線';if(/^teamSettings/.test(p))return '角色';return '其他設定';}
 function diff(before,after){const rows=[];
  function emit(type,p,a,b,owner){const key=p.split('.').at(-1);rows.push({type,system:system(p),object:owner?.name||owner?.title||String(owner?.id??system(p)),id:owner?.id??'',path:p,field:labels[key]||key,before:a,after:b});}
  function walk(a,b,p='',owner=null){if(stable(a)===stable(b))return;if(a===undefined){emit('新增',p,a,b,b?.id!==undefined?b:owner);return;}if(b===undefined){emit('刪除',p,a,b,a?.id!==undefined?a:owner);return;}
   if(Array.isArray(a)&&Array.isArray(b)){
    const keyed=a.concat(b).length&&a.concat(b).every(x=>x&&typeof x==='object'&&!Array.isArray(x)&&(x.id!==undefined||x.key!==undefined));
    if(keyed){const id=x=>String(x.id??x.key),am=new Map(a.map(x=>[id(x),x])),bm=new Map(b.map(x=>[id(x),x]));for(const k of new Set([...am.keys(),...bm.keys()]))walk(am.get(k),bm.get(k),p+'.'+k,bm.get(k)||am.get(k));
     const commonA=a.map(id).filter(k=>bm.has(k)),commonB=b.map(id).filter(k=>am.has(k));if(stable(commonA)!==stable(commonB))emit('修改',p+'.order',a.map(id),b.map(id),owner);
    }else if(a.every(x=>x===null||typeof x!=='object')&&b.every(x=>x===null||typeof x!=='object'))emit('修改',p,a,b,owner);
    else for(let i=0;i<Math.max(a.length,b.length);i++)walk(a[i],b[i],p+'.'+i,b[i]?.name?b[i]:owner);
    return;
   }
   if(a&&b&&typeof a==='object'&&typeof b==='object'&&!Array.isArray(a)&&!Array.isArray(b)){const o=b.name||b.title||b.id!==undefined?b:owner;for(const k of new Set([...Object.keys(a),...Object.keys(b)]))if(!omit.has(k))walk(a[k],b[k],p?p+'.'+k:k,o);return;}
   emit('修改',p,a,b,owner);
  }walk(before,after);return {rows,total:rows.length,added:rows.filter(r=>r.type==='新增').length,modified:rows.filter(r=>r.type==='修改').length,deleted:rows.filter(r=>r.type==='刪除').length};
 }
 const api={stable,system,diff,labels};root.EmberwildBalanceDiff=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(root);/* v0.264 action speed（速度）. Every unit has its own action interval bar:
     total bonus  = sum of every speedPct source (gear, gems, tokens, passives, skills), in percent points
     interval     = max(minInterval, base interval / (1 + bonus / 100))
   Each unit carries its own base interval and minimum interval (the speed cap). Heroes and companions take both from
   combat.seconds.classes (a companion may override them); monsters keep base × referenceSpeed ÷ speed and use their
   own timing.minIntervalSeconds (default combat.seconds.minimumActionIntervalSeconds).
   The bonus is clamped below at minimumBonusPct (-90) so the divisor stays positive; there is no upper clamp, the
   minimum interval caps the result instead. Only the conversion to integer microseconds rounds; the minimum is rounded
   up so a discrete clock never acts faster than the cap. The same file is loaded by the game, the offline settlement
   (same driver) and the balance editor. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;root.EmberwildActionSpeed=api;})(globalThis,()=>{
 'use strict';
 const SCALE=1000000,FIELD='speedPct',LEGACY_FIELD='attackSpeedPct';
 const DEFAULTS=Object.freeze({minimumBonusPct:-90});
 const CLASS_INTERVALS=Object.freeze([2,2.65,1.4,2.65]);
 // 2/3 s keeps the curve of the removed 1.5 attacks-per-second cap for every class.
 const DEFAULT_MIN_INTERVAL=2/3;
 const finite=v=>typeof v==='number'&&Number.isFinite(v);
 const fail=s=>{throw Error('速度：'+s);};
 function settings(cfg){
  const c={...DEFAULTS,...(cfg||{})};
  if(Object.keys(c).some(k=>k!=='minimumBonusPct'&&k!=='basicStack'))fail('設定含未知欄位');
  if(!finite(c.minimumBonusPct)||c.minimumBonusPct<=-100||c.minimumBonusPct>0)fail('最低有效加成必須大於 -100% 且不大於 0%');
  return c;
 }
 function validate(cfg){settings(cfg);return true;}
 // A single source value: a finite number of percent points. Strings, NaN and Infinity are rejected, never coerced.
 function checkPct(value,label='speedPct'){if(!finite(value))fail(label+' 必須是有限數字（百分點，10 = +10%）');if(Math.abs(value)>10000)fail(label+' 超出範圍');return value;}
 function sum(values){let total=0;for(const v of values||[])total+=checkPct(v);return total;}
 function effectivePct(total,cfg){return Math.max(settings(cfg).minimumBonusPct,checkPct(total,'總速度'));}
 function checkBase(base){if(!finite(base)||base<=0||base>3600)fail('基礎行動間隔必須為正秒數');return base;}
 function checkMin(min){if(min===undefined||min===null)return DEFAULT_MIN_INTERVAL;if(!finite(min)||min<=0||min>3600)fail('最小行動間隔必須為正秒數');return min;}
 function minimumIntervalSeconds(min){return checkMin(min);}
 function minimumIntervalMicros(min){return Math.ceil(checkMin(min)*SCALE-1e-7);}
 function rawIntervalSeconds(base,total,cfg){return checkBase(base)/(1+effectivePct(total,cfg)/100);}
 function intervalSeconds(base,total,min,cfg){return Math.max(checkMin(min),rawIntervalSeconds(base,total,cfg));}
 function intervalMicros(base,total,min,cfg){return Math.max(minimumIntervalMicros(min),Math.round(rawIntervalSeconds(base,total,cfg)*SCALE));}
 function actionsPerSecond(base,total,min,cfg){return 1/intervalSeconds(base,total,min,cfg);}
 function capped(base,total,min,cfg){return rawIntervalSeconds(base,total,cfg)<=checkMin(min);}
 // Bonus needed to reach the cap: base ÷ minInterval − 1, in percent points (warrior 2 s, cap 2/3 s -> 200).
 function requiredPctForCap(base,min){return Math.max(0,(checkBase(base)/checkMin(min)-1)*100);}
 function summary(base,total,min,cfg){const pct=checkPct(total,'總速度'),interval=intervalSeconds(base,pct,min,cfg);return {bonusPct:pct,effectivePct:effectivePct(pct,cfg),baseIntervalSeconds:base,minIntervalSeconds:checkMin(min),intervalSeconds:interval,actionsPerSecond:1/interval,capped:capped(base,pct,min,cfg),requiredPctForCap:requiredPctForCap(base,min)};}
 const round=(n,d=3)=>Number(n.toFixed(d));
 function formatPct(total){const n=round(checkPct(total),2);return (n>=0?'+':'')+n+'%';}
 function label(total){return '速度 '+formatPct(total);}
 // Old saves and documents name the stat attackSpeedPct (普攻速度). Fold it into speedPct and drop the old key.
 function migrateStatObject(o){
  if(!o||typeof o!=='object'||Array.isArray(o)||!Object.hasOwn(o,LEGACY_FIELD))return o;
  const old=Number(o[LEGACY_FIELD]);delete o[LEGACY_FIELD];
  if(Number.isFinite(old))o[FIELD]=(Number(o[FIELD])||0)+old;
  return o;
 }
 function migrateEffectKey(e){if(e&&typeof e==='object'&&e.key===LEGACY_FIELD)e.key=FIELD;if(e&&typeof e==='object'&&e.kind===LEGACY_FIELD)e.kind=FIELD;if(e&&typeof e==='object'&&e.stat===LEGACY_FIELD)e.stat=FIELD;return e;}
 // A whole save or document: every effect row keyed attackSpeedPct and every stat box holding it is renamed.
 function migrateDeep(value,depth=0){
  if(depth>40||!value||typeof value!=='object')return value;
  if(Array.isArray(value)){for(const v of value)migrateDeep(v,depth+1);return value;}
  migrateEffectKey(value);migrateStatObject(value);
  for(const k of Object.keys(value))migrateDeep(value[k],depth+1);
  return value;
 }
 // combat.seconds.attackSpeed {maxAttacksPerSecond,minimumBonusPct} (removed) -> speedRule {minimumBonusPct} and a
 // per-class minIntervalSeconds of 1 / maxAttacksPerSecond.
 function migrateSecondsConfig(c){
  if(!c||typeof c!=='object')return c;
  const old=c.attackSpeed;
  if(old&&typeof old==='object'){
   const min=finite(old.maxAttacksPerSecond)&&old.maxAttacksPerSecond>0?1/old.maxAttacksPerSecond:DEFAULT_MIN_INTERVAL;
   c.speedRule??={minimumBonusPct:finite(old.minimumBonusPct)?old.minimumBonusPct:DEFAULTS.minimumBonusPct,...(old.basicStack?{basicStack:old.basicStack}:{})};
   if(Array.isArray(c.classes))for(const row of c.classes)if(row&&typeof row==='object')row.minIntervalSeconds??=min;
   delete c.attackSpeed;
  }
  return c;
 }
 return Object.freeze({SCALE,FIELD,LEGACY_FIELD,DEFAULTS,CLASS_INTERVALS,DEFAULT_MIN_INTERVAL,settings,validate,checkPct,sum,effectivePct,minimumIntervalSeconds,minimumIntervalMicros,rawIntervalSeconds,intervalSeconds,intervalMicros,actionsPerSecond,capped,requiredPctForCap,summary,formatPct,label,migrateStatObject,migrateEffectKey,migrateDeep,migrateSecondsConfig});
});

/* Canonical seconds/MP extension. Legacy positional timing is a derived adapter,
   retained for old import validators, never used by the seconds scheduler. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;root.EmberwildSecondsSchema=api;})(root,()=>{
 'use strict';
 const VERSION=1,copy=x=>JSON.parse(JSON.stringify(x)),round=n=>Math.round(n*1e6)/1e6;
 const finite=(v,min=0,max=1e9)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
 const fail=s=>{throw Error('秒數戰鬥設定：'+s);};
 // The browser and the editor load action-speed.js first; Node loads it next to this file (.cjs where the folder is ESM).
 const AS=()=>{if(globalThis.EmberwildActionSpeed)return globalThis.EmberwildActionSpeed;if(typeof require==='function')for(const f of ['./action-speed.js','./action-speed.cjs']){try{const m=require(f);if(m&&m.intervalMicros)return m;if(globalThis.EmberwildActionSpeed)return globalThis.EmberwildActionSpeed;}catch{}}return fail('缺少速度模組');};
 const isActive=s=>s.type==='active'||s.type==='support';
 function assertJSON(input){JSON.stringify(input,(_k,v)=>{if(v===undefined||['function','bigint','symbol'].includes(typeof v)||typeof v==='number'&&!Number.isFinite(v))throw Error('不是合法 JSON 值');return v;});return input;}
 function defaults(doc){
  const combat=doc.balanceSettings?.combat||{},p=combat.pacing||{},reference=(p.roundMinimumMs||6000)/1000,actionReference=reference/2;
  return {version:VERSION,referenceSpeed:combat.speed?.enemyBase||106,minimumActionIntervalSeconds:(p.actionIntervalMs||1500)/1000/5,
   actionReferenceSeconds:actionReference,durationReferenceSeconds:reference,periodicIntervalSeconds:reference,triggerIntervalSeconds:actionReference,
   encounterDelaySeconds:(p.actionIntervalMs||1500)/1000,healThreshold:.75,
   mana:{maxMp:100,regenPerSecond:round(100/(reference*10)),costMultiplier:1},
   classes:[0,1,2,3].map(job=>({job,baseIntervalSeconds:actionReference,minIntervalSeconds:AS().DEFAULT_MIN_INTERVAL})),speedRule:{...AS().DEFAULTS},
   encounterByTeamSize:copy(DEFAULT_TEAM_ENCOUNTERS),finalBoss:{enrageAfterSeconds:(combat.finalBoss?.enrageAfterTurn??45)*actionReference,specialIntervalSeconds:(combat.finalBoss?.specialEveryTurns||5)*actionReference},migration:{version:1,source:'actor-turns',resourceBudget:100,recoveryReferencePeriods:10}};
 }
 // v0.215: the number of monsters of a normal encounter depends on the number of deployed characters (1–3).
 // Each team size lists {count, weight}; one encounter draws one count by weight. Replaces groupWeights (3／4／5 for every team).
 const DEFAULT_TEAM_ENCOUNTERS={'1':[{count:1,weight:100}],'2':[{count:2,weight:90},{count:3,weight:10}],'3':[{count:3,weight:50},{count:4,weight:30},{count:5,weight:20}]};
 const MAX_ENCOUNTER_SIZE=5;
 function validateTeamEncounters(t){
  if(!t||typeof t!=='object'||Array.isArray(t)||Object.keys(t).sort().join()!=='1,2,3')fail('遇敵數量設定必須包含 1／2／3 人隊伍');
  for(const size of ['1','2','3']){const rows=t[size],seen=new Set();
   if(!Array.isArray(rows)||!rows.length||rows.length>MAX_ENCOUNTER_SIZE)fail(size+' 人隊伍的遇敵數量設定無效');
   for(const r of rows){if(!r||!Number.isInteger(r.count)||r.count<1||r.count>MAX_ENCOUNTER_SIZE||seen.has(r.count)||!finite(r.weight,0,1e9))fail(size+' 人隊伍的遇敵數量或權重無效');seen.add(r.count);}
   if(!rows.some(r=>r.weight>0))fail(size+' 人隊伍至少要有一個大於 0 的權重');}
 }
 function encounterCount(table,teamSize,random=Math.random){
  const rows=(table||DEFAULT_TEAM_ENCOUNTERS)[String(Math.max(1,Math.min(3,Math.round(Number(teamSize)||1))))]||DEFAULT_TEAM_ENCOUNTERS['1'],total=rows.reduce((n,r)=>n+Math.max(0,r.weight),0);
  let pick=random()*total;for(const r of rows){if((pick-=Math.max(0,r.weight))<0)return r.count;}return rows[rows.length-1].count;
 }
 function encounterRange(table,teamSize){const rows=(table||DEFAULT_TEAM_ENCOUNTERS)[String(Math.max(1,Math.min(3,Math.round(Number(teamSize)||1))))]||[],counts=rows.filter(r=>r.weight>0).map(r=>r.count);return counts.length?{min:Math.min(...counts),max:Math.max(...counts)}:{min:1,max:1};}
 function timing(skill,job,config){
  const interval=config.classes.find(c=>c.job===job)?.baseIntervalSeconds||config.actionReferenceSeconds;
  const active=isActive(skill),power=Math.abs(Number(skill.power??skill.value)||1),area=skill.target==='enemies'||skill.target==='allies'||Number(skill.maxTargets)>1;
  const control=['polymorph','freeze','frost','fear','tauntRage','summonFreezeTrap','summonMorphTrap'].includes(skill.effect);
  const mp=active?round(config.mana.maxMp*Math.min(.25,Math.max(.08,.08*Math.sqrt(power)+(area?.04:0)+(control?.04:0)))):0;
  const heal=skill.effect==='heal'||skill.effect==='revive'||skill.kind==='regen',buff=skill.type==='support'||['guard','regen','taunt','haste'].includes(skill.systemEffect)||skill.effect==='shield';
  return {cooldownSeconds:active?round((Math.max(0,Number(skill.cooldown)||0)+(Number(skill.cooldown)>0?1:0))*interval):0,
   mpCost:mp,castSeconds:0,actionCostSeconds:0,priority:heal?0:buff?1:2,
   durationSeconds:round(Math.max(0,Number(skill.duration)||0)*(control?interval:config.durationReferenceSeconds)),
   bossDurationSeconds:round(Math.max(0,Number(skill.bossDuration)||0)*interval),
   tickIntervalSeconds:config.periodicIntervalSeconds,condition:heal?'injured':buff?'missingEffect':'always'};
 }
 // Initial cooldown (v0.074): time from each encounter's start until a skill may first be cast; the reuse
 // cooldown (cooldownSeconds) starts after each cast. Skills without an explicit value use this role rule
 // instead of becoming instantly ready: a share of the reuse cooldown that depends on the skill's role,
 // clamped per role and never longer than the reuse cooldown, rounded to 0.5 s.
 const INITIAL_ROLES={defense:[0,0,0],heal:[.15,.5,2],taunt:[.15,.5,2],buff:[.2,1,4],debuff:[.2,1,4],control:[.3,2,6],area:[.35,2,6],damage:[.25,1,4]};
 function initialCooldownRole(skill){
  const k=skill.kind,e=skill.effect,se=skill.systemEffect;
  if(e==='shield'||e==='revive'||k==='guard'||se==='guard')return 'defense';
  if(e==='heal'||k==='regen'||se==='regen')return 'heal';
  if(e==='tauntRage'||se==='taunt')return 'taunt';
  if(['polymorph','freeze','frost','fear','summonFreezeTrap','summonMorphTrap'].includes(e)||se==='slow'||se==='bind')return 'control';
  if(skill.type==='support')return ['fracture','weaken','damageAmp'].includes(k)?'debuff':'buff';
  if(e==='applyStatus')return skill.statusTarget==='enemies'||skill.statusTarget==='enemy'?'debuff':'buff';
  if(skill.target==='enemies'||Number(skill.maxTargets)>1)return 'area';
  return 'damage';
 }
 function defaultInitialCooldownSeconds(skill,cooldownSeconds=skill?.timing?.cooldownSeconds){
  if(!isActive(skill)||!(cooldownSeconds>0))return 0;
  const [ratio,min,max]=INITIAL_ROLES[initialCooldownRole(skill)];
  return Math.min(cooldownSeconds,Math.round(Math.min(max,Math.max(min,cooldownSeconds*ratio))*2)/2);
 }
 function initialCooldownSeconds(skill){const t=skill?.timing;return finite(t?.initialCooldownSeconds,0,86400)?t.initialCooldownSeconds:defaultInitialCooldownSeconds(skill);}
 // Cooldown reduction (v0.075): every reduction source has its own explicit rule, a percent of the reuse
 // cooldown or a fixed number of seconds per point. Percent reductions apply first, then fixed seconds.
 // The part of a cooldown below thresholdSeconds is diminished by factor, and no reduction takes a
 // cooldown below minimumSeconds (a skill whose own cooldown is shorter keeps it). Initial cooldowns
 // are not reduced.
 const COOLDOWN_REDUCTION_SOURCES=['affixAll','affixSkill','fixedAll','fixedSkill','enemyDeath'];
 const COOLDOWN_REDUCTION_LABELS={affixAll:'裝備詞條：全技能冷卻（每點）',affixSkill:'裝備詞條：指定技能冷卻（每點）',fixedAll:'裝備固定效果／信物：全技能冷卻（每點）',fixedSkill:'裝備固定效果：指定技能冷卻（每點）',enemyDeath:'敵人死亡被動：縮減目前冷卻（每點）'};
 function defaultCooldownReduction(){return {diminishing:{thresholdSeconds:5,factor:.5,minimumSeconds:2},sources:Object.fromEntries(COOLDOWN_REDUCTION_SOURCES.map(k=>[k,{mode:'flat',value:3}]))};}
 function cooldownReductionTotals(points,cfg){let percent=0,flat=0;for(const k of COOLDOWN_REDUCTION_SOURCES){const n=Number(points?.[k])||0,r=cfg.sources[k];if(!n||!r)continue;if(r.mode==='percent')percent+=n*r.value;else flat+=n*r.value;}percent+=Math.max(0,Number(points?.directPercent)||0);return {percent,flat};}
 function finalizeCooldown(base,raw,cfg,minimumInterval=0){if(!(raw<base))return base;const d=cfg.diminishing,start=Math.min(base,d.thresholdSeconds),diminished=raw>=start?raw:start-(start-raw)*d.factor;return round(Math.max(diminished,Math.min(base,d.minimumSeconds),Math.min(base,minimumInterval)));}
 function applyCooldownReduction(base,points,cfg,minimumInterval=0){const {percent,flat}=cooldownReductionTotals(points,cfg);return finalizeCooldown(base,base*(1-Math.min(100,percent)/100)-flat,cfg,minimumInterval);}
 function cooldownReductionText(source,points,cfg){const r=cfg.sources[source],n=round((Number(points)||0)*r.value);return r.mode==='percent'?'−'+n+'%':'−'+n+' 秒';}
 function validateCooldownReduction(r){if(!r||typeof r!=='object')fail('冷卻縮減設定無效');const d=r.diminishing;if(!d||!finite(d.thresholdSeconds,0,3600)||!finite(d.factor,0,1)||!finite(d.minimumSeconds,0,3600))fail('冷卻縮減衰減設定無效');for(const k of COOLDOWN_REDUCTION_SOURCES){const x=r.sources?.[k];if(!x||!['percent','flat'].includes(x.mode)||!finite(x.value,0,x.mode==='percent'?100:3600))fail('冷卻縮減來源無效：'+k);}}
 function normalize(input){
  const doc=copy(input);doc.balanceSettings??={};doc.balanceSettings.combat??={};doc.balanceSettings.meta??={};
  const c=doc.balanceSettings.combat.seconds===undefined?defaults(doc):copy(doc.balanceSettings.combat.seconds);
  c.finalBoss??={enrageAfterSeconds:(doc.balanceSettings.combat.finalBoss?.enrageAfterTurn??45)*c.actionReferenceSeconds,specialIntervalSeconds:(doc.balanceSettings.combat.finalBoss?.specialEveryTurns||5)*c.actionReferenceSeconds};
  c.actionModel??='independent';
  // v0.264: heroes and companions use speed percent with a per-class minimum action interval (the speed cap); the removed
  // attackSpeed.maxAttacksPerSecond becomes each class's minIntervalSeconds (1 / maxAttacksPerSecond).
  AS().migrateSecondsConfig(c);
  c.speedRule??={...AS().DEFAULTS};
  for(const row of c.classes||[])if(row&&typeof row==='object')row.minIntervalSeconds??=AS().DEFAULT_MIN_INTERVAL;
  c.cooldownReduction??=defaultCooldownReduction();
  c.encounterByTeamSize??=copy(DEFAULT_TEAM_ENCOUNTERS);delete c.groupWeights;
  delete c.cooldownReduction.sources?.onCast;
  c.recovery??={mpRegenMultiplier:1,minimumHpRatio:1,minimumMpRatio:0};delete c.recovery.hpFractionPerSecond;/* v0.280: per-second recovery regeneration removed (rest action) */c.recovery.restHpFraction??=.05;c.recovery.restMpFraction??=.05;
  doc.balanceSettings.combat.seconds=c;doc.balanceSettings.meta.combatTimingVersion=VERSION;doc.balanceSettings.meta.independentActionsVersion=1;doc.balanceSettings.meta.continuousExplorationVersion=1;
  for(const s of doc.skillSystem?.definitions||[]){s.timing??=timing(s,s.adapter?.job??s.jobs?.[0]??0,c);if(isActive(s))s.timing.initialCooldownSeconds??=defaultInitialCooldownSeconds(s);}
  for(const s of doc.statusDefinitions||[]){s.timing??={durationSeconds:s.permanent?null:round(s.duration*c.durationReferenceSeconds),periodicIntervalSeconds:c.periodicIntervalSeconds,triggerIntervalSeconds:c.triggerIntervalSeconds};if(s.control)s.timing.bossControlDurationSeconds??=round(s.control.bossDuration*c.actionReferenceSeconds);}
  for(const row of doc.balanceSettings.monsters?.catalog||[])row.timing??={baseIntervalSeconds:c.actionReferenceSeconds};
  for(const row of doc.companionTokens?.catalog||[]){const a=row.ability;a.timing??={cooldownSeconds:round(a.cooldown*c.actionReferenceSeconds),durationSeconds:round(a.duration*c.durationReferenceSeconds),triggerIntervalSeconds:c.durationReferenceSeconds,firstTriggerSeconds:round(a.threshold*c.durationReferenceSeconds)};}
  for(const item of doc.items||[])if(item.type==='healPotion'||item.type==='imbue')item.timing??={cooldownSeconds:round((item.cooldown||0)*c.actionReferenceSeconds),durationSeconds:round((item.duration||0)*c.durationReferenceSeconds)};
  doc.timeUnits={consumableClock:'wall',...(doc.timeUnits||{}),combat:'battleSeconds',skillCooldown:'battleSeconds',supportDuration:'battleSeconds',statusDuration:'battleSeconds',itemDuration:'battleSeconds'};
  if(doc._reference?.units){doc._reference.units.cooldown='canonical timing.cooldownSeconds：戰鬥秒數；舊 cooldown 為相容投影';doc._reference.units.duration='canonical timing.durationSeconds：戰鬥秒數；抗性／屬性增幅與加倍券維持現實時間';}
  validate(doc);return doc;
 }
 function validate(doc){
  const c=doc?.balanceSettings?.combat?.seconds;if(c?.actionModel!=='independent')fail('必須使用個人行動間隔讀條時間軸');if(!c||c.version!==VERSION)fail('缺少版本 1');
  for(const k of ['referenceSpeed','minimumActionIntervalSeconds','actionReferenceSeconds','durationReferenceSeconds','periodicIntervalSeconds','triggerIntervalSeconds'])if(!finite(c[k],.000001,3600))fail(k+' 必須為正秒數／速度');
  if(!finite(c.encounterDelaySeconds,0,3600)||!finite(c.healThreshold,0,1))fail('遭遇等待或治療門檻無效');
  if(!c.finalBoss||!finite(c.finalBoss.enrageAfterSeconds)||!finite(c.finalBoss.specialIntervalSeconds,.000001))fail('終局首領計時無效');
  if(!c.recovery||!finite(c.recovery.mpRegenMultiplier)||!finite(c.recovery.minimumHpRatio,0,1)||!finite(c.recovery.minimumMpRatio,0,1)||!finite(c.recovery.restHpFraction,0,1)||!finite(c.recovery.restMpFraction,0,1))fail('脫戰恢復與遭遇門檻無效');
  if(c.cooldownReduction!==undefined)validateCooldownReduction(c.cooldownReduction);
  if(!c.mana||!finite(c.mana.maxMp,1)||!finite(c.mana.regenPerSecond)||!finite(c.mana.costMultiplier))fail('魔力預算無效');
  if(c.attackSpeed!==undefined)fail('attackSpeed 已移除，請改用 speedRule 與各職業 minIntervalSeconds');
  if(!c.speedRule||typeof c.speedRule!=='object'||Array.isArray(c.speedRule)||Object.keys(c.speedRule).some(k=>!['minimumBonusPct','basicStack'].includes(k)))fail('速度設定無效');
  try{AS().validate(c.speedRule);}catch(e){fail(e.message);}
  if(!Array.isArray(c.classes)||c.classes.length!==4||new Set(c.classes.map(x=>x.job)).size!==4||c.classes.some(x=>!Number.isInteger(x.job)||x.job<0||x.job>3||!finite(x.baseIntervalSeconds,.000001,3600)||!finite(x.minIntervalSeconds,.000001,3600)||x.minIntervalSeconds>x.baseIntervalSeconds))fail('職業間隔需各一筆（基礎與最小行動間隔皆為正秒數，最小不得大於基礎）');
  validateTeamEncounters(c.encounterByTeamSize);
  for(const s of doc.skillSystem?.definitions||[]){if(['mpCost','manaCost','cooldownSeconds','castSeconds','actionCostSeconds'].some(k=>Object.hasOwn(s,k)))fail(s.id+' 秒數／MP 欄位必須放在 timing');const t=s.timing;if(!t)fail(s.id+' 缺少時間設定');for(const k of ['cooldownSeconds','mpCost','castSeconds','actionCostSeconds','durationSeconds','bossDurationSeconds'])if(!finite(t[k]))fail(s.id+' '+k+' 無效');if(!finite(t.tickIntervalSeconds,.000001)||!Number.isSafeInteger(t.priority)||t.priority<0||t.priority>99||!['always','injured','missingEffect'].includes(t.condition))fail(s.id+' 條件／優先級無效');if(t.initialCooldownSeconds!==undefined&&!finite(t.initialCooldownSeconds,0,86400))fail(s.id+' initialCooldownSeconds 無效');if(t.minTargets!==undefined&&(!Number.isSafeInteger(t.minTargets)||t.minTargets<1||t.minTargets>99))fail(s.id+' 目標數門檻無效');if(t.requiredTargetStatusId!=null&&!doc.statusDefinitions?.some(x=>x.id===t.requiredTargetStatusId))fail(s.id+' 連動狀態不存在');if(!isActive(s)&&t.mpCost!==0)fail(s.id+' 被動／觸發技能不能新增耗魔');}
  for(const s of doc.statusDefinitions||[]){const t=s.timing;if(!t||(t.durationSeconds!==null&&!finite(t.durationSeconds,.000001))||!finite(t.periodicIntervalSeconds,.000001)||!finite(t.triggerIntervalSeconds,.000001))fail(s.id+' 狀態秒數無效');if(t.bossControlDurationSeconds!==undefined&&!finite(t.bossControlDurationSeconds))fail(s.id+' BOSS 控制秒數無效');}
  for(const m of doc.balanceSettings.monsters?.catalog||[]){const t=m.timing;if(!finite(t?.baseIntervalSeconds,.000001,3600)||t.minIntervalSeconds!==undefined&&!finite(t.minIntervalSeconds,.000001,3600))fail(m.id+' 怪物間隔無效');for(const [k,min] of [['maxMp',1],['regenPerSecond',0],['costMultiplier',0]])if(t[k]!==undefined&&!finite(t[k],min))fail(m.id+' 怪物魔力設定無效');}
  for(const row of doc.companionTokens?.catalog||[]){const t=row.ability?.timing;if(!t||!finite(t.cooldownSeconds)||!finite(t.durationSeconds)||!finite(t.triggerIntervalSeconds,.000001)||!finite(t.firstTriggerSeconds))fail(row.id+' 信物秒數無效');}
  for(const group of doc.equipmentForms||[])for(const slot of group||[])for(const form of slot||[])if(form.mana){const m=form.mana;if(!finite(m.maxMp)||!finite(m.regenPerSecond)||!finite(m.costReduction,0,1))fail(form.id+' 裝備魔力能力無效');}
  for(const row of doc.items||[])if(['imbue','healPotion'].includes(row.type)){const t=row.timing;if(!t||!finite(t.cooldownSeconds)||!finite(t.durationSeconds))fail(row.id+' 道具秒數無效');}
  return doc;
 }
 function validateImport(doc){
  const c=doc?.balanceSettings?.combat?.seconds,m=doc?.balanceSettings?.meta;
  if(c?.version!==VERSION)fail('缺少版本 1');
  for(const k of ['independentActionsVersion','continuousExplorationVersion'])if(m?.[k]!==undefined&&m[k]!==1)fail('未知的 '+k);
  validate(m?.independentActionsVersion===undefined&&m?.continuousExplorationVersion===undefined?normalize(doc):doc);return doc;
 }
 function legacy(input){
  const d=copy(input);delete d.balanceSettings?.combat?.seconds;delete d.balanceSettings?.meta?.combatTimingVersion;delete d.balanceSettings?.meta?.independentActionsVersion;delete d.balanceSettings?.meta?.continuousExplorationVersion;
  for(const group of d.equipmentForms||[])for(const slot of group||[])for(const form of slot||[])delete form.mana;
  d.timeUnits={...(d.timeUnits||{}),supportDuration:'battleRounds',itemDuration:'battleRounds'};
  return d;
 }
 function attach(output,source){
  const out=copy(output),d=source?.balanceSettings?.meta?.combatTimingVersion===VERSION?validate(source):normalize(source);out.balanceSettings.combat.seconds=copy(d.balanceSettings.combat.seconds);out.balanceSettings.meta.combatTimingVersion=VERSION;out.balanceSettings.meta.independentActionsVersion=1;out.balanceSettings.meta.continuousExplorationVersion=1;out.timeUnits=copy(d.timeUnits);if(out._reference?.units){out._reference.units.cooldown=d._reference?.units?.cooldown||'timing.cooldownSeconds：戰鬥秒數';out._reference.units.duration=d._reference?.units?.duration||'timing.durationSeconds：戰鬥秒數';}
  for(const [j,group] of (out.equipmentForms||[]).entries())for(const [k,slot] of group.entries())for(const [i,form] of slot.entries()){const mana=d.equipmentForms?.[j]?.[k]?.[i]?.mana;if(mana)form.mana=copy(mana);}
  for(const [name,key] of [['statusDefinitions','id'],['items','id']])for(const x of out[name]||[]){const s=d[name]?.find(s=>s[key]===x[key]);if(s?.timing)x.timing=copy(s.timing);}
  for(const s of out.skillSystem?.definitions||[]){const v=d.skillSystem.definitions.find(x=>x.id===s.id);if(v?.timing)s.timing=copy(v.timing);}
  for(const m of out.balanceSettings.monsters?.catalog||[]){const v=d.balanceSettings.monsters.catalog.find(x=>x.id===m.id);if(v?.timing)m.timing=copy(v.timing);}
  for(const t of out.companionTokens?.catalog||[]){const v=d.companionTokens.catalog.find(x=>x.id===t.id);if(v?.ability?.timing)t.ability.timing=copy(v.ability.timing);}
  return out;
 }
 return {DEFAULT_TEAM_ENCOUNTERS,encounterCount,encounterRange,validateTeamEncounters,VERSION,copy,assertJSON,defaults,timing,normalize,validate,validateImport,legacy,attach,INITIAL_ROLES,initialCooldownRole,defaultInitialCooldownSeconds,initialCooldownSeconds,COOLDOWN_REDUCTION_SOURCES,COOLDOWN_REDUCTION_LABELS,defaultCooldownReduction,cooldownReductionTotals,finalizeCooldown,applyCooldownReduction,cooldownReductionText};
});
/* Shared editor/server check. Read-only: never relabel or convert balance data.
   The seconds scheduler kernel is not a runtime capability advertisement. */
(function(root){
 'use strict';
 const scoped=/^(skillSystem|classes|supportSkills|statusDefinitions|companions|companionTokens|items|balanceSettings\.(combat|monsters)|balance\.combat)(\.|$)/;
 const newKeys=new Set(['mpCost','manaCost','maxMp','baseMp','mpRegenPerSecond','mpCostMultiplier','cooldownSeconds','durationSeconds','castSeconds','castTimeSeconds','actionCostSeconds','baseIntervalSeconds','attackIntervalSeconds','tickEverySeconds','minimumActionIntervalSeconds']);
 function unsupportedPaths(doc){
  const rows=[];
  if(Number(doc?.balanceSettings?.meta?.combatTimingVersion)>0)rows.push('balanceSettings.meta.combatTimingVersion');
  if(doc?.balanceSettings?.combat?.model==='seconds'||doc?.balanceSettings?.combat?.seconds)rows.push('balanceSettings.combat');
  for(const [key,value] of Object.entries(doc?.timeUnits||{}))if(['cooldown','skillCooldown','supportDuration','statusDuration','combat'].includes(key)&&['seconds','battleSeconds'].includes(value))rows.push('timeUnits.'+key);
  function walk(value,path=''){
   if(!value||typeof value!=='object')return;
   for(const [key,item] of Object.entries(value)){
    const p=path?path+'.'+key:key;
    if(scoped.test(p)&&(newKeys.has(key)||key==='timing'&&/^skillSystem\.definitions\./.test(p)))rows.push(p);
    if(scoped.test(p)&&['durationClock','cooldownClock','timeUnit'].includes(key)&&['seconds','battleSeconds'].includes(item))rows.push(p);
    walk(item,p);
   }
  }
  walk(doc);return [...new Set(rows)];
 }
 function current(doc){const m=doc?.balanceSettings?.meta;return m?.independentActionsVersion===1&&m?.continuousExplorationVersion===1;}
 function retainContract(out,source){if(source?.balanceSettings?.meta?.combatTimingVersion!==1)return out;
  // Historical documents are compared/exported as loaded. Upgrades are explicit.
  for(const k of ['actionModel','recovery'])if(!Object.hasOwn(source.balanceSettings.combat.seconds,k))delete out.balanceSettings.combat.seconds[k];
  for(const k of ['independentActionsVersion','continuousExplorationVersion'])if(!Object.hasOwn(source.balanceSettings.meta,k))delete out.balanceSettings.meta[k];
  return out;
 }
 function attachExport(output,source){const S=root.EmberwildSecondsSchema||(typeof require==='function'?require('./seconds-schema.cjs'):null);return retainContract(S.attach(output,S.normalize(source)),source);}
 function assertSupported(doc){
  const paths=unsupportedPaths(doc);
  if(doc?.balanceSettings?.meta?.combatTimingVersion===1){const S=root.EmberwildSecondsSchema||(typeof require==='function'?require('./seconds-schema.cjs'):null);if(!S)throw Error('秒數／MP 驗證器未載入');try{S.assertJSON(doc);for(const k of ['independentActionsVersion','continuousExplorationVersion'])if(doc.balanceSettings.meta[k]!==undefined&&doc.balanceSettings.meta[k]!==1)throw Error('未知的 '+k);S.validateImport(doc);for(const state of doc.statusDefinitions||[])if(state.timing&&(state.permanent===true)!==(state.timing.durationSeconds===null))throw Error('狀態 '+state.id+' 的永久標記與 timing.durationSeconds 不一致');}catch(e){throw Error('秒數／MP：'+e.message);}return doc;}
  if(paths.length){const stale=doc?.balanceSettings?.meta?.combatTimingVersion===undefined?'這份資料含秒數／MP 欄位，但缺少 balanceSettings.meta.combatTimingVersion 標記，通常是舊版平衡器存下的工作草稿。請按「還原最初資料」改用目前遊戲資料，或從「發布管理」載入線上版本。':'';throw Error(stale+'秒數／MP 戰鬥資料尚未接通目前遊戲與平衡器，不能套用、換算或發布。請先完成戰鬥資料格式與執行器移植：'+paths.slice(0,8).join('、'));}
  return doc;
 }
 function inspect(doc){
  const rows=[],counts={},skills=doc?.skillSystem?.definitions||[];
  const group=path=>/^skillSystem/.test(path)?'共用技能':/^classes|^supportSkills/.test(path)?'技能投影':/^statusDefinitions/.test(path)?'狀態／事件':/^companions|^companionTokens/.test(path)?'夥伴／信物':/^items/.test(path)?'消耗品':/^equipment|^balance\.affixes/.test(path)?'裝備／詞綴':/^balanceSettings\.monsters/.test(path)?'怪物／BOSS':/^balanceSettings\.combat|^balance\.combat/.test(path)?'戰鬥核心':'其他';
  function walk(v,path='',owner=''){
   if(!v||typeof v!=='object')return;
   const name=v.name||v.id||owner;
   for(const [key,item] of Object.entries(v)){
    const p=path?path+'.'+key:key;
    const keyedTimed=/cooldown|mpRegen|mana|basicAdvanceNextRound|advanceNextRound/i.test(String(v.key||''));
    const timed=keyedTimed||/cooldown|duration|interval|everyTurns|afterTurn|remainingTurns|durationClock|trigger|basicAdvanceNextRound|advanceNextRound/i.test(p)||/\.combat\.speed\./.test(p)||/^(speed|speedBonus|maxMp|mpRegen|mana)/.test(key);
    if(item!==null&&typeof item==='object')walk(item,p,name);
    else if(timed&&/^(skillSystem|classes|supportSkills|statusDefinitions|companions|companionTokens|items|equipment|balance\.|balanceSettings\.(combat|monsters))/.test(p)){
     const category=group(p);counts[category]=(counts[category]||0)+1;
     const itemIndex=Number(p.match(/^items\.(\d+)\./)?.[1]);
     const real=/durationMinutes/.test(p)||/^items\./.test(p)&&['ward','elementTonic','timedBoost'].includes(doc.items?.[itemIndex]?.type);
     rows.push({path:p,category,owner:String(name||category),value:item,clock:real?'現實時間（保留）':/\.timing\.|\.combat\.seconds\./.test(p)?'正式秒數／MP 設定':/speed/.test(p)?'速度換算普攻間隔':/trigger|event/.test(p)?'事件條件需個別映射':'舊回合／未標明單位，需確認'});
    }
   }
  }
  walk(doc);
  const active=skills.filter(s=>['active','support'].includes(s.type));
  return {runtimeSwitched:doc?.balanceSettings?.meta?.combatTimingVersion===1,counts,rows,sharedSkills:skills.length,
   activeNeedingMpDesign:active.filter(s=>s.timing?.mpCost===undefined&&s.mpCost===undefined&&s.manaCost===undefined).map(s=>({id:s.id,name:s.name})),
   unsupported:unsupportedPaths(doc),
   checklist:['職業／夥伴 MP 上限、恢復、消耗減免與技能成本','技能獨立冷卻、個別施法限制、裝備順序與施放條件','瞬發增減益不重置普攻，個別動作成本與續放條件','DOT／HOT、永久／疊加狀態、控制與死亡事件','怪物獨立行動、BOSS 計數及觸發冷卻','裝備詞綴、寶石、信物的秒數冷卻及事件語意','單怪／群怪配置、跨場冷卻、脫戰恢復及下一場 HP／MP 門檻','匯入／匯出／比較／歷史還原的單位及完整資料保留','發布驗證器、能力檢查與線上／離線規則一致性'],
   note:'這是目前資料的移植清單；列出欄位不代表該機制已轉換或驗收完成。MP 與獨立冷卻並存，沒有自動把冷卻改成耗魔。'};
 }
 const api={unsupportedPaths,assertSupported,inspect,current,attachExport,retainContract};
 root.EmberwildCombatMigration=api;
 if(typeof module==='object'&&module.exports)module.exports=api;
})(root);
const D=root.EmberwildBalanceDiff,CM=root.EmberwildCombatMigration;
/* Modular balance sources: data/balance/<module>.json are the only edited sources; data/balance.json is
   generated from them for the game. This file is shared by the game, its build tools and the balance editor.
   It never changes values: split() and assemble() are exact inverses, including key order. */
(function(root){
 'use strict';
 const SCHEMA='dreaming-abyss-balance-modules-v1',FORMAT_VERSION=1,DOCUMENT_SCHEMA='emberwild-balance-v1';
 const SOURCE_DIR='data/balance',INTEGRATED_FILE='data/balance.json',MANIFEST_FILE='data/balance/manifest.json';
 // Containers whose children are kept in separate modules. '' is the document root.
 const CONTAINERS=['','balanceSettings','skillSystem'];
 // [id, title, container, key | keys[] | '*' (the container's keys not owned by another module)]
 const LAYOUT=[
  ['meta/document','文件版本與共用設定','', '*'],
  ['meta/reference','欄位說明（僅供閱讀）','', '_reference'],
  ['meta/notes','設計備註（僅供閱讀）','', 'notes'],
  ['meta/balance-settings','平衡設定版本旗標','balanceSettings','*'],
  ['interface/presentation','介面文字與圖示樣式','', ['uiText','textStyles','skillIcons','iconColorTemplates']],
  ['interface/navigation','遊戲導覽','', 'navigation'],
  ['world/maps','地圖','balanceSettings','maps'],
  ['world/monsters','怪物','balanceSettings','monsters'],
  ['world/drops','掉落規則','balanceSettings','drops'],
  ['world/difficulty','難度','balanceSettings','difficulty'],
  ['combat/rules','戰鬥規則與秒數','balanceSettings','combat'],
  ['combat/skill-settings','技能共用設定','balanceSettings','skills'],
  ['combat/skills','技能定義','skillSystem','definitions'],
  ['combat/skill-system','技能系統規則與寶石','skillSystem','*'],
  ['combat/statuses','自訂狀態','', 'statusDefinitions'],
  ['characters/classes','職業','', 'classes'],
  ['characters/support-skills','輔助技能','', 'supportSkills'],
  ['characters/progression','等級與成長','balanceSettings','progression'],
  ['characters/companions','夥伴','', 'companions'],
  ['characters/passives','被動能力','', 'passiveDefinitions'],
  ['characters/companion-settings','夥伴設定與信物','', ['companionSettings','companionTokens']],
  ['equipment/forms','裝備型態','', 'equipmentForms'],
  ['equipment/affix-pools','詞綴池與基礎戰鬥係數','', 'balance'],
  ['equipment/power-system','裝備詞綴與強度','', 'equipmentPowerSystem'],
  ['equipment/settings','裝備強化與分解','balanceSettings','equipment'],
  ['items/items','消耗道具','', 'items'],
  ['items/inventory-icons','全域物品目錄','', 'inventoryIcons'],
  ['items/starter-packs','新手禮包','', 'starterPacks'],
  ['systems/economy','經濟','balanceSettings','economy'],
  ['systems/rewards','戰鬥獎勵','balanceSettings','rewards'],
  ['systems/quests','委託與支線','balanceSettings','quests'],
  ['systems/story','任務與劇情','', 'story'],
  ['systems/shop','商店','', 'shopSettings'],
  ['systems/crafting','製作','', 'crafting'],
  ['systems/wishing-lake','許願湖','', 'wishingLake'],
  ['systems/tutorials','教學','', 'tutorials']
 ];
 const MODULES=LAYOUT.map(([id,title,container,own])=>Object.freeze({id,title,container,file:id+'.json',
  key:typeof own==='string'&&own!=='*'?own:undefined,keys:Array.isArray(own)?Object.freeze(own.slice()):undefined,rest:own==='*'}));
 const BY_ID=new Map(MODULES.map(m=>[m.id,m]));
 // Arrays whose rows are records. Fields listed are "key fields": other modules or shared validators read them.
 // A change limited to other fields stays inside the record's own module.
 const RECORDS={
  'balanceSettings.maps.catalog':{id:'id',label:'地圖',position:true,keys:['id','name','mapType','min','max','family','enabled']},
  'balanceSettings.monsters.catalog':{id:'id',label:'怪物',keys:['id','name','mapIndex','kind','material','enabled','bossStageCount','timing']},
  'balanceSettings.drops.entries':{id:'id',label:'掉落規則',keys:['id','name','type','key','sources','kinds','enabled']},
  'balanceSettings.quests.design.side':{id:'id',label:'支線',keys:['id']},
  'balanceSettings.quests.side':{id:'id',label:'支線',keys:['id']},
  'balanceSettings.economy.materialPrices':{label:'材料價格',keys:[]},
  'skillSystem.definitions':{id:'id',label:'技能',keys:['id','name','jobs','partnerId','usageScope','activation','type','disabled','deleted','timing']},
  'statusDefinitions':{id:'id',label:'狀態',keys:['id']},
  'classes':{id:'id',label:'職業',position:true,keys:['id','name']},
  'supportSkills':{label:'輔助技能',position:true,keys:[]},
  'companions':{id:'id',label:'夥伴',keys:['id','name','job','availability']},
  'passiveDefinitions':{id:'id',label:'被動',keys:['id']},
  'items':{id:'id',label:'道具',keys:['id','name','type','element','shopEnabled','timing']},
  'inventoryIcons':{id:'id',label:'物品目錄',keys:['id']},
  'story.quests':{id:'id',label:'任務',keys:['id','enabled']},
  'tutorials.modules':{id:'id',label:'教學',keys:['id','enabled','implemented']},
  'shopSettings.equipmentStages':{id:'id',label:'裝備商店階段',keys:['id']},
  'shopSettings.randomOffers.entries':{id:'id',label:'隨機商品',keys:['id']},
  'shopSettings.fixedOffers.entries':{id:'id',label:'固定商品',keys:['id']},
  'companionTokens.catalog':{id:'id',label:'信物',keys:['id']},
  'equipmentPowerSystem.bossAffixes':{id:'id',label:'BOSS 詞綴',keys:['id']}
 };
 const RECORD_PATHS=Object.keys(RECORDS).map(p=>p.split('.')).sort((a,b)=>b.length-a.length);

 const isObject=x=>!!x&&typeof x==='object'&&!Array.isArray(x),has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
 const toPath=p=>Array.isArray(p)?p.map(String):p===''||p==null?[]:String(p).replace(/^\$\.?/,'').split('.').filter(x=>x!=='');
 const pathText=p=>toPath(p).join('.');
 const serialize=value=>JSON.stringify(value,null,2)+'\n';
 function get(doc,path){let x=doc;for(const k of toPath(path)){if(x==null||typeof x!=='object')return undefined;x=x[k];}return x;}
 function containerOf(doc,name){if(name==='')return isObject(doc)?doc:null;const v=isObject(doc)?doc[name]:undefined;return isObject(v)?v:null;}
 const activeContainers=doc=>CONTAINERS.filter(c=>c===''||containerOf(doc,c));
 function owned(container){const out=new Set();for(const m of MODULES)if(m.container===container){if(m.key)out.add(m.key);if(m.keys)m.keys.forEach(k=>out.add(k));}return out;}
 const OWNED=new Map(CONTAINERS.map(c=>[c,owned(c)]));
 function restKeys(doc,container){const obj=containerOf(doc,container);if(!obj)return [];const mine=OWNED.get(container),nested=new Set(container===''?activeContainers(doc).filter(Boolean):[]);return Object.keys(obj).filter(k=>!mine.has(k)&&!nested.has(k));}
 function moduleValue(doc,m){
  const obj=containerOf(doc,m.container);
  if(m.key)return obj&&has(obj,m.key)?obj[m.key]:undefined;
  const out={};if(!obj)return out;
  for(const k of m.keys||restKeys(doc,m.container))if(has(obj,k))out[k]=obj[k];
  return out;
 }
 // Split a complete document. Values are shared, not copied; callers serialize or clone as needed.
 function split(doc){
  if(!isObject(doc))throw Error('平衡資料必須為 JSON 物件');
  const layout={};for(const c of activeContainers(doc))layout[c]=Object.keys(containerOf(doc,c));
  const modules={};for(const m of MODULES)modules[m.id]=moduleValue(doc,m);
  return {layout,modules};
 }
 // Exact inverse of split(): same keys, same order. Throws when two modules supply one key.
 function assemble(modules,layout={}){
  const entries=new Map(CONTAINERS.map(c=>[c,new Map()])),owner=new Map();
  const put=(c,k,v,id)=>{const key=c+'\u0000'+k;if(owner.has(key))throw Object.assign(Error('資料「'+(c?c+'.':'')+k+'」同時由 '+owner.get(key)+' 與 '+id+' 維護'),{module:id,path:(c?c+'.':'')+k});owner.set(key,id);entries.get(c).set(k,v);};
  for(const m of MODULES){
   const v=modules[m.id];if(v===undefined)continue;
   if(m.key){put(m.container,m.key,v,m.id);continue;}
   if(!isObject(v))throw Object.assign(Error('模組 '+m.id+' 必須為物件'),{module:m.id});
   const allowed=m.keys?new Set(m.keys):null,mine=OWNED.get(m.container);
   for(const [k,x] of Object.entries(v)){
    if(allowed&&!allowed.has(k))throw Object.assign(Error('模組 '+m.id+' 含有不屬於它的欄位：'+k),{module:m.id,path:k});
    if(!allowed&&mine.has(k))throw Object.assign(Error('模組 '+m.id+' 含有應由其他模組維護的欄位：'+k),{module:m.id,path:k});
    put(m.container,k,x,m.id);
   }
  }
  const build=c=>{const map=entries.get(c),out={},order=layout[c]||[];for(const k of order)if(map.has(k))out[k]=map.get(k);for(const [k,v] of map)if(!has(out,k))out[k]=v;return out;};
  const nested={};for(const c of CONTAINERS.slice(1)){if(entries.get(c).size||layout[c])nested[c]=build(c);}
  for(const [c,v] of Object.entries(nested))put('',c,v,'(container '+c+')');
  return build('');
 }
 function moduleForPath(path){
  const p=toPath(path);if(!p.length)return null;
  for(const c of CONTAINERS.slice(1))if(p[0]===c){if(p.length===1)return MODULES.filter(m=>m.container===c).map(m=>m.id);const k=p[1];return (MODULES.find(m=>m.container===c&&m.key===k)||MODULES.find(m=>m.container===c&&m.rest)).id;}
  const k=p[0];return (MODULES.find(m=>m.container===''&&(m.key===k||m.keys?.includes(k)))||MODULES.find(m=>m.container===''&&m.rest)).id;
 }
 function modulePaths(id,doc){const m=BY_ID.get(id);if(!m)throw Error('未知模組：'+id);const base=m.container?[m.container]:[];if(m.key)return [pathText([...base,m.key])];if(m.keys)return m.keys.map(k=>pathText([...base,k]));return doc?restKeys(doc,m.container).map(k=>pathText([...base,k])):[pathText(base)||'(root)'];}
 function sourceOf(m){return m.key?(m.container?m.container+'.':'')+m.key:m.keys?m.keys.map(k=>(m.container?m.container+'.':'')+k).join(', '):(m.container||'(root)')+'.*';}

 // Paths that differ between two JSON values, as arrays. Record arrays recurse row by row only while row
 // identities line up; an insertion, deletion or reorder reports the array itself (a structural change).
 function changes(before,after,base=[]){
  const out=[];
  (function walk(a,b,p){
   if(a===b)return;
   if(Array.isArray(a)&&Array.isArray(b)){
    const rec=recordInfo(p);
    if(a.length!==b.length){out.push(p);return;}
    if(rec?.id)for(let i=0;i<a.length;i++)if(a[i]?.[rec.id]!==b[i]?.[rec.id]){out.push(p);return;}
    for(let i=0;i<a.length;i++)walk(a[i],b[i],[...p,String(i)]);return;
   }
   if(isObject(a)&&isObject(b)){
    const ka=Object.keys(a),kb=Object.keys(b);
    for(const k of kb)if(!has(a,k))out.push([...p,k]);
    for(const k of ka){if(!has(b,k))out.push([...p,k]);else walk(a[k],b[k],[...p,k]);}
    // Same members in another order changes the serialized source; report the object itself.
    if(ka.length===kb.length&&ka.every(k=>has(b,k))&&ka.some((k,i)=>kb[i]!==k))out.push(p);
    return;
   }
   if(typeof a==='number'&&typeof b==='number'&&Object.is(a,b))return;
   out.push(p);
  })(before,after,toPath(base));
  return out;
 }
 function recordInfo(path){const p=toPath(path);for(const r of RECORD_PATHS)if(r.length===p.length&&r.every((k,i)=>k===p[i]))return RECORDS[r.join('.')];return null;}
 function recordContext(path){
  const p=toPath(path);
  for(const r of RECORD_PATHS)if(p.length>=r.length&&r.every((k,i)=>k===p[i]))return {collection:r.join('.'),info:RECORDS[r.join('.')],index:p.length>r.length?Number(p[r.length]):null,field:p.length>r.length+1?p[r.length+1]:null,rest:p.slice(r.length+2)};
  return null;
 }
 // Describe each changed path: module, record, field and whether other modules can observe it.
 function classify(paths,{before,after}={}){
  return paths.map(raw=>{
   const p=toPath(raw),ctx=recordContext(p),mod=moduleForPath(p),modules=Array.isArray(mod)?mod:[mod];
   let kind='value',record=null;
   if(!ctx)kind=p.length<=2&&CONTAINERS.includes(p[0]||'')?'structure':'value';
   else if(ctx.index===null)kind='structure';
   else{
    const row=get(after,[...ctx.collection.split('.'),String(ctx.index)])??get(before,[...ctx.collection.split('.'),String(ctx.index)]);
    record={collection:ctx.collection,label:ctx.info.label,index:ctx.index,id:ctx.info.id?row?.[ctx.info.id]??null:null,field:ctx.field};
    if(ctx.field===null||ctx.info.keys.includes(ctx.field))kind='key';
   }
   return {path:p.join('.'),modules,module:modules[0],kind,record};
  });
 }
 // Scope object understood by EmberwildBalanceDocument.inspect(doc,{scope}).
 // A read is {path, keys?:true, fields?:[...], shallow?:true}. A change matches when either path contains the
 // other; below a record collection, keys/fields limit which fields of a row count.
 function touches(change,read){
  const c=toPath(change),r=toPath(read.path);const n=Math.min(c.length,r.length);
  for(let i=0;i<n;i++)if(c[i]!==r[i])return false;
  if(c.length<=r.length)return true;
  if(read.shallow)return false;
  if(!read.keys&&!read.fields)return true;
  const info=RECORDS[r.join('.')];const rest=c.slice(r.length);
  if(rest.length<2)return true;
  const list=read.fields||info?.keys||[];return list.includes(rest[1]);
 }
 function scope(paths){
  const list=paths.map(toPath);
  return Object.freeze({changes:list,touches(reads){return list.some(c=>reads.some(r=>touches(c,r)));},full:false});
 }

 // References between records. Each rule names the module that holds the reference and the one it points to.
 const REFERENCES=[
  {id:'drop-source',from:'world/drops',to:'world/monsters',kind:'monster',label:'掉落來源怪物',each(d,add){(get(d,'balanceSettings.drops.entries')||[]).forEach((r,i)=>(Array.isArray(r?.sources)?r.sources:[]).forEach((id,j)=>add(id,'balanceSettings.drops.entries.'+i+'.sources.'+j,r)));}},
  {id:'drop-item',from:'world/drops',to:'items/items',kind:'item',label:'掉落道具',each(d,add){(get(d,'balanceSettings.drops.entries')||[]).forEach((r,i)=>{if(r?.type==='item')add(r.key,'balanceSettings.drops.entries.'+i+'.key',r);});}},
  {id:'monster-map',from:'world/monsters',to:'world/maps',kind:'map',label:'怪物所在地圖',each(d,add){(get(d,'balanceSettings.monsters.catalog')||[]).forEach((r,i)=>add(r?.mapIndex,'balanceSettings.monsters.catalog.'+i+'.mapIndex',r));}},
  {id:'monster-skill',from:'world/monsters',to:'combat/skills',kind:'skill',label:'怪物技能',each(d,add){(get(d,'balanceSettings.monsters.catalog')||[]).forEach((r,i)=>(Array.isArray(r?.skillAssignments)?r.skillAssignments:[]).forEach((a,j)=>{if(a?.skillId)add(a.skillId,'balanceSettings.monsters.catalog.'+i+'.skillAssignments.'+j+'.skillId',r);}));}},
  {id:'class-skill-quest',from:'characters/classes',to:'systems/quests',kind:'quest',label:'技能解鎖任務',each(d,add){(get(d,'classes')||[]).forEach((c,job)=>(Array.isArray(c?.skills)?c.skills:[]).forEach((s,i)=>(Array.isArray(s?.unlockConditions?.quests)?s.unlockConditions.quests:[]).forEach((q,j)=>add(q,'classes.'+job+'.skills.'+i+'.unlockConditions.quests.'+j,s))));}},
  {id:'class-skill-map',from:'characters/classes',to:'world/maps',kind:'map',label:'技能解鎖地圖',each(d,add){(get(d,'classes')||[]).forEach((c,job)=>(Array.isArray(c?.skills)?c.skills:[]).forEach((s,i)=>{for(const key of ['bossKills','eliteKills','bossEquipment'])(Array.isArray(s?.unlockConditions?.[key])?s.unlockConditions[key]:[]).forEach((row,j)=>{if(row?.mapIndex!==-1)add(row?.mapIndex,'classes.'+job+'.skills.'+i+'.unlockConditions.'+key+'.'+j+'.mapIndex',s);});}));}},
  {id:'skill-class',from:'combat/skills',to:'characters/classes',kind:'class',label:'技能職業',each(d,add){(get(d,'skillSystem.definitions')||[]).forEach((s,i)=>(Array.isArray(s?.jobs)?s.jobs:[]).forEach((job,j)=>add(job,'skillSystem.definitions.'+i+'.jobs.'+j,s)));}},
  {id:'skill-companion',from:'combat/skills',to:'characters/companions',kind:'companion',label:'技能所屬夥伴',each(d,add){(get(d,'skillSystem.definitions')||[]).forEach((s,i)=>{if(s?.partnerId!=null)add(s.partnerId,'skillSystem.definitions.'+i+'.partnerId',s);});}},
  {id:'shop-item',from:'systems/shop',to:'items/items',kind:'item',label:'商店道具',each(d,add){for(const pool of ['randomOffers','fixedOffers'])(get(d,'shopSettings.'+pool+'.entries')||[]).forEach((r,i)=>{if(r?.type==='item')add(r.key,'shopSettings.'+pool+'.entries.'+i+'.key',r);});}},
  {id:'shop-map',from:'systems/shop',to:'world/maps',kind:'mapId',label:'裝備商店地圖',each(d,add){(get(d,'shopSettings.equipmentStages')||[]).forEach((r,i)=>{if(r?.mapId)add(r.mapId,'shopSettings.equipmentStages.'+i+'.mapId',r);(Array.isArray(r?.unlockMapIds)?r.unlockMapIds:[]).forEach((id,j)=>add(id,'shopSettings.equipmentStages.'+i+'.unlockMapIds.'+j,r));});}},
  {id:'story-gear-skill',from:'systems/story',to:'combat/skills',kind:'skill',label:'劇情裝備技能',each(d,add){(get(d,'story.gearRewards')||[]).forEach((r,i)=>{if(r?.skillId)add(r.skillId,'story.gearRewards.'+i+'.skillId',r);});}}
 ];
 const TARGETS={
  monster:d=>new Set((get(d,'balanceSettings.monsters.catalog')||[]).map(r=>r?.id)),
  item:d=>new Set((get(d,'items')||[]).map(r=>r?.id)),
  map:d=>{const n=(get(d,'balanceSettings.maps.catalog')||[]).length;return {has:v=>Number.isInteger(v)&&v>=0&&v<n};},
  mapId:d=>new Set((get(d,'balanceSettings.maps.catalog')||[]).map(r=>r?.id)),
  skill:d=>new Set((get(d,'skillSystem.definitions')||[]).filter(s=>!s?.deleted).map(r=>r?.id)),
  class:d=>{const n=(get(d,'classes')||[]).length;return {has:v=>Number.isInteger(v)&&v>=0&&v<n};},
  companion:d=>new Set((get(d,'companions')||[]).map(r=>r?.id)),
  quest:d=>new Set(['tutorial',...(get(d,'balanceSettings.quests.design.side')||get(d,'balanceSettings.quests.side')||[]).map(r=>r?.id)])
 };
 // Index of every reference: key "kind:id" -> [{rule, module, path, owner}]. Rebuilt per document version;
 // reverse lookups then cost O(1) instead of a scan of every module.
 function referenceIndex(doc,{rules=REFERENCES}={}){
  const index=new Map();
  for(const rule of rules)rule.each(doc,(id,path,owner)=>{const key=rule.kind+':'+id;if(!index.has(key))index.set(key,[]);index.get(key).push({rule:rule.id,label:rule.label,module:rule.from,target:rule.to,path,owner:owner?.id??owner?.name??null});});
  return {index,referencesTo(kind,id){return index.get(kind+':'+id)||[];},
   // References whose target is missing in `doc` (optionally only for rules touching the given modules).
   broken(modules){const want=modules?new Set(modules):null,out=[],cache=new Map();for(const rule of rules){if(want&&!want.has(rule.from)&&!want.has(rule.to))continue;const t=cache.get(rule.kind)||TARGETS[rule.kind](doc);cache.set(rule.kind,t);rule.each(doc,(id,path,owner)=>{if(!t.has(id))out.push({rule:rule.id,label:rule.label,module:rule.from,target:rule.to,kind:rule.kind,id,path,owner:owner?.id??owner?.name??null});});}return out;}};
 }
 // Validators of the shared document check (EmberwildBalanceDocument.inspect) and the modules whose data they read.
 const VALIDATORS={
  'document-preflight':['meta/document'],'field-rules':['*'],'healing-potions':['items/items','world/drops'],'seconds-timing':['combat/rules','meta/balance-settings','world/monsters','systems/rewards','combat/skills','combat/statuses','items/items','characters/companion-settings','equipment/forms','meta/document'],
  'skill-system':['combat/skills','combat/skill-system'],'status-definitions':['combat/statuses'],'equipment-effects':['equipment/power-system'],'drop-references':['world/drops','items/items','world/monsters'],
  'class-unlocks':['characters/classes','systems/quests','world/maps'],'wishing-lake':['systems/wishing-lake','items/items','items/inventory-icons','characters/companions','equipment/settings','world/monsters','characters/progression','world/maps'],
  'crafting':['systems/crafting'],'tutorials':['systems/tutorials','systems/story','items/items'],'story':['systems/story','world/maps','world/monsters','items/items','systems/crafting','combat/skills','equipment/forms'],
  'inventory-catalogue':['items/inventory-icons','items/items','systems/shop','systems/crafting','characters/companion-settings','equipment/power-system','characters/companions','characters/classes','equipment/forms','characters/support-skills','items/starter-packs','interface/presentation','world/drops','systems/economy','equipment/settings','world/maps','world/monsters','characters/progression','systems/quests','combat/skill-settings']
 };
 // Direct dependencies: modules whose key data a module's validation reads. Derived from REFERENCES and VALIDATORS,
 // not maintained separately.
 function dependencies(){
  const deps=new Map(MODULES.map(m=>[m.id,new Set()]));
  for(const r of REFERENCES)if(r.from!==r.to)deps.get(r.from).add(r.to);
  for(const mods of Object.values(VALIDATORS)){if(mods.includes('*'))continue;const [owner,...reads]=mods;for(const m of reads)if(m!==owner)deps.get(owner).add(m);}
  return new Map([...deps].map(([k,v])=>[k,[...v].sort()]));
 }
 function validatorsFor(id){return Object.entries(VALIDATORS).filter(([,m])=>m.includes(id)||m.includes('*')).map(([k])=>k);}
 function dependents(id){const out=[];for(const [m,d] of dependencies())if(d.includes(id))out.push(m);return out.sort();}

 // Manifest: module list, versions and content hashes. hashes = {moduleId:{sha256,bytes}|undefined}.
 function createManifest({layout,hashes,integrated,previous=null}){
  const prev=new Map((previous?.modules||[]).map(m=>[m.id,m])),deps=dependencies();let changed=false;
  const modules=MODULES.map(m=>{
   const h=hashes[m.id],p=prev.get(m.id),same=p&&h&&p.sha256===h.sha256&&p.present!==false||p&&!h&&p.present===false;
   if(!same)changed=true;
   const row={id:m.id,title:m.title,file:m.file,source:sourceOf(m),present:!!h,version:same?p.version:(p?.version||0)+1};
   if(h){row.sha256=h.sha256;row.bytes=h.bytes;}
   row.dependsOn=deps.get(m.id);row.validators=validatorsFor(m.id);
   return row;
  });
  return {schema:SCHEMA,formatVersion:FORMAT_VERSION,documentSchema:DOCUMENT_SCHEMA,dataRevision:(previous?.dataRevision||0)+(changed||!previous?1:0),
   integrated:{file:INTEGRATED_FILE,sha256:integrated.sha256,bytes:integrated.bytes},layout,
   compatibility:{loader:'data/balance.json',positionalReferences:['balanceSettings.monsters.catalog[].mapIndex','classes[] (job index)','skillSystem.definitions[].jobs'],note:'data/balance.json 由模組自動產生，請勿直接修改。'},
   modules};
 }
 function checkManifest(manifest){
  const errors=[];
  if(!isObject(manifest))return ['manifest 必須為物件'];
  if(manifest.schema!==SCHEMA)errors.push('manifest schema 不支援：'+manifest.schema);
  if(manifest.formatVersion!==FORMAT_VERSION)errors.push('manifest formatVersion 不支援：'+manifest.formatVersion);
  const ids=new Set();for(const m of Array.isArray(manifest.modules)?manifest.modules:[]){if(!BY_ID.has(m.id))errors.push('manifest 含未知模組：'+m.id);if(ids.has(m.id))errors.push('manifest 模組重複：'+m.id);ids.add(m.id);if(BY_ID.get(m.id)&&BY_ID.get(m.id).file!==m.file)errors.push('模組 '+m.id+' 檔案路徑不符：'+m.file);}
  for(const m of MODULES)if(!ids.has(m.id))errors.push('manifest 缺少模組：'+m.id);
  if(!isObject(manifest.layout))errors.push('manifest 缺少 layout');
  if(!/^[a-f0-9]{64}$/.test(manifest.integrated?.sha256||''))errors.push('manifest 缺少整合檔雜湊');
  return errors;
 }
 const api={SCHEMA,FORMAT_VERSION,DOCUMENT_SCHEMA,SOURCE_DIR,INTEGRATED_FILE,MANIFEST_FILE,CONTAINERS,MODULES,RECORDS,REFERENCES,VALIDATORS,
  module:id=>BY_ID.get(id),serialize,get,toPath,pathText,split,assemble,moduleForPath,modulePaths,sourceOf,changes,classify,recordContext,touches,scope,
  referenceIndex,dependencies,dependents,validatorsFor,createManifest,checkManifest};
 root.EmberwildBalanceModules=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(root);
const M=root.EmberwildBalanceModules;
const utf8Length=text=>new TextEncoder().encode(text).length;
// Field patterns of a JSON value: object keys joined by dots, array positions as *.
const fieldPatterns=value=>{const out=new Set();(function walk(v,p){if(Array.isArray(v)){if(!v.length)out.add(p);for(const x of v)walk(x,p?p+'.*':'*');return;}if(v&&typeof v==='object'){const keys=Object.keys(v);if(!keys.length)out.add(p);for(const k of keys)walk(v[k],p?p+'.'+k:k);return;}out.add(p);})(value,'');return out;};
// JSON types seen for each field pattern of a value (number, string, boolean or null leaves).
const fieldTypes=value=>{const out=new Map();(function walk(v,p){if(Array.isArray(v)){for(const x of v)walk(x,p?p+'.*':'*');return;}if(v&&typeof v==='object'){for(const k of Object.keys(v))walk(v[k],p?p+'.'+k:k);return;}const t=v===null?'null':typeof v;if(!out.has(p))out.set(p,new Set());out.get(p).add(t);})(value,'');return out;};
// Documentation modules: the game regenerates them on export, so their fields are never "lost".
const REGENERATED_MODULES=new Set(['meta/reference','meta/notes']);
class ReleaseService{
 constructor({api,validate,effective=null,ticketStore=null,validatorCommit=null,contract=null}){this.api=api;this.validatorCommit=validatorCommit;this.contract=contract&&Object.keys(contract).length?contract:null;this.validateDocument=validate;this.effectiveDocument=effective;this.base='/repos/Horios/DreamingAbyss';this.tickets=ticketStore||new Map();}
 branch(value){if(!['main','chatgpt-dev'].includes(value))throw Error('僅允許 main／chatgpt-dev');return value;}
 async validate({data}){CM.assertSupported(data);return {data:CM.assertSupported(this.validateDocument(data)),valid:true};}
 async requireMonsterRuntime(target,candidate){
  const maps=candidate.balanceSettings?.maps?.catalog||[],monsters=candidate.balanceSettings?.monsters?.catalog||[];
  const needed=maps.some((m,i)=>m.mapType!=='final'&&(m.bossStageMode==='random'||monsters.filter(x=>x.mapIndex===i&&x.kind==='boss').length!==1))||monsters.some(m=>m.kind==='elite'||m.kind==='boss'&&(m.enabled===false||(m.bossStageCount??1)!==1)||m.baseStats&&(m.baseStats.hp>0||m.baseStats.attack>0||m.baseStats.defense>=0))||(candidate.balanceSettings?.drops?.entries||[]).some(d=>['equipment','token'].includes(d.type))||(candidate.items||[]).filter(x=>['imbue','ward','elementTonic'].includes(x.type)).length>15;
  if(!needed)return;
  const source=await this.api(this.base+'/contents/js/balance/balance-document.js?ref='+target.commit),text=source.type==='file'&&source.encoding==='base64'?decodeGitContent(source.content):'';
  if(!/monsterDesignVersion\s*:\s*1\b/.test(text))throw Error('目標遊戲程式尚未支援怪物個別設定、物品連結或多種 BOSS 陣容。請先升級該分支遊戲程式，再發布平衡 JSON。');
 }
 async requireRuntimeCapabilities(target,candidate){
  if(candidate.crafting){const source=await this.api(this.base+'/contents/js/balance/balance-document.js?ref='+target.commit),text=source.type==='file'&&source.encoding==='base64'?decodeGitContent(source.content):'';if(!/craftingVersion\s*:\s*1\b/.test(text))throw Error('目標遊戲尚未支援即時製作，請先更新該分支程式。');}
  // Game v0.119: on-screen text overrides. Older game code keeps the field but never applies it, so publishing would change nothing.
  if(candidate.textOverrides?.entries?.length){const source=await this.api(this.base+'/contents/js/balance/balance-document.js?ref='+target.commit),text=source.type==='file'&&source.encoding==='base64'?decodeGitContent(source.content):'';if(!/textOverridesVersion\s*:\s*1\b/.test(text))throw Error('目標遊戲程式尚未支援文字覆寫（textOverrides）；請先將遊戲程式升級至 v0.119 以上，再發布這份平衡 JSON。');}
  if(candidate.balanceSettings?.meta?.combatTimingVersion===1){const source=await this.api(this.base+'/contents/js/balance/balance-document.js?ref='+target.commit),text=source.type==='file'&&source.encoding==='base64'?decodeGitContent(source.content):'';if(!/combatTimingVersion\s*:\s*1\b/.test(text))throw Error('目標遊戲尚未支援秒數／MP 戰鬥；請先升級該分支程式，禁止把新資料寫入舊回合制正式版。');const c=candidate.balanceSettings.combat?.seconds,m=candidate.balanceSettings.meta;if((m.independentActionsVersion===1||c?.actionModel==='independent')&&!/independentActionsVersion\s*:\s*1\b/.test(text))throw Error('目標遊戲尚未支援獨立普攻與瞬發技能；請先升級該分支程式。');if((m.continuousExplorationVersion===1||c?.recovery)&&!/continuousExplorationVersion\s*:\s*1\b/.test(text))throw Error('目標遊戲尚未支援連續探索與脫戰恢復；請先升級該分支程式。');}

  if(candidate.wishingLake){const source=await this.api(this.base+'/contents/js/balance/balance-document.js?ref='+target.commit),text=source.type==='file'&&source.encoding==='base64'?decodeGitContent(source.content):'';if(!/wishingLakeVersion\s*:\s*1\b/.test(text))throw Error('目標版本尚未支援許願湖，請先升級遊戲程式，再發布設定。');}
  if(candidate.items?.some(x=>x.type==='healPotion'&&x.healAmount!==undefined)){const source=await this.api(this.base+'/contents/js/balance/balance-document.js?ref='+target.commit),text=source.type==='file'&&source.encoding==='base64'?decodeGitContent(source.content):'';if(!/healingPotionVersion\s*:\s*1\b/.test(text))throw Error('目標遊戲尚未支援固定 HP 治療藥水與 VIP 購買條件，請先更新該分支程式。');}
  if(candidate.story?.gearRewards?.length||candidate.skillSystem?.gemSlotRuleVersion===2||candidate.skillSystem?.gems?.some(g=>g.base&&!g.skill)){const source=await this.api(this.base+'/contents/js/balance/balance-document.js?ref='+target.commit),text=source.type==='file'&&source.encoding==='base64'?decodeGitContent(source.content):'';const attributes=candidate.skillSystem?.gems?.length&&candidate.skillSystem.gems.every(g=>g.base&&!g.skill);if(attributes&&!/attributeGemsVersion\s*:\s*1\b/.test(text))throw Error('目標遊戲尚未支援屬性寶石，請先更新該分支程式。');if((!attributes&&!/equipmentGemModeVersion\s*:\s*2\b/.test(text))||candidate.story?.gearRewards?.length&&!/storyEquipmentLessonsVersion\s*:\s*1\b/.test(text))throw Error('目標遊戲尚未支援第一孔規則與裝備教學任務，請先更新測試分支程式。');}

  if(candidate.skillSystem){const source=await this.api(this.base+'/contents/js/balance/balance-document.js?ref='+target.commit),text=source.type==='file'&&source.encoding==='base64'?decodeGitContent(source.content):'';if(!/skillSystemVersion\s*:\s*1\b/.test(text))throw Error('目標遊戲尚未支援新版技能、裝備與寶石系統；請先升級該分支程式。');}

  if(candidate.equipmentPowerSystem?.strength?.acquisitionVersion===1||candidate.shopSettings?.equipmentStages?.length){
   const source=await this.api(this.base+'/contents/js/balance/balance-document.js?ref='+target.commit),text=source.type==='file'&&source.encoding==='base64'?decodeGitContent(source.content):'';
   if(!/equipmentAcquisitionVersion\s*:\s*1\b/.test(text))throw Error('目標版本尚未支援裝備取得、固定商店與 BOSS 通關解鎖，請先升級該分支遊戲程式。');
  }

  if((candidate.starterPacks||[]).some(row=>row.length===1)||candidate.starterPackItems?.some(row=>row.length)){
   const source=await this.api(this.base+'/contents/js/balance/balance-document.js?ref='+target.commit),text=source.type==='file'&&source.encoding==='base64'?decodeGitContent(source.content):'';
   if(!/starterMailVersion\s*:\s*1\b/.test(text))throw Error('目標遊戲程式尚未支援新手武器信箱禮包與自由贈品。請先升級該分支遊戲程式，再發布平衡 JSON。');
  }

  const catalogueOnly=(candidate.inventoryIcons||[]).some(r=>r.description!==undefined)&&(candidate.items||[]).some(item=>!Object.hasOwn(item,'description'));
  if(catalogueOnly){
   const source=await this.api(this.base+'/contents/js/balance/balance-document.js?ref='+target.commit),text=source.type==='file'&&source.encoding==='base64'?decodeGitContent(source.content):'';
   if(!/EmberwildInventoryIcons\.migrateDescriptions\b/.test(text))throw Error('目標遊戲程式尚未支援集中物品說明。請先升級該分支遊戲程式，再發布平衡 JSON。');
  }
  if(candidate.story?.quests?.length){
   const source=await this.api(this.base+'/contents/js/balance/balance-document.js?ref='+target.commit),text=source.type==='file'&&source.encoding==='base64'?decodeGitContent(source.content):'';
   if(!/storyVersion\s*:\s*1\b/.test(text))throw Error('目標版本尚未支援任務／劇情系統，請先升級該分支遊戲程式。');
  }
  if(candidate.tutorials!==undefined){
   const source=await this.api(this.base+'/contents/js/balance/balance-document.js?ref='+target.commit),text=source.type==='file'&&source.encoding==='base64'?decodeGitContent(source.content):'';
   if(!/tutorialsVersion\s*:\s*1\b/.test(text))throw Error('目標版本尚未支援教學系統（需要遊戲 v0.144 以上），請先升級該分支遊戲程式。');
  }
  const encounters=candidate.story?.quests?.some(q=>q.stages?.some(s=>s.encounter?.enabled));
  if(encounters||candidate.timeUnits?.consumableClock==='exploration'){
   const source=await this.api(this.base+'/contents/js/balance/balance-document.js?ref='+target.commit),text=source.type==='file'&&source.encoding==='base64'?decodeGitContent(source.content):'';
   if(encounters&&!/questEncountersVersion\s*:\s*1\b/.test(text))throw Error('目標版本尚未支援任務關卡，請先升級該分支遊戲程式。');
   if(candidate.timeUnits?.consumableClock==='exploration'&&!/consumableClockVersion\s*:\s*1\b/.test(text))throw Error('目標版本尚未支援有效探索時間增益，請先升級該分支遊戲程式。');
  }
  await this.requireMonsterRuntime(target,candidate);
  const icons=Boolean(candidate.inventoryIcons?.length),palette=Boolean(candidate.iconColorTemplates?.length);
  if(target.branch!=='main'||(!icons&&!palette))return;
  const source=await this.api(this.base+'/contents/js/balance/balance-document.js?ref='+target.commit);
  const text=source.type==='file'&&source.encoding==='base64'?decodeGitContent(source.content):'';
  if(palette&&!/iconColorTemplatesVersion\s*:\s*1\b/.test(text))throw Error('正式版程式尚未支援色彩模板。請先升級正式版程式，再發布這份平衡 JSON。');
  if((candidate.inventoryIcons||[]).some(r=>r.sellPrice!==undefined||r.saleEnabled!==undefined||r.salvageRewards!==undefined||r.displayName!==undefined)&&!/itemDetailsVersion\s*:\s*2/.test(text))throw Error('目標版本尚未支援全域道具個別售價；請先升級遊戲程式。');
  const iconVersion=Number(text.match(/inventoryIconsVersion\s*:\s*(\d+)/)?.[1]||0),needsV2=(candidate.inventoryIcons||[]).some(r=>r.color!==undefined||r.description!==undefined||r.kind==='equipment');
  if(icons&&(iconVersion<1||needsV2&&iconVersion<2))
   throw Error('正式版程式尚未支援道具圖示設定。請先將已測試的遊戲程式升級至 main，再發布這份平衡 JSON。');
 }
 // Reads one file at a commit. The contents API omits files over 1 MB (encoding "none"); the same blob is then read
 // from the Git API. optional:true returns null for a 404.
 async readFile(file,commit,{optional=false}={}){
  let f;try{f=await this.api(this.base+'/contents/'+file+'?ref='+commit);}catch(error){if(optional&&error.status===404)return null;throw error;}
  if(optional&&(!f||f.type!=='file'))return null;
  if(!f||f.type!=='file')throw Error('線上 '+file+' 不是檔案');
  if(f.encoding!=='base64'||!f.content){if(!/^[a-f0-9]{40}$/.test(f.sha||''))throw Error('JSON 檔案格式無效');const blob=await this.api(this.base+'/git/blobs/'+f.sha);if(blob.encoding!=='base64'||typeof blob.content!=='string')throw Error('JSON 檔案格式無效（Git blob 編碼 '+blob.encoding+'）');f={...f,content:blob.content,encoding:'base64'};}
  return {sha:f.sha,text:decodeGitContent(f.content)};
 }
 async sha256(text){return digest(text);}
 async gitBlobSha(text){const b=new TextEncoder().encode(text),h=new TextEncoder().encode('blob '+b.length+'\0'),all=new Uint8Array(h.length+b.length);all.set(h);all.set(b,h.length);return [...new Uint8Array(await crypto.subtle.digest('SHA-1',all))].map(n=>n.toString(16).padStart(2,'0')).join('');}
 // A snapshot pins every file to one commit. On a modular branch (data/balance/manifest.json exists) the integrated
 // data/balance.json is split locally and each module is checked against the Git tree (blob SHA) and the manifest
 // (SHA-256), so three requests prove sources, manifest and integrated file belong together.
 async snapshot(args){return this.view(await this.read(args));}
 async read({branch,ref}){
  branch=this.branch(branch);if(ref&&!/^[a-f0-9]{40}$/.test(ref))throw Error('commit SHA 格式錯誤');
  const head=await this.api(this.base+'/git/ref/heads/'+branch),commit=ref||head.object.sha;
  const [integrated,manifestFile]=await Promise.all([this.readFile('data/balance.json',commit),this.readFile(M.MANIFEST_FILE,commit,{optional:true})]);
  let data;try{data=JSON.parse(integrated.text);}catch{throw Error('線上 JSON 無法解析');}
  const out={branch,commit,head:head.object.sha,blob:integrated.sha,data,layout:'legacy'};
  let manifest=null;try{manifest=manifestFile&&JSON.parse(manifestFile.text);}catch{throw Error('線上模組清單無法解析');}
  // No manifest, or a file there that is not a module manifest at all: the branch predates modules (legacy flow).
  if(!manifest||!(manifest.schema===M.SCHEMA||typeof manifest.schema==='string'&&manifest.schema.startsWith('dreaming-abyss-balance-modules-')))return out;
  // A manifest this workbench cannot read means the game moved to a newer module contract. Falling back to the
  // legacy single-file flow would write data/balance.json without its modules, so it stops here instead.
  const problems=M.checkManifest(manifest);
  if(problems.length)throw Object.assign(Error('工作台的模組契約與 '+branch+' 分支不相容（'+problems.slice(0,4).join('；')+(problems.length>4?'…等 '+problems.length+' 項':'')+'）。請先同步工作台（node scripts/sync-game.cjs）並重新部署，再取得版本或發布。'),{status:409,layer:'契約',code:'contract',problems});
  const tree=await this.api(this.base+'/git/trees/'+commit+'?recursive=1'),blobs=new Map((tree.tree||[]).filter(x=>x.type==='blob').map(x=>[x.path,x.sha]));
  if(tree.truncated)throw Error('Git tree 過大，無法核對模組');
  const parts=M.split(data),modules={},mismatched=[],integratedHash=await this.sha256(integrated.text);
  for(const row of manifest.modules){
   const value=parts.modules[row.id],text=value===undefined?null:M.serialize(value),path=M.SOURCE_DIR+'/'+row.file;
   const entry={id:row.id,title:row.title,file:path,version:row.version,sha256:row.sha256||null,present:row.present};
   if(text!==null){entry.actualSha256=await this.sha256(text);entry.text=text;}
   if(text===null?row.present||blobs.has(path):!row.present||blobs.get(path)!==await this.gitBlobSha(text)||entry.actualSha256!==row.sha256)mismatched.push(row.id);
   modules[row.id]=entry;
  }
  const consistency=integratedHash!==manifest.integrated.sha256?'integrated-newer':mismatched.length?'modules-mismatch':'consistent';
  // Files that define the data contract, compared with the copies this workbench was built from.
  const contractDrift=this.contract?Object.entries(this.contract).filter(([file,sha])=>blobs.get(file)!==sha).map(([file])=>file):[];
  return {...out,layout:'modular',manifest,modules,mismatched,consistency,contractDrift,blobs:Object.fromEntries([...blobs].filter(([p])=>p.startsWith(M.SOURCE_DIR+'/')))};
 }
 // Public view of a snapshot for the browser: module texts and the tree map stay on the server.
 view(snapshot){if(!snapshot||snapshot.layout!=='modular')return snapshot;const {blobs,modules,...rest}=snapshot;return {...rest,modules:Object.fromEntries(Object.entries(modules).map(([id,m])=>[id,{id,title:m.title,version:m.version,sha256:m.sha256,present:m.present}]))};}
 async history({branch,page=1,module}){
  branch=this.branch(branch);if(!Number.isInteger(page)||page<1||page>1000)throw Error('歷史頁碼無效');
  const def=module===undefined?null:M.module(module);if(module!==undefined&&!def)throw Error('未知模組：'+module);
  const file=def?M.SOURCE_DIR+'/'+def.file:'data/balance.json';
  const [head,rows]=await Promise.all([this.api(this.base+'/git/ref/heads/'+branch),this.api(this.base+'/commits?sha='+branch+'&path='+encodeURIComponent(file)+'&per_page=20&page='+page)]);
  return {branch,head:head.object.sha,page,module:def?.id||null,file,hasMore:rows.length===20,versions:rows.map((c,i)=>({commit:c.sha,message:c.commit.message,date:c.commit.committer.date,branch,current:page===1&&i===0,parent:c.parents[0]?.sha||null}))};
 }
 // Next preview version: chatgpt-dev must advance data/preview-version.json once per commit (game CI rule).
 async nextPreviewVersion(target){
  if(target.branch!=='chatgpt-dev')return null;
  const file=await this.readFile('data/preview-version.json',target.commit,{optional:true});if(!file)return null;
  let value;try{value=JSON.parse(file.text);}catch{return null;}
  const m=typeof value?.version==='string'&&value.version.match(/^v(\d+)\.(\d{3})$/);if(!m)return null;
  const n=Number(m[1])*1000+Number(m[2])+1,next='v'+Math.floor(n/1000)+'.'+String(n%1000).padStart(3,'0');
  return {from:value.version,to:next,text:file.text.replace(value.version,next)};
 }
 // Modules to write: those whose canonical text differs from the target's. Unchanged modules are never rewritten.
 async plan(target,candidate,{manifestFrom=null,source=null}={}){
  const parts=M.split(candidate),files=[],changed=[],hashes={};
  for(const m of M.MODULES){
   const value=parts.modules[m.id],text=value===undefined?null:M.serialize(value),old=target.modules[m.id];
   if(text!==null)hashes[m.id]={sha256:await this.sha256(text),bytes:utf8Length(text)};
   const same=text===null?!old.present:old.present&&old.text===text;
   if(!same){changed.push({id:m.id,title:m.title,from:old.version,file:M.SOURCE_DIR+'/'+m.file,removed:text===null});files.push({path:M.SOURCE_DIR+'/'+m.file,content:text});}
  }
  const integrated=M.serialize(M.assemble(parts.modules,parts.layout));
  if(integrated!==M.serialize(candidate))throw Error('模組重新整合結果與候選資料不一致，已停止');
  const manifest=manifestFrom||M.createManifest({layout:parts.layout,hashes,integrated:{sha256:await this.sha256(integrated),bytes:utf8Length(integrated)},previous:target.manifest});
  if(manifestFrom&&source){for(const c of changed)c.to=source.modules[c.id]?.version;}else for(const c of changed)c.to=manifest.modules.find(r=>r.id===c.id)?.version;
  return {changed,files,integrated,manifest};
 }
 async prepare({kind='preview',branch,restoreCommit,sourceCommit,expectedCommit,message,data,modules,baseModules},session){
  if(!['preview','restore','promote'].includes(kind))throw Error('不支援此發布類型');
  const target=await this.read({branch:kind==='preview'?'chatgpt-dev':kind==='promote'?'main':this.branch(branch)});
  let source=null;
  if(kind==='promote'){
   source=await this.read({branch:'chatgpt-dev'});if(source.commit!==sourceCommit)throw Object.assign(Error('測試版已更新，請重新取得並重新比較。'),{status:409});
   if(source.layout==='modular'&&source.consistency!=='consistent')throw Object.assign(Error('測試版的來源模組與整合檔不一致（'+source.consistency+'），請先在遊戲 Repository 執行 resync 再升級正式版'),{status:409});
   data=source.data;
  }
  if(kind==='restore'){
   if(!/^[a-f0-9]{40}$/.test(restoreCommit))throw Error('歷史 commit SHA 無效');
   const lineage=await this.api(this.base+'/compare/'+restoreCommit+'...'+target.commit);
   if(!['ahead','identical'].includes(lineage.status))throw Error('歷史版本不屬於此分支');
   const old=await this.read({branch:target.branch,ref:restoreCommit});data=old.data;message='restore balance data to '+restoreCommit;
  }
  // A workbench built from other contract files would validate by old rules and can miss new fields. Promotion
  // copies data already validated on the test branch, so it is not held back by the production branch's code.
  if(kind!=='promote'&&target.contractDrift?.length)throw Object.assign(Error('工作台內建的遊戲資料契約與 '+target.branch+' 分支不同（'+target.contractDrift.join('、')+'）。請先同步工作台（node scripts/sync-game.cjs）並重新部署，再發布。'),{status:409,layer:'契約',code:'contract',files:target.contractDrift});
  if(target.layout==='modular'&&target.consistency!=='consistent')throw Object.assign(Error('目標分支的 data/balance.json 與來源模組不一致（'+(target.consistency==='integrated-newer'?'舊版發布器只寫入了整合檔':'模組 '+target.mismatched.join('、'))+'）。請先在遊戲 Repository 執行 node scripts/balance-modules.cjs resync，再重新比較。'),{status:409,consistency:target.consistency});
  if(target.commit!==expectedCommit){
   // Another publish moved the branch. Continue only when none of the modules this draft changes moved too.
   const known=kind==='preview'&&target.layout==='modular'&&baseModules&&typeof baseModules==='object'&&!Array.isArray(baseModules);
   if(!known)throw Object.assign(Error('線上版本已更新，請重新取得最新版並重新比較。'),{status:409});
   for(const id of Object.keys(baseModules))if(!M.module(id))throw Error('未知模組：'+id);
   const conflicts=Object.entries(baseModules).filter(([id,sha])=>target.modules[id]?.sha256!==sha).map(([id])=>({id,title:target.modules[id]?.title||id,version:target.modules[id]?.version}));
   if(conflicts.length)throw Object.assign(Error('線上版本已更新，且以下模組已被其他發布修改：'+conflicts.map(c=>c.title+'（'+c.id+' v'+c.version+'）').join('、')+'。請重新取得最新版並重新比較，不會覆寫他人的修改。'),{status:409,conflicts});
   if(data!==undefined){
    // A complete document built on the older commit also carries the old text of every other module. Only the
    // modules this session declared a base for are taken from it; the rest stay as the newer commit has them.
    const mine=M.split(data).modules;modules=Object.fromEntries(Object.keys(baseModules).map(id=>[id,mine[id]]));data=undefined;
   }else{
    const unbased=Object.keys(modules||{}).filter(id=>!Object.prototype.hasOwnProperty.call(baseModules,id));
    if(unbased.length)throw Object.assign(Error('線上版本已更新，而模組 '+unbased.join('、')+' 沒有附上修改依據的版本，無法確認是否覆寫他人的修改。請重新取得最新版並重新比較。'),{status:409,unbased});
   }
  }
  // Modules sent without a full document are applied onto the target's own modules.
  if(kind==='preview'&&modules&&data===undefined){
   if(target.layout!=='modular')throw Error('目標分支尚未使用模組化平衡資料，請送出完整 JSON');
   const parts=M.split(target.data),next={...parts.modules};
   for(const [id,value] of Object.entries(modules)){if(!M.module(id))throw Error('未知模組：'+id);next[id]=value;}
   data=M.assemble(next,parts.layout);
  }
  if(typeof message!=='string'||message.trim().length<4||message.length>300||/[\u0000-\u001f]/.test(message)||/^update(?: json)?$/i.test(message.trim()))throw Error('請輸入至少四個字的具體版本說明');
  CM.assertSupported(data);
  // Compare like with like: the stored JSON is not normalized, the candidate is. Both sides go through the same game load
  // (effective) or validator, so format-only differences (projections the game fills in, migrated starter packs, explicit
  // defaults) stay out of the summary and a publish with no real change is still refused.
  let candidate=CM.assertSupported(this.validateDocument(data)),comparable=true;const view=doc=>{const copy=JSON.parse(JSON.stringify(doc));return this.effectiveDocument?this.effectiveDocument(copy):this.validateDocument(copy);};
  let baseline=target.data,after=candidate;try{baseline=view(target.data);after=view(candidate);}catch{baseline=target.data;after=candidate;comparable=false;}
  // Both sides loaded by the same game and equal: there is nothing to publish, whatever the file texts look like.
  if(comparable&&kind!=='promote'&&D.stable(baseline)===D.stable(after))throw Error('沒有有效設定差異，禁止建立空白發布 commit');
  let plan=null,diff,formatOnly=[];
  if(target.layout==='modular'){
   plan=await this.plan(target,candidate,kind==='promote'&&source?.layout==='modular'?{manifestFrom:source.manifest,source}:{});
   if(comparable&&kind!=='promote'){
    // The stored modules are not normalized, the candidate is: a module can differ in text while the game loads the
    // same values from both (regenerated notes, explicit defaults, projections). Such modules keep the target's file,
    // but only when the document built that way loads to exactly the same game state as the full candidate. If it
    // does not (a skipped module carries a migration the others rely on), every differing module is written as before.
    const eb=M.split(baseline).modules,ea=M.split(after).modules,text=v=>v===undefined?null:M.serialize(v);
    const same=plan.changed.filter(c=>text(eb[c.id])===text(ea[c.id]));
    if(same.length&&same.length<plan.changed.length){
     const mine=M.split(candidate),theirs=M.split(target.data),mixedModules={...mine.modules};
     for(const c of same)mixedModules[c.id]=theirs.modules[c.id];
     let mixed=null;
     try{
      const keys=cont=>Object.keys(cont===''?M.assemble(mixedModules,mine.layout):M.assemble(mixedModules,mine.layout)[cont]||{});
      const layout=Object.fromEntries(Object.keys(mine.layout).map(cont=>[cont,theirs.layout[cont]&&keys(cont).every(k=>theirs.layout[cont].includes(k))?theirs.layout[cont]:mine.layout[cont]]));
      mixed=M.assemble(mixedModules,layout);CM.assertSupported(mixed);
      // view() validates and loads the document; an invalid mix throws and is discarded.
      if(D.stable(view(mixed))!==D.stable(after))mixed=null;
     }catch{mixed=null;}
     if(mixed){candidate=mixed;plan=await this.plan(target,candidate,{});}
     else formatOnly=same.map(c=>({id:c.id,title:c.title}));
    }
   }
   if(comparable&&kind==='preview'){
    // A field the online module has, the candidate lacks and this workbench's game build does not keep when it loads
    // the online data: the game on the branch knows a field this workbench does not. The deletion would not appear
    // in the summary (both loaded sides lack it), so the publish stops instead of removing it silently.
    const online=M.split(target.data).modules,mine=M.split(candidate).modules,loaded=M.split(baseline).modules,unknown=[];
    for(const c of plan.changed){
     if(c.removed||REGENERATED_MODULES.has(c.id)||online[c.id]===undefined)continue;
     const have=fieldPatterns(mine[c.id]),seen=fieldPatterns(loaded[c.id]);
     for(const p of fieldPatterns(online[c.id]))if(!have.has(p)&&!seen.has(p))unknown.push({module:c.id,field:p});
    }
    if(unknown.length)throw Object.assign(Error('線上資料含有工作台內建的遊戲版本不認得的欄位，這次發布會把它們刪除：'+unknown.slice(0,8).map(u=>u.module+' → '+u.field).join('、')+(unknown.length>8?'…等 '+unknown.length+' 個':'')+'。請先同步工作台（node scripts/sync-game.cjs）並重新部署，再發布。'),{status:409,layer:'契約',code:'unknown-fields',unknown});
   }
   if(kind==='preview'){
    // A field that holds only numbers online (or numbers and null) must not become text, a boolean or, where it was
    // never null, null. The game's own validation does not look at every numeric field of a record (for example a
    // skill's hitCount), so such a value would otherwise be published and loaded.
    const online=M.split(target.data).modules,mine=M.split(candidate).modules,issues=[];
    for(const c of plan.changed){
     if(c.removed||REGENERATED_MODULES.has(c.id)||online[c.id]===undefined)continue;
     const before=fieldTypes(online[c.id]);
     for(const [field,types] of fieldTypes(mine[c.id])){
      const known=before.get(field);if(!known||!known.has('number')||known.has('string')||known.has('boolean'))continue;
      const wrong=[...types].filter(t=>t!=='number'&&!known.has(t));
      if(wrong.length)issues.push({system:'型別',object:c.title+'（'+c.id+'）',field,reason:'此欄位在線上資料中是數值，候選資料出現 '+wrong.map(t=>({string:'文字',boolean:'布林值',null:'null'})[t]||t).join('、')});
     }
    }
    if(issues.length)throw Object.assign(Error('數值欄位的型別不正確：'+issues.slice(0,8).map(i=>i.object+' '+i.field+'：'+i.reason).join('；')+(issues.length>8?'…等 '+issues.length+' 項':'')),{status:400,layer:'驗證',code:'field-types',issues});
   }
   // The summary covers the changed modules only; unchanged modules are byte-identical to the target.
   const rows=[];
   for(const c of plan.changed)for(const p of M.modulePaths(c.id,candidate).concat(M.modulePaths(c.id,target.data)).filter((x,i,l)=>l.indexOf(x)===i)){const d=D.diff({[p]:M.get(baseline,p)},{[p]:M.get(after,p)});rows.push(...d.rows.map(r=>({...r,module:c.id})));}
   if(!plan.changed.length)throw Error('沒有有效設定差異，禁止建立空白發布 commit');
   // A module whose file changes only through the game's normalization still counts; its rows may be empty.
   diff={rows,total:rows.length||plan.changed.length,added:rows.filter(r=>r.type==='新增').length,modified:rows.filter(r=>r.type==='修改').length,deleted:rows.filter(r=>r.type==='刪除').length,modules:plan.changed,formatOnly};
  }else{diff=D.diff(baseline,after);if(!diff.total)throw Error('沒有有效設定差異，禁止建立空白發布 commit');}
  await this.requireRuntimeCapabilities(target,candidate);
  const version=await this.nextPreviewVersion(target);
  const ticket=randomToken(),nextVersion=(await digest(D.stable(candidate))).slice(0,12);
  if(this.tickets.prune)await this.tickets.prune();else for(const [id,t] of this.tickets)if(t.expires<Date.now())this.tickets.delete(id);
  const stored={...target,modules:undefined,blobs:undefined,data:undefined};
  await this.tickets.set(ticket,{session,kind,restoreCommit,sourceCommit,target:stored,candidate,message:message.trim(),diff,nextVersion,version,plan:plan&&{changed:plan.changed,manifest:plan.manifest},expires:Date.now()+600000});
  return {ticket,branch:target.branch,currentVersion:target.commit,nextVersion,diff,message:message.trim(),sourceCommit:kind==='promote'?sourceCommit:null,layout:target.layout,modules:plan?.changed||null,formatOnly,previewVersion:version&&{from:version.from,to:version.to}};
 }
 async commit({ticket,confirmed,productionConfirmation},session){
  const t=await this.tickets.get(ticket);if(!t||t.session!==session||t.expires<Date.now())throw Error('發布摘要已過期，請重新比較');
  CM.assertSupported(t.candidate);
  if(confirmed!==true)throw Error('必須確認完整發布摘要');
  if(t.target.branch==='main'&&productionConfirmation!=='正式版')throw Error('你正在更新正式版遊戲資料。請輸入「正式版」完成二次確認');
  if(this.tickets.take){if(!await this.tickets.take(ticket,session))throw Error('發布摘要已使用或正在提交，請核對線上版本。');}else this.tickets.delete(ticket);
  const current=await this.read({branch:t.target.branch});
  if(current.commit!==t.target.commit||current.blob!==t.target.blob)throw Object.assign(Error('線上版本已更新，請重新取得最新版並重新比較。'),{status:409});
  if(t.kind==='promote'){
   const source=await this.read({branch:'chatgpt-dev'});if(source.commit!==t.sourceCommit||D.stable(source.data)!==D.stable(t.candidate))throw Object.assign(Error('測試版已更新，請重新取得並重新比較。'),{status:409});
  }
  this.validateDocument(t.candidate);
  await this.requireRuntimeCapabilities(current,t.candidate);
  const base=await this.api(this.base+'/git/commits/'+current.commit),entries=[],blob=async content=>(await this.api(this.base+'/git/blobs',{method:'POST',body:{encoding:'utf-8',content}})).sha;
  let integratedText=JSON.stringify(t.candidate,null,2)+'\n',plan=null;
  if(current.layout==='modular'){
   // Rebuild the plan against the verified current snapshot; it must match what the summary showed.
   plan=await this.plan(current,t.candidate,t.plan?.manifest&&t.kind==='promote'?{manifestFrom:t.plan.manifest}:{});
   if(JSON.stringify(plan.changed.map(c=>c.id))!==JSON.stringify((t.plan?.changed||[]).map(c=>c.id)))throw Object.assign(Error('線上模組已變更，請重新比較。'),{status:409});
   integratedText=plan.integrated;
   for(const f of plan.files)entries.push(f.content===null?{path:f.path,mode:'100644',type:'blob',sha:null}:{path:f.path,mode:'100644',type:'blob',sha:await blob(f.content)});
   entries.push({path:M.MANIFEST_FILE,mode:'100644',type:'blob',sha:await blob(M.serialize(plan.manifest))});
  }
  const integratedBlob=await blob(integratedText);entries.push({path:'data/balance.json',mode:'100644',type:'blob',sha:integratedBlob});
  if(t.version){const fresh=await this.nextPreviewVersion(current);if(!fresh||fresh.to!==t.version.to)throw Object.assign(Error('遊戲版本號已變更，請重新比較。'),{status:409});entries.push({path:'data/preview-version.json',mode:'100644',type:'blob',sha:await blob(fresh.text)});}
  const tree=await this.api(this.base+'/git/trees',{method:'POST',body:{base_tree:base.tree.sha,tree:entries}});
  const moduleLines=plan?'\n\nModules: '+plan.changed.map(c=>c.id+(c.from?' v'+c.from:'')+'→'+(c.removed?'removed':'v'+c.to)).join(', '):'';
  const versionLine=t.version?'\nPreview-Version: '+t.version.to:'';
  const commit=await this.api(this.base+'/git/commits',{method:'POST',body:{message:(t.kind==='restore'?t.message:'balance: '+t.message)+moduleLines+versionLine+(t.kind==='promote'?(moduleLines||versionLine?'\n':'\n\n')+'Source-Test-Commit: '+t.sourceCommit:''),tree:tree.sha,parents:[current.commit]}});
  if(t.kind==='promote'){const source=await this.api(this.base+'/git/ref/heads/chatgpt-dev');if(source.object.sha!==t.sourceCommit)throw Object.assign(Error('測試版已更新，請重新取得並重新比較。'),{status:409});}
  await this.api(this.base+'/git/refs/heads/'+current.branch,{method:'PATCH',body:{sha:commit.sha,force:false}});
  const checked=await this.read({branch:current.branch});
  if(checked.blob!==integratedBlob||checked.commit!==commit.sha)throw Error('無法確認線上資料；請重新取得版本，勿重複提交');
  if(checked.layout==='modular'&&checked.consistency!=='consistent')throw Error('已提交，但線上模組與整合檔核對不一致（'+checked.consistency+'）；請勿重複提交，改由遊戲 Repository 檢查');
  // The receipt states what this commit wrote and what is still unverified. CI, Pages and the running game are
  // separate stages: deployment() fills in the ones it can prove, the rest stay 未驗證.
  const receipt={schema:'dreaming-abyss-release-receipt-v1',kind:t.kind,branch:current.branch,commit:commit.sha,parent:current.commit,committedAt:new Date().toISOString(),message:t.message,
   validatorCommit:this.validatorCommit,sourceCommit:t.kind==='promote'?t.sourceCommit:null,restoreCommit:t.kind==='restore'?t.restoreCommit:null,
   layout:current.layout,modules:plan?plan.changed.map(c=>({id:c.id,file:c.file,from:c.from??null,to:c.removed?null:c.to??null,removed:!!c.removed})):null,
   fields:{total:t.diff?.total??null,added:t.diff?.added??null,modified:t.diff?.modified??null,deleted:t.diff?.deleted??null},
   dataRevision:plan?.manifest?.dataRevision??null,dataVersion:t.nextVersion,previewVersion:t.version?{from:t.version.from,to:t.version.to}:null,
   integrated:{file:'data/balance.json',blob:integratedBlob,sha256:plan?.manifest?.integrated?.sha256||await this.sha256(integratedText)},
   stages:[{layer:'驗證',state:'通過'},{layer:'提交',state:'通過',commit:commit.sha},{layer:'CI',state:'未驗證'},{layer:'部署',state:'未驗證'},{layer:'載入',state:'未驗證'},{layer:'生效',state:'未驗證',note:'需在遊戲內實際確認'}],
   restore:{branch:current.branch,commit:current.commit,note:'在版本紀錄選擇此 commit「還原至此版本」，會建立新的還原 commit'}};
  return {commit:commit.sha,branch:current.branch,committed:true,deployment:'等待部署',message:'資料已提交，等待 GitHub Pages 部署。',modules:plan?.changed||null,previewVersion:t.version?.to||null,receipt};
 }
 // The commit request can succeed while its response is lost. This decides from GitHub alone whether the publish a
 // summary described (its base commit and data version) is on the branch. It never writes.
 async outcome({branch,baseCommit,nextVersion}){
  branch=this.branch(branch);if(!/^[a-f0-9]{40}$/.test(baseCommit||'')||!/^[a-f0-9]{12}$/.test(nextVersion||''))throw Error('發布摘要資訊無效');
  const head=(await this.api(this.base+'/git/ref/heads/'+branch)).object.sha;
  if(head===baseCommit)return {branch,state:'未提交',committed:false,commit:null,head,message:'線上版本仍是發布前的 commit，本次發布沒有寫入。請重新建立摘要後再發布。'};
  let sha=head;
  for(let i=0;i<5&&sha&&sha!==baseCommit;i++){
   const snap=await this.read({branch,ref:sha});
   if((await this.sha256(D.stable(snap.data))).slice(0,12)===nextVersion)return {branch,state:'已提交',committed:true,commit:sha,head,message:'線上已有這次發布的 commit，不需要重新提交。'};
   sha=(await this.api(this.base+'/git/commits/'+sha)).parents?.[0]?.sha||null;
  }
  return {branch,state:'無法確認',committed:false,commit:null,head,message:'線上版本已由其他提交更新，找不到這次發布的資料。請取得線上版本核對後再決定是否重新發布。'};
 }
 async deployment({branch,commit}){
  branch=this.branch(branch);if(!/^[a-f0-9]{40}$/.test(commit))throw Error('commit SHA 無效');
  // Preview dispatch runs from main, so workflow head_sha alone cannot prove deployment.
  const prefix=branch==='main'?'':'preview/',url='https://horios.github.io/DreamingAbyss/'+prefix;
  const expected=await this.read({branch,ref:commit});
  // Three separate facts: build.json names this commit and blob, the served data/balance.json is that blob, and
  // (otherwise) what the deployment workflow says. A green workflow alone never counts as deployed.
  const checks={expectedBlob:expected.blob,build:{state:'未取得'},data:{state:'未取得'},run:null};let deployed='';
  try{
   const response=await fetch(url+'data/build.json?v='+Date.now(),{cache:'no-store',signal:AbortSignal.timeout(10000)});
   if(response.ok){const build=await response.json();checks.build={state:'不符',commit:build.commit??null,branch:build.branch??null,balanceBlob:build.balanceBlob??null};if(build.branch===branch&&build.balanceBlob===expected.blob){
    if(build.commit===commit)deployed='部署成功';
    else if(/^[a-f0-9]{40}$/.test(build.commit)){const lineage=await this.api(this.base+'/compare/'+commit+'...'+build.commit);if(lineage.status==='ahead')deployed='部署成功（後續版本已包含本次資料）';}
    if(deployed)checks.build.state='相符';
   }}else checks.build.status=response.status;
  }catch(error){checks.build.error=String(error?.message||error).slice(0,120);}
  if(deployed){
   try{
    const response=await fetch(url+'data/balance.json?v='+Date.now(),{cache:'no-store',signal:AbortSignal.timeout(20000)});
    if(response.ok){const blob=await this.gitBlobSha(await response.text());checks.data={state:blob===expected.blob?'相符':'不符',blob};}else checks.data.status=response.status;
   }catch(error){checks.data.error=String(error?.message||error).slice(0,120);}
   if(checks.data.state==='相符')return {commit,branch,url,state:deployed,layer:null,checks};
   return {commit,branch,url,state:checks.data.state==='不符'?'部署未完成：網站的 data/balance.json 還不是這次發布的內容':'部署未確認：無法讀取網站的 data/balance.json',layer:'載入',checks};
  }
  const runs=await this.api(this.base+'/actions/workflows/deploy-preview.yml/runs?per_page=20');
  const relevant=runs.workflow_runs.filter(r=>r.head_sha===commit||r.display_title?.includes(commit));
  const r=relevant[0];checks.run=r?{status:r.status??null,conclusion:r.conclusion??null,url:r.html_url||null}:null;
  return {commit,branch,url,state:r?.conclusion==='failure'?'部署失敗':r?.status==='in_progress'?'部署中':'等待部署',layer:'部署',runUrl:r?.html_url||null,checks};
 }

 // Which stage an API failure belongs to, so the workbench never reports a later stage as reached.
 static layerOf(method,error){
  if(error?.layer)return error.layer;
  if(method==='validate')return '驗證';
  if(method==='prepare')return error?.issues?.length?'驗證':error?.status===409?'提交前核對':'驗證';
  if(method==='commit'||method==='outcome')return '提交';
  if(method==='deployment')return '部署';
  return '讀取線上版本';
 }
}
export {ReleaseService};


