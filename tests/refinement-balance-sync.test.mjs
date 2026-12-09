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
// Game v0.270+: refinement is a per-level table (cost, success rate, failure, stats per profile, token bonus) instead of
// flat per-level growth coefficients.

test('refinement table and level-gap defaults match the embedded latest test document',()=>{
 assert.deepEqual(defaults.equipment.enhance,seed.balanceSettings.equipment.enhance);
 assert.deepEqual(defaults.progression.xpLevelGap,seed.balanceSettings.progression.xpLevelGap);
 assert.equal(seed.balanceSettings.meta.skillSystemVersion,1);
 const e=seed.balanceSettings.equipment.enhance;
 assert(Array.isArray(e.levels)&&e.levels.length>=e.maxLevel,'強化表列數不足');
 assert(e.levels.every((r,i)=>r.level===i+1),'強化表等級需依序');
 assert.match(source,/p==='meta\.skillSystemVersion'/);
});

test('editor imports, edits and exports the refinement table for game validation',()=>{
 const r=loadRuntime(process.cwd());
 r.ctx.imported=structuredClone(seed);
 r.run('data=structuredClone(imported);ensureArrays();');
 r.run('const row=data.balanceSettings.equipment.enhance.levels[1];row.cost.dust=21;row.stats.weapon.atk=5;markDirty();');
 const exported=JSON.parse(r.run('JSON.stringify(__EMBERWILD_MASTERY_EDITOR.cleanExport())'));
 assert.deepEqual(validator.validate(exported).balanceSettings.equipment.enhance,exported.balanceSettings.equipment.enhance);
 assert.equal(exported.balanceSettings.equipment.enhance.levels[1].cost.dust,21);
 assert.equal(exported.balanceSettings.equipment.enhance.levels[1].stats.weapon.atk,5);
 assert.deepEqual(r.errors,[]);
});

test('game validator rejects a negative refinement stat without silently coercing data',()=>{
 const doc=structuredClone(seed);
 doc.balanceSettings.equipment.enhance.levels[0].stats.weapon.atk=-1;
 assert.throws(()=>validator.validate(doc),/強化白值|不得為負值/);
});
