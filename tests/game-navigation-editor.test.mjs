import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),{loadRuntime}=require('./headless-editor.cjs');
const json=(runtime,code)=>JSON.parse(runtime.run('JSON.stringify('+code+')'));

test('older documents that still list the retired guide page load without a missing-page error',()=>{
  const runtime=loadRuntime(process.cwd());
  runtime.run("data.navigation=__EMBERWILD_NAVIGATION_EDITOR.defaults();data.navigation.groups[0].pages.push({id:'guide',label:'冒險指南'});ensureArrays()");
  assert(!json(runtime,'data.navigation').groups.some(group=>group.pages.some(page=>page.id==='guide')));assert.deepEqual(json(runtime,'validateData()'),[]);assert.deepEqual(runtime.errors,[]);
});
// Game v0.278: shop, crafting and the wishing lake are 城鎮 subviews; statistics and the workshop left the menu.
test('older documents drop retired pages (wishing lake, shop, crafting, workshop, statistics) and gain 城鎮',()=>{
  const runtime=loadRuntime(process.cwd());
  runtime.run("data.navigation={version:1,groups:[{id:'adventure',label:'探索與冒險',expanded:true,pages:[{id:'battle',label:'荒野探索'},{id:'statistics',label:'戰鬥統計'},{id:'bestiary',label:'怪物圖鑑'},{id:'shop',label:'商店'}]},{id:'party',label:'角色與隊伍',expanded:true,pages:[{id:'roster',label:'隊伍編成'},{id:'partnerRoster',label:'夥伴名冊'},{id:'character',label:'角色能力'},{id:'skills',label:'技能'}]},{id:'equipment',label:'裝備與製作',expanded:false,pages:[{id:'equipment',label:'背包'},{id:'worn',label:'裝備與信物'},{id:'forge',label:'裝備強化'},{id:'crafting',label:'製作'}]},{id:'missions',label:'主要任務',expanded:true,pages:[{id:'story-main',label:'主線'},{id:'story-side',label:'支線'},{id:'story-npc',label:'NPC 任務'},{id:'quests',label:'委託'},{id:'wishingLake',label:'許願湖'}]}]};ensureArrays()");
  const ids=json(runtime,'data.navigation.groups.flatMap(g=>g.pages.map(p=>p.id))');
  for(const id of ['wishingLake','shop','crafting','forge','statistics'])assert(!ids.includes(id),id);
  assert(ids.includes('town'));
  assert.deepEqual(json(runtime,"data.navigation.groups.find(g=>g.id==='missions').pages.map(p=>p.id)"),['story-main','story-side','story-npc','quests']);
  assert.deepEqual(json(runtime,'validateData()'),[]);assert.deepEqual(runtime.errors,[]);
});
test('game navigation editor supplies and exports the complete default tree',()=>{
  const runtime=loadRuntime(process.cwd());runtime.run('data.navigation=__EMBERWILD_NAVIGATION_EDITOR.defaults()');const defaults=json(runtime,'__EMBERWILD_NAVIGATION_EDITOR.defaults()');
  assert.deepEqual(defaults.groups.map(group=>group.label),['探索','整備','城鎮','任務','圖鑑']);
  assert.deepEqual(defaults.groups.find(group=>group.id==='missions').pages.map(page=>page.label),['主線','支線','NPC 任務','委託']);
  assert.equal(defaults.groups.flatMap(group=>group.pages).length,13);assert(!defaults.groups.some(group=>group.pages.some(page=>['guide','crafting','shop','wishingLake'].includes(page.id))));
  assert.deepEqual(json(runtime,'validateData()'),[]);
  assert.deepEqual(json(runtime,'__EMBERWILD_MASTERY_EDITOR.cleanExport().navigation'),defaults);
  runtime.run('__EMBERWILD_NAVIGATION_EDITOR.select()');
  assert.match(runtime.elements.get('app').innerHTML,/調整遊戲左側樹狀列表/);
  assert.deepEqual(runtime.errors,[]);
});

test('navigation labels, group assignment and order round-trip while incomplete lists fail validation',()=>{
  const runtime=loadRuntime(process.cwd());runtime.run('data.navigation=__EMBERWILD_NAVIGATION_EDITOR.defaults()');
  runtime.run(`data.navigation.groups[0].label='冒險總覽';const source=data.navigation.groups.find(group=>group.pages.some(p=>p.id==='skills')),target=data.navigation.groups.find(group=>group.id==='explore'),entry=source.pages.splice(source.pages.findIndex(p=>p.id==='skills'),1)[0];target.pages.unshift(entry);data.navigation.groups.reverse();`);
  const exported=json(runtime,'__EMBERWILD_MASTERY_EDITOR.cleanExport().navigation');
  assert.equal(exported.groups.at(-1).label,'冒險總覽');
  assert.equal(exported.groups.at(-1).pages[0].id,'skills');
  assert.deepEqual(json(runtime,'validateData()'),[]);
  runtime.run("data.navigation.groups.at(-1).pages=data.navigation.groups.at(-1).pages.filter(page=>page.id!=='battle')");
  assert(json(runtime,'validateData()').some(issue=>issue.includes('battle')));
  assert.deepEqual(runtime.errors,[]);
});

test('older documents without the bestiary page receive it in 圖鑑',()=>{
 const r=loadRuntime(process.cwd());r.run("data.navigation=__EMBERWILD_NAVIGATION_EDITOR.defaults();for(const g of data.navigation.groups)g.pages=g.pages.filter(p=>p.id!=='bestiary');ensureArrays()");
 assert.equal(json(r,"data.navigation.groups.find(g=>g.id==='codex').pages[0].id"),'bestiary');assert.deepEqual(json(r,'validateData()'),[]);
});
