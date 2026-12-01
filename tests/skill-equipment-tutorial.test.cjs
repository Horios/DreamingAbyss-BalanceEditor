const test=require('node:test'),assert=require('node:assert/strict'),path=require('node:path');
const {loadRuntime}=require('./headless-editor.cjs');
const {ReleaseService}=require('../server/release-service.cjs');
test('story editor edits a quest, validates and exports the gear rewards and attribute gems',()=>{
 const r=loadRuntime(path.resolve(__dirname,'..'));r.run(`__EMBERWILD_STORY_EDITOR.select('prologue');__EMBERWILD_STORY_EDITOR.set('stages.2.name','自訂屬性鑲嵌');`);assert.deepEqual(Array.from(r.run('validateData()')),[]);const out=JSON.parse(r.run('JSON.stringify(__EMBERWILD_MASTERY_EDITOR.cleanExport())')),q=out.story.quests.find(q=>q.id==='prologue');assert.equal(q.stages[2].name,'自訂屬性鑲嵌');assert.equal(out.story.gearRewards[0].socketCount,2);assert.equal(Object.hasOwn(out.skillSystem.gems[0],'skill'),false);assert.deepEqual(out.skillSystem.gems[0].base.values,[2,4,6]);r.run("section='story';render()");assert.match(r.elements.get('app').innerHTML,/storyGearRewards/);assert.deepEqual(r.errors,[]);
});
test('publishing lessons requires both first-socket and extended story capability markers',async()=>{
 let markers='skillSystemVersion:1';const service=new ReleaseService({validate:x=>x,api:async()=>({type:'file',encoding:'base64',content:Buffer.from('const api={'+markers+'}').toString('base64')})});const doc={skillSystem:{gemSlotRuleVersion:2},story:{gearRewards:[{}]}},target={commit:'a'.repeat(40),branch:'chatgpt-dev'};await assert.rejects(service.requireRuntimeCapabilities(target,doc),/第一孔/);markers+=',equipmentGemModeVersion:2,storyEquipmentLessonsVersion:1';await service.requireRuntimeCapabilities(target,doc);
});

test('attribute gem documents require the attribute runtime marker on both release branches',async()=>{
 let attributes=false;const service=new ReleaseService({validate:x=>x,api:async()=>({type:'file',encoding:'base64',content:Buffer.from('const api={skillSystemVersion:1,storyEquipmentLessonsVersion:1,equipmentGemModeVersion:2,'+(attributes?'attributeGemsVersion:1':'')+'}').toString('base64')})});
 const doc={story:{gearRewards:[{}]},skillSystem:{gems:[{kind:0,base:{stat:'atk',unit:'flat',values:[2,4,6]}}]}};
 for(const branch of ['main','chatgpt-dev'])await assert.rejects(service.requireRuntimeCapabilities({commit:'a'.repeat(40),branch},doc),/屬性寶石/);
 attributes=true;for(const branch of ['main','chatgpt-dev'])await service.requireRuntimeCapabilities({commit:'a'.repeat(40),branch},doc);
});

