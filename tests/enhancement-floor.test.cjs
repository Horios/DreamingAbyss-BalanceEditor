// Game v0.266: enhancement adds fixed white values from balanceSettings.equipment.enhance.levels[n].stats; the cap is
// maxLevel and rows past it carry null stats. The table roundtrips through the editor and the release validator.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {loadRuntime}=require('./headless-editor.cjs');
const root=path.resolve(__dirname,'..'),game=path.resolve(root,'../DreamingAbyss');
const plain=x=>JSON.parse(JSON.stringify(x));
test('the fixed enhancement table roundtrips through the editor and release validator with the shared formula',async()=>{
 const doc=JSON.parse(fs.readFileSync(path.join(game,'data/balance.json'),'utf8'));
 const {createGameValidator}=await import('../server/online/game-validator.mjs'),validator=createGameValidator(),r=loadRuntime(root);
 r.ctx.input=doc;r.run('data=__EMBERWILD_VALIDATE_DOCUMENT(input);ensureArrays()');
 const original=plain(r.run('__EMBERWILD_RELEASE_EDITOR.current()')),E=original.balanceSettings.equipment.enhance;
 assert.deepEqual(E,doc.balanceSettings.equipment.enhance);
 assert.equal(E.maxLevel,5);for(const k of ['flatStatsPerLevel','flatStatsPerEquipmentLevel','statPerLevel'])assert.equal(Object.hasOwn(E,k),false,k);
 assert.deepEqual(E.levels[0].stats.weapon,{atk:2});assert.equal(E.levels[5].stats,null);
 assert.deepEqual(plain(r.run("EmberwildProgression.enhancedGearStats({atk:3,hp:0,def:0},3,'weapon',data.balanceSettings.equipment.enhance.levels)")),{hp:0,atk:9,def:0});
 r.run('data.balanceSettings.equipment.enhance.levels[0].stats.weapon.atk=4;markDirty()');
 assert.deepEqual(plain(r.run('validateData()')),[]);
 const edited=plain(r.run('__EMBERWILD_RELEASE_EDITOR.current()')),effective=validator.effective(edited);
 assert.equal(effective.balanceSettings.equipment.enhance.levels[0].stats.weapon.atk,4);
 assert.deepEqual(effective.balanceSettings.equipment.enhance,edited.balanceSettings.equipment.enhance);
 r.ctx.input=plain(effective);r.run('data=__EMBERWILD_VALIDATE_DOCUMENT(input);ensureArrays()');
 assert.deepEqual(plain(r.run('__EMBERWILD_RELEASE_EDITOR.current()')).balanceSettings.equipment.enhance,edited.balanceSettings.equipment.enhance);
 const negative=structuredClone(edited);negative.balanceSettings.equipment.enhance.levels[1].stats.armor.hp=-1;
 assert.throws(()=>validator.validate(negative));
 r.ctx.input=negative;r.run('data=structuredClone(input);');assert(plain(r.run('validateData()')).some(x=>/不得為負值/.test(x)));
 const missing=structuredClone(edited);missing.balanceSettings.equipment.enhance.levels[2].stats=null;
 assert.throws(()=>validator.validate(missing));
 const html=fs.readFileSync(path.join(root,'balance-editor.html'),'utf8');assert.doesNotMatch(html,/強化最低收益固定攻擊（F）/);assert.deepEqual(r.errors,[]);
});
