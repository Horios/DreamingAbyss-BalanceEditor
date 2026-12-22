#!/usr/bin/env node
'use strict';
// 靜態掃描編輯器與其測試，禁止以陣列位置取技能、地圖、寶石，以及已移除的欄位（見 CLAUDE.md）。
// 確實需要索引的行在行尾加 `// index-ok: 原因` 豁免。
const fs = require('node:fs');
const path = require('node:path');

const DIR = path.join(__dirname, '..');
const FILES = ['live-editor.js', 'editor-model.cjs', 'build-html.cjs', 'server.cjs', 'test/run-tests.cjs', 'test/model.test.cjs', 'test/server.test.cjs'].map(f => path.join(DIR, f));
const RULES = [
  [/\badapters?\??\.(job|index)\b|\ba\.index\b/, '以 adapter 位置取技能（改用 skillById）'],
  [/\.deleted\b/, '判斷 deleted 佔位'],
  [/\b(finalBoss|isFinalMap)\b|\.final\b/, '最終關卡欄位'],
  [/['"]-job['"]\s*\+/, '技能 id 帶職業位置（共用技能複本為 -job-職業id）'],
  [/\(\s*(doc|draft|d)\.supportSkills\s*\|\|\s*\[\]\s*\)\.(forEach|map|filter)|of\s+(doc|draft|d)\.supportSkills\s*\|\|\s*\[\]/, 'supportSkills 以職業 id 為 key，不是陣列'],
  [/\*\s*5\s*\+\s*kind|t\s*\*\s*5\b/, '以位置組寶石 key（改用 gem-種類-階級）'],
  [/\bbyPosition\s*\(/, 'byPosition('],
];
const hits = [];
for (const file of FILES) {
  if (!fs.existsSync(file)) continue;
  fs.readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
    if (line.includes('index-ok:') || /^\s*(\/\/|\*)/.test(line)) return;
    for (const [re, label] of RULES) if (re.test(line)) hits.push(`${path.relative(DIR, file)}:${i + 1} ${label}`);
  });
}
if (hits.length) {
  console.error(`check-id-refs: ${hits.length} 處違規`);
  for (const h of hits) console.error('  ' + h);
  process.exit(1);
}
console.log('check-id-refs: ok');
