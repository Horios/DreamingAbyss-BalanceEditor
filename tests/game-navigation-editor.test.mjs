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
test('older documents that still list retired pages (wishing lake, shop, crafting, forge, statistics) drop them and gain the town page',()=>{
  const runtime=loadRuntime(process.cwd());
  runtime.run("data.navigation=__EMBERWILD_NAVIGATION_EDITOR.defaults();for(const g of data.navigation.groups)g.pages=g.pages.filter(p=>p.id!=='town');data.navigation.groups=data.navigation.groups.filter(g=>g.pages.length);data.navigation.groups.at(-1).pages.push({id:'wishingLake',label:'許願湖'},{id:'shop',label:'商店'},{id:'crafting',label:'製作'},{id:'forge',label:'裝備工坊'},{id:'statistics',label:'戰鬥統計'});ensureArrays()");
  const ids=json(runtime,'data.navigation.groups.flatMap(g=>g.pages.map(p=>p.id))');
  for(const id of ['wishingLake','shop','crafting','forge','statistics'])assert(!ids.includes(id),id);
  assert(ids.includes('town'));
  assert.deepEqual(json(runtime,'validateData()'),[]);assert.deepEqual(runtime.errors,[]);
});
test('game navigation editor supplies and exports the complete default tree',()=>{
  const runtime=loadRuntime(process.cwd());runtime.run('data.navigation=__EMBERWILD_NAVIGATION_EDITOR.defaults()');const defaults=json(runtime,'__EMBERWILD_NAVIGATION_EDITOR.defaults()');
  // Game (js/ui/navigation-tree.js): five groups and 13 pages; shop, crafting and the wishing lake live in the town page.
  assert.deepEqual(defaults.groups.map(group=>group.label),['探索','整備','城鎮','任務','圖鑑']);
  assert.deepEqual(defaults.groups.find(group=>group.id==='missions').pages.map(page=>page.label),['主線','支線','NPC 任務','委託']);
  assert.deepEqual(defaults.groups.find(group=>group.id==='codex').pages.map(page=>page.label),['怪物圖鑑']);
  assert.equal(defaults.groups.flatMap(group=>group.pages).length,13);
  for(const id of ['guide','statistics','forge','crafting','shop','wishingLake'])assert(!defaults.groups.some(group=>group.pages.some(page=>page.id===id)),id);
  assert.deepEqual(json(runtime,'validateData()'),[]);
  assert.deepEqual(json(runtime,'__EMBERWILD_LEVEL_EDITOR.cleanExport().navigation'),defaults);
  runtime.run('__EMBERWILD_NAVIGATION_EDITOR.select()');
  assert.match(runtime.elements.get('app').innerHTML,/調整遊戲左側樹狀列表/);
  assert.deepEqual(runtime.errors,[]);
});

test('navigation labels, group assignment and order round-trip while incomplete lists fail validation',()=>{
  const runtime=loadRuntime(process.cwd());runtime.run('data.navigation=__EMBERWILD_NAVIGATION_EDITOR.defaults()');
  runtime.run(`data.navigation.groups[0].label='冒險總覽';const source=data.navigation.groups.find(group=>group.pages.some(p=>p.id==='skills')),target=data.navigation.groups.find(group=>group.id==='explore'),entry=source.pages.splice(source.pages.findIndex(p=>p.id==='skills'),1)[0];target.pages.unshift(entry);data.navigation.groups.reverse();`);
  const exported=json(runtime,'__EMBERWILD_LEVEL_EDITOR.cleanExport().navigation');
  assert.equal(exported.groups.at(-1).label,'冒險總覽');
  assert.equal(exported.groups.at(-1).pages[0].id,'skills');
  assert.deepEqual(json(runtime,'validateData()'),[]);
  runtime.run("data.navigation.groups.at(-1).pages=data.navigation.groups.at(-1).pages.filter(page=>page.id!=='battle')");
  assert(json(runtime,'validateData()').some(issue=>issue.includes('battle')));
  assert.deepEqual(runtime.errors,[]);
});

test('older documents with the story pages under 圖鑑 get a 任務 group right below 城鎮',()=>{
 const r=loadRuntime(process.cwd());r.run("data.navigation=__EMBERWILD_NAVIGATION_EDITOR.defaults();const m=data.navigation.groups.find(g=>g.id==='missions');data.navigation.groups=data.navigation.groups.filter(g=>g!==m);data.navigation.groups.find(g=>g.id==='codex').pages.push(...m.pages);ensureArrays()");
 assert.deepEqual(json(r,'data.navigation.groups.map(g=>g.id)'),['explore','team','town','missions','codex']);assert.deepEqual(json(r,'validateData()'),[]);
});
test('older documents without the bestiary page get it at the top of 圖鑑',()=>{
 const r=loadRuntime(process.cwd());r.run("data.navigation=__EMBERWILD_NAVIGATION_EDITOR.defaults();for(const g of data.navigation.groups)g.pages=g.pages.filter(p=>p.id!=='bestiary');ensureArrays()");
 assert.equal(json(r,"data.navigation.groups.find(g=>g.id==='codex').pages[0].id"),'bestiary');assert.deepEqual(json(r,'validateData()'),[]);
});
