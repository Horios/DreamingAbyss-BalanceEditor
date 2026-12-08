import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {createGameValidator} from '../server/online/game-validator.mjs';

const require=createRequire(import.meta.url);
const {loadRuntime}=require('./headless-editor.cjs');
const source=fs.readFileSync(new URL('../balance-editor.html',import.meta.url),'utf8');
const seedMatch=source.match(/const ORIGINAL_B64 = "([A-Za-z0-9+/=]+)";/);
const defaultsMatch=source.match(/^const BALANCE_SETTINGS_DEFAULTS = (.+);$/m);
assert(seedMatch&&defaultsMatch,'平衡工作台缺少內建設定來源');
const seed=JSON.parse(Buffer.from(seedMatch[1],'base64').toString('utf8'));
const defaults=JSON.parse(defaultsMatch[1]);
const validator=createGameValidator();
// Game v0.266 replaced the refinement growth coefficients (flatStatsPerLevel / flatStatsPerEquipmentLevel) with a fixed table:
// balanceSettings.equipment.enhance.levels[].stats holds the cumulative white values per equipment profile.

test('enhancement table and level-gap defaults match the embedded latest test document',()=>{
 assert.deepEqual(defaults.equipment.enhance,seed.balanceSettings.equipment.enhance);
 assert.deepEqual(defaults.progression.xpLevelGap,seed.balanceSettings.progression.xpLevelGap);
 assert.equal(seed.balanceSettings.meta.skillSystemVersion,1);
 assert(Array.isArray(defaults.equipment.enhance.levels)&&defaults.equipment.enhance.levels.length>=defaults.equipment.enhance.maxLevel);
 for(const field of ['flatStatsPerLevel','flatStatsPerEquipmentLevel'])assert.equal(defaults.equipment.enhance[field],undefined,field);
 assert.match(source,/p==='meta\.skillSystemVersion'/);
});

test('editor imports, edits and exports the enhancement table for game validation',()=>{
 const r=loadRuntime(process.cwd());
 r.ctx.imported=structuredClone(seed);
 r.run('data=__EMBERWILD_VALIDATE_DOCUMENT(imported);ensureArrays();');
 assert.deepEqual(JSON.parse(r.run('JSON.stringify(validateData())')),[]);
 r.run('data.balanceSettings.equipment.enhance.levels[0].stats.weapon.atk=7;data.balanceSettings.equipment.enhance.levels[0].cost.dust=11;markDirty();');
 const exported=JSON.parse(r.run('JSON.stringify(__EMBERWILD_LEVEL_EDITOR.cleanExport())'));
 assert.deepEqual(validator.validate(exported).balanceSettings.equipment.enhance,exported.balanceSettings.equipment.enhance);
 assert.equal(exported.balanceSettings.equipment.enhance.levels[0].stats.weapon.atk,7);
 assert.equal(exported.balanceSettings.equipment.enhance.levels[0].cost.dust,11);
 assert.deepEqual(r.errors,[]);
});

test('game validator rejects negative enhancement white values without silently coercing data',()=>{
 const doc=structuredClone(seed);
 doc.balanceSettings.equipment.enhance.levels[0].stats.armor.hp=-1;
 assert.throws(()=>validator.validate(doc),/強化白值|非負|不得為負值/);
});
