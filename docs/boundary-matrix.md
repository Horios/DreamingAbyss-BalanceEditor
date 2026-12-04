# 數值欄位邊界值

由 `node scripts/boundary-probe.cjs` 產生，請勿手動修改。完整資料在 `boundary-matrix.json`。

655 個數值欄位（追溯矩陣中狀態為 `effective` 者），每個欄位取第一筆資料嘗試下列編輯。資料 SHA-256 `fa6dddbafe30…`。

| 編輯 | 三個程式都保留 | 被拒絕 | 工作台保留、驗證器拒絕（發布停在驗證） | 工作台較嚴格 | 沒有錯誤但值被改變 |
|---|--:|--:|--:|--:|--:|
| 0 | 423 | 83 | 22 | 13 | 5 |
| -1 | 232 | 320 | 65 | 30 | 6 |
| 1e12 | 379 | 219 | 38 | 12 | 7 |
| 整數加 0.5 | 357 | 100 | 29 | 16 | 9 |
| 字串 "x" | 0 | 568 | 85 | 0 | 2 |
| null | 0 | 562 | 92 | 1 | 0 |

## 沒有錯誤但值被改變（29）

| 欄位 | 模組 | 原值 | 編輯 | 工作台 | 驗證器 | 遊戲 |
|---|---|---|---|---|---|---|
| `balance.affixes.poolBySlotRank.*.*.*.max` | `equipment/affix-pools` | 1 | 整數加 0.5 | preserved | 改為 2 |  |
| `equipmentForms.*.*.*.fixedEffects.*.value` | `equipment/forms` | 0 | 字串 "x" | 改為 0（還原） | 改為 0（還原） |  |
| `balanceSettings.progression.characterLevel.xpBase` | `characters/progression` | 120 | 0 | 改為 1 | 改為 1 |  |
| `balanceSettings.progression.characterLevel.xpBase` | `characters/progression` | 120 | -1 | 改為 1 | 改為 1 |  |
| `balanceSettings.progression.characterLevel.xpLinear` | `characters/progression` | 160 | -1 | 改為 0 | 改為 0 |  |
| `balanceSettings.progression.characterLevel.xpQuadratic` | `characters/progression` | 45 | -1 | 改為 0 | 改為 0 |  |
| `balanceSettings.progression.characterLevel.monsterKillXp` | `characters/progression` | 1 | 整數加 0.5 | preserved | 改為 1（還原） |  |
| `balanceSettings.progression.characterLevel.eliteKillXp` | `characters/progression` | 3 | 整數加 0.5 | preserved | 改為 3（還原） |  |
| `balanceSettings.progression.characterLevel.bossKillXp` | `characters/progression` | 10 | 整數加 0.5 | preserved | 改為 10（還原） |  |
| `balanceSettings.progression.characterLevel.maxLevel` | `characters/progression` | 10 | 0 | 改為 1 | 改為 1 |  |
| `balanceSettings.progression.characterLevel.maxLevel` | `characters/progression` | 10 | 整數加 0.5 | 改為 10（還原） | 改為 10（還原） |  |
| `balanceSettings.progression.characterLevel.classBonus.*.hp` | `characters/progression` | 6 | 1e12 | preserved | 改為 2 |  |
| `balanceSettings.progression.characterLevel.classBonus.*.atk` | `characters/progression` | 1.2 | 1e12 | preserved | 改為 0.2 |  |
| `balanceSettings.progression.characterLevel.classBonus.*.def` | `characters/progression` | 1.2 | 1e12 | preserved | 改為 0.6 |  |
| `balanceSettings.progression.characterLevel.classBonus.*.crit` | `characters/progression` | 0 | -1 | preserved | 改為 0（還原） |  |
| `balanceSettings.progression.characterLevel.classBonus.*.crit` | `characters/progression` | 0 | 1e12 | preserved | 改為 0（還原） |  |
| `statusDefinitions.*.duration` | `combat/statuses` | 99 | 0 | 改為 1 | 改為 1 |  |
| `statusDefinitions.*.duration` | `combat/statuses` | 99 | 1e12 | 改為 99（還原） | 改為 99（還原） |  |
| `statusDefinitions.*.duration` | `combat/statuses` | 99 | 整數加 0.5 | 改為 99（還原） | 改為 99（還原） |  |
| `statusDefinitions.*.modifiers.*.value` | `combat/statuses` | 0.3 | 字串 "x" | 改為 0 | 改為 0 |  |
| `statusDefinitions.*.modifiers.*.targets` | `combat/statuses` | 2 | 0 | 改為 1 | 改為 1 |  |
| `statusDefinitions.*.modifiers.*.targets` | `combat/statuses` | 2 | -1 | 改為 1 | 改為 1 |  |
| `statusDefinitions.*.modifiers.*.targets` | `combat/statuses` | 2 | 1e12 | 改為 99 | 改為 99 |  |
| `statusDefinitions.*.modifiers.*.targets` | `combat/statuses` | 2 | 整數加 0.5 | 改為 3 | 改為 3 |  |
| `statusDefinitions.*.uses` | `combat/statuses` | 1 | -1 | 改為 0 | 改為 0 |  |
| `statusDefinitions.*.uses` | `combat/statuses` | 1 | 1e12 | 改為 99 | 改為 99 |  |
| `statusDefinitions.*.uses` | `combat/statuses` | 1 | 整數加 0.5 | 改為 2 | 改為 2 |  |
| `starterPacks.*.*.growth.startLevel` | `items/starter-packs` | 1 | 整數加 0.5 | 改為 1（還原） | 改為 1（還原） |  |
| `skillSystem.clearingSkillsVersion` | `combat/skill-system` | 1 | 0 | preserved | 改為 1（還原） |  |

## 工作台保留、驗證器拒絕（331）

| 欄位 | 模組 | 原值 | 編輯 | 驗證器 | 遊戲 |
|---|---|---|---|---|---|
| `balance.combat.elementMultipliers.neutral` | `equipment/affix-pools` | 1 | -1 | 拒絕：elementMultipliers.neutral 無效 |  |
| `balance.combat.elementMultipliers.neutral` | `equipment/affix-pools` | 1 | 字串 "x" | 拒絕：balance  balance.combat.elementMultipliers.neutral：型別必須為 number |  |
| `balance.combat.elementMultipliers.neutral` | `equipment/affix-pools` | 1 | null | 拒絕：balance  balance.combat.elementMultipliers.neutral：此欄位不可為 null |  |
| `balance.combat.elementMultipliers.same` | `equipment/affix-pools` | 0.8 | -1 | 拒絕：elementMultipliers.same 無效 |  |
| `balance.combat.elementMultipliers.same` | `equipment/affix-pools` | 0.8 | 字串 "x" | 拒絕：balance  balance.combat.elementMultipliers.same：型別必須為 number |  |
| `balance.combat.elementMultipliers.same` | `equipment/affix-pools` | 0.8 | null | 拒絕：balance  balance.combat.elementMultipliers.same：此欄位不可為 null |  |
| `balance.combat.elementMultipliers.strong` | `equipment/affix-pools` | 1.3 | -1 | 拒絕：elementMultipliers.strong 無效 |  |
| `balance.combat.elementMultipliers.strong` | `equipment/affix-pools` | 1.3 | 字串 "x" | 拒絕：balance  balance.combat.elementMultipliers.strong：型別必須為 number |  |
| `balance.combat.elementMultipliers.strong` | `equipment/affix-pools` | 1.3 | null | 拒絕：balance  balance.combat.elementMultipliers.strong：此欄位不可為 null |  |
| `balance.combat.elementMultipliers.weak` | `equipment/affix-pools` | 0.85 | -1 | 拒絕：elementMultipliers.weak 無效 |  |
| `balance.combat.elementMultipliers.weak` | `equipment/affix-pools` | 0.85 | 字串 "x" | 拒絕：balance  balance.combat.elementMultipliers.weak：型別必須為 number |  |
| `balance.combat.elementMultipliers.weak` | `equipment/affix-pools` | 0.85 | null | 拒絕：balance  balance.combat.elementMultipliers.weak：此欄位不可為 null |  |
| `balance.combat.statCaps.pierce` | `equipment/affix-pools` | 30 | 1e12 | 拒絕：statCaps.pierce 必須介於 0~10000 |  |
| `balance.affixes.qualityMultiplier.normal` | `equipment/affix-pools` | 1 | 字串 "x" | 拒絕：balance  balance.affixes.qualityMultiplier.normal：型別必須為 number |  |
| `balance.affixes.qualityMultiplier.normal` | `equipment/affix-pools` | 1 | null | 拒絕：balance  balance.affixes.qualityMultiplier.normal：此欄位不可為 null |  |
| `balance.affixes.qualityMultiplier.fine` | `equipment/affix-pools` | 1.4 | 字串 "x" | 拒絕：balance  balance.affixes.qualityMultiplier.fine：型別必須為 number |  |
| `balance.affixes.qualityMultiplier.fine` | `equipment/affix-pools` | 1.4 | null | 拒絕：balance  balance.affixes.qualityMultiplier.fine：此欄位不可為 null |  |
| `balance.affixes.qualityMultiplier.rare` | `equipment/affix-pools` | 1.9 | 字串 "x" | 拒絕：balance  balance.affixes.qualityMultiplier.rare：型別必須為 number |  |
| `balance.affixes.qualityMultiplier.rare` | `equipment/affix-pools` | 1.9 | null | 拒絕：balance  balance.affixes.qualityMultiplier.rare：此欄位不可為 null |  |
| `balance.affixes.qualityMultiplier.legendary` | `equipment/affix-pools` | 2.6 | 字串 "x" | 拒絕：balance  balance.affixes.qualityMultiplier.legendary：型別必須為 number |  |
| `balance.affixes.qualityMultiplier.legendary` | `equipment/affix-pools` | 2.6 | null | 拒絕：balance  balance.affixes.qualityMultiplier.legendary：此欄位不可為 null |  |
| `balance.affixes.skillSpecialChance` | `equipment/affix-pools` | 0.4 | 字串 "x" | 拒絕：balance  balance.affixes.skillSpecialChance：型別必須為 number |  |
| `balance.affixes.skillSpecialChance` | `equipment/affix-pools` | 0.4 | null | 拒絕：balance  balance.affixes.skillSpecialChance：此欄位不可為 null |  |
| `balance.affixes.skillEffectShare` | `equipment/affix-pools` | 0.72 | 字串 "x" | 拒絕：balance  balance.affixes.skillEffectShare：型別必須為 number |  |
| `balance.affixes.skillEffectShare` | `equipment/affix-pools` | 0.72 | null | 拒絕：balance  balance.affixes.skillEffectShare：此欄位不可為 null |  |
| `balance.affixes.extendedPoolChance` | `equipment/affix-pools` | 0.55 | 字串 "x" | 拒絕：balance  balance.affixes.extendedPoolChance：型別必須為 number |  |
| `balance.affixes.extendedPoolChance` | `equipment/affix-pools` | 0.55 | null | 拒絕：balance  balance.affixes.extendedPoolChance：此欄位不可為 null |  |
| `balance.affixes.procChancePerPointPercent` | `equipment/affix-pools` | 6 | 字串 "x" | 拒絕：balance  balance.affixes.procChancePerPointPercent：型別必須為 number |  |
| `balance.affixes.procChancePerPointPercent` | `equipment/affix-pools` | 6 | null | 拒絕：balance  balance.affixes.procChancePerPointPercent：此欄位不可為 null |  |
| `balance.affixes.baseValues.attack.min` | `equipment/affix-pools` | 0 | -1 | 拒絕：baseValues.attack 範圍無效 |  |
| `balance.affixes.baseValues.attack.min` | `equipment/affix-pools` | 0 | 字串 "x" | 拒絕：balance  balance.affixes.baseValues.attack.min：型別必須為 number |  |
| `balance.affixes.baseValues.attack.min` | `equipment/affix-pools` | 0 | null | 拒絕：balance  balance.affixes.baseValues.attack.min：此欄位不可為 null |  |
| `balance.affixes.baseValues.attack.max` | `equipment/affix-pools` | 1 | -1 | 拒絕：baseValues.attack 範圍無效 |  |
| `balance.affixes.baseValues.attack.max` | `equipment/affix-pools` | 1 | 字串 "x" | 拒絕：balance  balance.affixes.baseValues.attack.max：型別必須為 number |  |
| `balance.affixes.baseValues.attack.max` | `equipment/affix-pools` | 1 | null | 拒絕：balance  balance.affixes.baseValues.attack.max：此欄位不可為 null |  |
| `balance.affixes.baseValues.hp.min` | `equipment/affix-pools` | 1 | -1 | 拒絕：baseValues.hp 範圍無效 |  |
| `balance.affixes.baseValues.hp.min` | `equipment/affix-pools` | 1 | 1e12 | 拒絕：baseValues.hp 範圍無效 |  |
| `balance.affixes.baseValues.hp.min` | `equipment/affix-pools` | 1 | 字串 "x" | 拒絕：balance  balance.affixes.baseValues.hp.min：型別必須為 number |  |
| `balance.affixes.baseValues.hp.min` | `equipment/affix-pools` | 1 | null | 拒絕：balance  balance.affixes.baseValues.hp.min：此欄位不可為 null |  |
| `balance.affixes.baseValues.hp.max` | `equipment/affix-pools` | 3 | -1 | 拒絕：baseValues.hp 範圍無效 |  |
| `balance.affixes.baseValues.hp.max` | `equipment/affix-pools` | 3 | 字串 "x" | 拒絕：balance  balance.affixes.baseValues.hp.max：型別必須為 number |  |
| `balance.affixes.baseValues.hp.max` | `equipment/affix-pools` | 3 | null | 拒絕：balance  balance.affixes.baseValues.hp.max：此欄位不可為 null |  |
| `balance.affixes.baseValues.defense.min` | `equipment/affix-pools` | 0 | -1 | 拒絕：baseValues.defense 範圍無效 |  |
| `balance.affixes.baseValues.defense.min` | `equipment/affix-pools` | 0 | 1e12 | 拒絕：baseValues.defense 範圍無效 |  |
| `balance.affixes.baseValues.defense.min` | `equipment/affix-pools` | 0 | 字串 "x" | 拒絕：balance  balance.affixes.baseValues.defense.min：型別必須為 number |  |
| `balance.affixes.baseValues.defense.min` | `equipment/affix-pools` | 0 | null | 拒絕：balance  balance.affixes.baseValues.defense.min：此欄位不可為 null |  |
| `balance.affixes.baseValues.defense.max` | `equipment/affix-pools` | 1 | -1 | 拒絕：baseValues.defense 範圍無效 |  |
| `balance.affixes.baseValues.defense.max` | `equipment/affix-pools` | 1 | 字串 "x" | 拒絕：balance  balance.affixes.baseValues.defense.max：型別必須為 number |  |
| `balance.affixes.baseValues.defense.max` | `equipment/affix-pools` | 1 | null | 拒絕：balance  balance.affixes.baseValues.defense.max：此欄位不可為 null |  |
| `balance.affixes.baseValues.critPercent.min` | `equipment/affix-pools` | 2 | -1 | 拒絕：baseValues.critPercent 範圍無效 |  |
| `balance.affixes.baseValues.critPercent.min` | `equipment/affix-pools` | 2 | 字串 "x" | 拒絕：balance  balance.affixes.baseValues.critPercent.min：型別必須為 number |  |
| `balance.affixes.baseValues.critPercent.min` | `equipment/affix-pools` | 2 | null | 拒絕：balance  balance.affixes.baseValues.critPercent.min：此欄位不可為 null |  |
| `balance.affixes.baseValues.critPercent.max` | `equipment/affix-pools` | 4 | -1 | 拒絕：baseValues.critPercent 範圍無效 |  |
| `balance.affixes.baseValues.critPercent.max` | `equipment/affix-pools` | 4 | 字串 "x" | 拒絕：balance  balance.affixes.baseValues.critPercent.max：型別必須為 number |  |
| `balance.affixes.baseValues.critPercent.max` | `equipment/affix-pools` | 4 | null | 拒絕：balance  balance.affixes.baseValues.critPercent.max：此欄位不可為 null |  |
| `balance.affixes.baseValues.critPercent.cap` | `equipment/affix-pools` | 12 | -1 | 拒絕：baseValues.critPercent 範圍無效 |  |
| `balance.affixes.baseValues.critPercent.cap` | `equipment/affix-pools` | 12 | 字串 "x" | 拒絕：balance  balance.affixes.baseValues.critPercent.cap：型別必須為 number |  |
| `balance.affixes.baseValues.critPercent.cap` | `equipment/affix-pools` | 12 | null | 拒絕：balance  balance.affixes.baseValues.critPercent.cap：此欄位不可為 null |  |
| `balance.affixes.skillEffectPercent.normal` | `equipment/affix-pools` | 0 | 字串 "x" | 拒絕：balance  balance.affixes.skillEffectPercent.normal：型別必須為 number |  |
| `balance.affixes.skillEffectPercent.normal` | `equipment/affix-pools` | 0 | null | 拒絕：balance  balance.affixes.skillEffectPercent.normal：此欄位不可為 null |  |
| `balance.affixes.skillEffectPercent.fine` | `equipment/affix-pools` | 18 | 字串 "x" | 拒絕：balance  balance.affixes.skillEffectPercent.fine：型別必須為 number |  |
| `balance.affixes.skillEffectPercent.fine` | `equipment/affix-pools` | 18 | null | 拒絕：balance  balance.affixes.skillEffectPercent.fine：此欄位不可為 null |  |
| `balance.affixes.skillEffectPercent.rare` | `equipment/affix-pools` | 30 | 字串 "x" | 拒絕：balance  balance.affixes.skillEffectPercent.rare：型別必須為 number |  |
| `balance.affixes.skillEffectPercent.rare` | `equipment/affix-pools` | 30 | null | 拒絕：balance  balance.affixes.skillEffectPercent.rare：此欄位不可為 null |  |
| `balance.affixes.skillEffectPercent.legendary` | `equipment/affix-pools` | 45 | 字串 "x" | 拒絕：balance  balance.affixes.skillEffectPercent.legendary：型別必須為 number |  |
| `balance.affixes.skillEffectPercent.legendary` | `equipment/affix-pools` | 45 | null | 拒絕：balance  balance.affixes.skillEffectPercent.legendary：此欄位不可為 null |  |
| `balance.affixes.cooldownReduction.normal` | `equipment/affix-pools` | 0 | 字串 "x" | 拒絕：balance  balance.affixes.cooldownReduction.normal：型別必須為 number |  |
| `balance.affixes.cooldownReduction.normal` | `equipment/affix-pools` | 0 | null | 拒絕：balance  balance.affixes.cooldownReduction.normal：此欄位不可為 null |  |
| `balance.affixes.cooldownReduction.fine` | `equipment/affix-pools` | 1 | 字串 "x" | 拒絕：balance  balance.affixes.cooldownReduction.fine：型別必須為 number |  |
| `balance.affixes.cooldownReduction.fine` | `equipment/affix-pools` | 1 | null | 拒絕：balance  balance.affixes.cooldownReduction.fine：此欄位不可為 null |  |
| `balance.affixes.cooldownReduction.rare` | `equipment/affix-pools` | 1 | 字串 "x" | 拒絕：balance  balance.affixes.cooldownReduction.rare：型別必須為 number |  |
| `balance.affixes.cooldownReduction.rare` | `equipment/affix-pools` | 1 | null | 拒絕：balance  balance.affixes.cooldownReduction.rare：此欄位不可為 null |  |
| `balance.affixes.cooldownReduction.legendary` | `equipment/affix-pools` | 2 | 字串 "x" | 拒絕：balance  balance.affixes.cooldownReduction.legendary：型別必須為 number |  |
| `balance.affixes.cooldownReduction.legendary` | `equipment/affix-pools` | 2 | null | 拒絕：balance  balance.affixes.cooldownReduction.legendary：此欄位不可為 null |  |
| `balance.affixes.extendedValues.critDamage.normal` | `equipment/affix-pools` | 4 | 字串 "x" | 拒絕：balance  balance.affixes.extendedValues.critDamage.normal：型別必須為 number |  |
| `balance.affixes.extendedValues.critDamage.normal` | `equipment/affix-pools` | 4 | null | 拒絕：balance  balance.affixes.extendedValues.critDamage.normal：此欄位不可為 null |  |
| `balance.affixes.extendedValues.critDamage.fine` | `equipment/affix-pools` | 8 | 字串 "x" | 拒絕：balance  balance.affixes.extendedValues.critDamage.fine：型別必須為 number |  |
| `balance.affixes.extendedValues.critDamage.fine` | `equipment/affix-pools` | 8 | null | 拒絕：balance  balance.affixes.extendedValues.critDamage.fine：此欄位不可為 null |  |
| `balance.affixes.extendedValues.critDamage.rare` | `equipment/affix-pools` | 12 | 字串 "x" | 拒絕：balance  balance.affixes.extendedValues.critDamage.rare：型別必須為 number |  |
| `balance.affixes.extendedValues.critDamage.rare` | `equipment/affix-pools` | 12 | null | 拒絕：balance  balance.affixes.extendedValues.critDamage.rare：此欄位不可為 null |  |
| `balance.affixes.extendedValues.critDamage.legendary` | `equipment/affix-pools` | 16 | 字串 "x" | 拒絕：balance  balance.affixes.extendedValues.critDamage.legendary：型別必須為 number |  |
| `balance.affixes.extendedValues.critDamage.legendary` | `equipment/affix-pools` | 16 | null | 拒絕：balance  balance.affixes.extendedValues.critDamage.legendary：此欄位不可為 null |  |
| `balance.affixes.extendedValues.pierce.normal` | `equipment/affix-pools` | 1 | 字串 "x" | 拒絕：balance  balance.affixes.extendedValues.pierce.normal：型別必須為 number |  |
| `balance.affixes.extendedValues.pierce.normal` | `equipment/affix-pools` | 1 | null | 拒絕：balance  balance.affixes.extendedValues.pierce.normal：此欄位不可為 null |  |
| `balance.affixes.extendedValues.pierce.fine` | `equipment/affix-pools` | 2 | 字串 "x" | 拒絕：balance  balance.affixes.extendedValues.pierce.fine：型別必須為 number |  |
| `balance.affixes.extendedValues.pierce.fine` | `equipment/affix-pools` | 2 | null | 拒絕：balance  balance.affixes.extendedValues.pierce.fine：此欄位不可為 null |  |
| `balance.affixes.extendedValues.pierce.rare` | `equipment/affix-pools` | 4 | 字串 "x" | 拒絕：balance  balance.affixes.extendedValues.pierce.rare：型別必須為 number |  |
| `balance.affixes.extendedValues.pierce.rare` | `equipment/affix-pools` | 4 | null | 拒絕：balance  balance.affixes.extendedValues.pierce.rare：此欄位不可為 null |  |
| `balance.affixes.extendedValues.pierce.legendary` | `equipment/affix-pools` | 6 | 字串 "x" | 拒絕：balance  balance.affixes.extendedValues.pierce.legendary：型別必須為 number |  |
| `balance.affixes.extendedValues.pierce.legendary` | `equipment/affix-pools` | 6 | null | 拒絕：balance  balance.affixes.extendedValues.pierce.legendary：此欄位不可為 null |  |
| `balance.affixes.extendedValues.lifesteal.normal` | `equipment/affix-pools` | 1 | 字串 "x" | 拒絕：balance  balance.affixes.extendedValues.lifesteal.normal：型別必須為 number |  |
| `balance.affixes.extendedValues.lifesteal.normal` | `equipment/affix-pools` | 1 | null | 拒絕：balance  balance.affixes.extendedValues.lifesteal.normal：此欄位不可為 null |  |
| `balance.affixes.extendedValues.lifesteal.fine` | `equipment/affix-pools` | 2 | 字串 "x" | 拒絕：balance  balance.affixes.extendedValues.lifesteal.fine：型別必須為 number |  |
| `balance.affixes.extendedValues.lifesteal.fine` | `equipment/affix-pools` | 2 | null | 拒絕：balance  balance.affixes.extendedValues.lifesteal.fine：此欄位不可為 null |  |
| `balance.affixes.extendedValues.lifesteal.rare` | `equipment/affix-pools` | 3 | 字串 "x" | 拒絕：balance  balance.affixes.extendedValues.lifesteal.rare：型別必須為 number |  |
| `balance.affixes.extendedValues.lifesteal.rare` | `equipment/affix-pools` | 3 | null | 拒絕：balance  balance.affixes.extendedValues.lifesteal.rare：此欄位不可為 null |  |
| `balance.affixes.extendedValues.lifesteal.legendary` | `equipment/affix-pools` | 4 | 字串 "x" | 拒絕：balance  balance.affixes.extendedValues.lifesteal.legendary：型別必須為 number |  |
| `balance.affixes.extendedValues.lifesteal.legendary` | `equipment/affix-pools` | 4 | null | 拒絕：balance  balance.affixes.extendedValues.lifesteal.legendary：此欄位不可為 null |  |
| `balance.affixes.extendedValues.evasion.normal` | `equipment/affix-pools` | 2 | 字串 "x" | 拒絕：balance  balance.affixes.extendedValues.evasion.normal：型別必須為 number |  |
| `balance.affixes.extendedValues.evasion.normal` | `equipment/affix-pools` | 2 | null | 拒絕：balance  balance.affixes.extendedValues.evasion.normal：此欄位不可為 null |  |
| `balance.affixes.extendedValues.evasion.fine` | `equipment/affix-pools` | 4 | 字串 "x" | 拒絕：balance  balance.affixes.extendedValues.evasion.fine：型別必須為 number |  |
| `balance.affixes.extendedValues.evasion.fine` | `equipment/affix-pools` | 4 | null | 拒絕：balance  balance.affixes.extendedValues.evasion.fine：此欄位不可為 null |  |
| `balance.affixes.extendedValues.evasion.rare` | `equipment/affix-pools` | 6 | 字串 "x" | 拒絕：balance  balance.affixes.extendedValues.evasion.rare：型別必須為 number |  |
| `balance.affixes.extendedValues.evasion.rare` | `equipment/affix-pools` | 6 | null | 拒絕：balance  balance.affixes.extendedValues.evasion.rare：此欄位不可為 null |  |
| `balance.affixes.extendedValues.evasion.legendary` | `equipment/affix-pools` | 8 | 字串 "x" | 拒絕：balance  balance.affixes.extendedValues.evasion.legendary：型別必須為 number |  |
| `balance.affixes.extendedValues.evasion.legendary` | `equipment/affix-pools` | 8 | null | 拒絕：balance  balance.affixes.extendedValues.evasion.legendary：此欄位不可為 null |  |
| `balance.affixes.extendedValues.elementDamage.normal` | `equipment/affix-pools` | 5 | 字串 "x" | 拒絕：balance  balance.affixes.extendedValues.elementDamage.normal：型別必須為 number |  |
| `balance.affixes.extendedValues.elementDamage.normal` | `equipment/affix-pools` | 5 | null | 拒絕：balance  balance.affixes.extendedValues.elementDamage.normal：此欄位不可為 null |  |
| `balance.affixes.extendedValues.elementDamage.fine` | `equipment/affix-pools` | 10 | 字串 "x" | 拒絕：balance  balance.affixes.extendedValues.elementDamage.fine：型別必須為 number |  |
| `balance.affixes.extendedValues.elementDamage.fine` | `equipment/affix-pools` | 10 | null | 拒絕：balance  balance.affixes.extendedValues.elementDamage.fine：此欄位不可為 null |  |
| `balance.affixes.extendedValues.elementDamage.rare` | `equipment/affix-pools` | 15 | 字串 "x" | 拒絕：balance  balance.affixes.extendedValues.elementDamage.rare：型別必須為 number |  |
| `balance.affixes.extendedValues.elementDamage.rare` | `equipment/affix-pools` | 15 | null | 拒絕：balance  balance.affixes.extendedValues.elementDamage.rare：此欄位不可為 null |  |
| `balance.affixes.extendedValues.elementDamage.legendary` | `equipment/affix-pools` | 20 | 字串 "x" | 拒絕：balance  balance.affixes.extendedValues.elementDamage.legendary：型別必須為 number |  |
| `balance.affixes.extendedValues.elementDamage.legendary` | `equipment/affix-pools` | 20 | null | 拒絕：balance  balance.affixes.extendedValues.elementDamage.legendary：此欄位不可為 null |  |
| `balance.affixes.extendedValues.raceDamage.normal` | `equipment/affix-pools` | 5 | 字串 "x" | 拒絕：balance  balance.affixes.extendedValues.raceDamage.normal：型別必須為 number |  |
| `balance.affixes.extendedValues.raceDamage.normal` | `equipment/affix-pools` | 5 | null | 拒絕：balance  balance.affixes.extendedValues.raceDamage.normal：此欄位不可為 null |  |
| `balance.affixes.extendedValues.raceDamage.fine` | `equipment/affix-pools` | 10 | 字串 "x" | 拒絕：balance  balance.affixes.extendedValues.raceDamage.fine：型別必須為 number |  |
| `balance.affixes.extendedValues.raceDamage.fine` | `equipment/affix-pools` | 10 | null | 拒絕：balance  balance.affixes.extendedValues.raceDamage.fine：此欄位不可為 null |  |
| `balance.affixes.extendedValues.raceDamage.rare` | `equipment/affix-pools` | 15 | 字串 "x" | 拒絕：balance  balance.affixes.extendedValues.raceDamage.rare：型別必須為 number |  |
| `balance.affixes.extendedValues.raceDamage.rare` | `equipment/affix-pools` | 15 | null | 拒絕：balance  balance.affixes.extendedValues.raceDamage.rare：此欄位不可為 null |  |
| `balance.affixes.extendedValues.raceDamage.legendary` | `equipment/affix-pools` | 20 | 字串 "x" | 拒絕：balance  balance.affixes.extendedValues.raceDamage.legendary：型別必須為 number |  |
| `balance.affixes.extendedValues.raceDamage.legendary` | `equipment/affix-pools` | 20 | null | 拒絕：balance  balance.affixes.extendedValues.raceDamage.legendary：此欄位不可為 null |  |
| `balance.affixes.extendedValues.resist.normal` | `equipment/affix-pools` | 5 | 字串 "x" | 拒絕：balance  balance.affixes.extendedValues.resist.normal：型別必須為 number |  |
| `balance.affixes.extendedValues.resist.normal` | `equipment/affix-pools` | 5 | null | 拒絕：balance  balance.affixes.extendedValues.resist.normal：此欄位不可為 null |  |
| `balance.affixes.extendedValues.resist.fine` | `equipment/affix-pools` | 10 | 字串 "x" | 拒絕：balance  balance.affixes.extendedValues.resist.fine：型別必須為 number |  |
| `balance.affixes.extendedValues.resist.fine` | `equipment/affix-pools` | 10 | null | 拒絕：balance  balance.affixes.extendedValues.resist.fine：此欄位不可為 null |  |
| `balance.affixes.extendedValues.resist.rare` | `equipment/affix-pools` | 15 | 字串 "x" | 拒絕：balance  balance.affixes.extendedValues.resist.rare：型別必須為 number |  |
| `balance.affixes.extendedValues.resist.rare` | `equipment/affix-pools` | 15 | null | 拒絕：balance  balance.affixes.extendedValues.resist.rare：此欄位不可為 null |  |
| `balance.affixes.extendedValues.resist.legendary` | `equipment/affix-pools` | 20 | 字串 "x" | 拒絕：balance  balance.affixes.extendedValues.resist.legendary：型別必須為 number |  |
| `balance.affixes.extendedValues.resist.legendary` | `equipment/affix-pools` | 20 | null | 拒絕：balance  balance.affixes.extendedValues.resist.legendary：此欄位不可為 null |  |
| `balance.affixes.extendedValues.attackPercent.normal` | `equipment/affix-pools` | 0 | 字串 "x" | 拒絕：balance  balance.affixes.extendedValues.attackPercent.normal：型別必須為 number |  |
| `balance.affixes.extendedValues.attackPercent.normal` | `equipment/affix-pools` | 0 | null | 拒絕：balance  balance.affixes.extendedValues.attackPercent.normal：此欄位不可為 null |  |
| `balance.affixes.extendedValues.attackPercent.fine` | `equipment/affix-pools` | 0 | 字串 "x" | 拒絕：balance  balance.affixes.extendedValues.attackPercent.fine：型別必須為 number |  |
| `balance.affixes.extendedValues.attackPercent.fine` | `equipment/affix-pools` | 0 | null | 拒絕：balance  balance.affixes.extendedValues.attackPercent.fine：此欄位不可為 null |  |
| `balance.affixes.extendedValues.attackPercent.rare` | `equipment/affix-pools` | 2 | 字串 "x" | 拒絕：balance  balance.affixes.extendedValues.attackPercent.rare：型別必須為 number |  |
| `balance.affixes.extendedValues.attackPercent.rare` | `equipment/affix-pools` | 2 | null | 拒絕：balance  balance.affixes.extendedValues.attackPercent.rare：此欄位不可為 null |  |
| `balance.affixes.extendedValues.attackPercent.legendary` | `equipment/affix-pools` | 4 | 字串 "x" | 拒絕：balance  balance.affixes.extendedValues.attackPercent.legendary：型別必須為 number |  |
| `balance.affixes.extendedValues.attackPercent.legendary` | `equipment/affix-pools` | 4 | null | 拒絕：balance  balance.affixes.extendedValues.attackPercent.legendary：此欄位不可為 null |  |
| `balance.affixes.extendedValues.dropRateBonus.normal` | `equipment/affix-pools` | 0 | 字串 "x" | 拒絕：balance  balance.affixes.extendedValues.dropRateBonus.normal：型別必須為 number |  |
| `balance.affixes.extendedValues.dropRateBonus.normal` | `equipment/affix-pools` | 0 | null | 拒絕：balance  balance.affixes.extendedValues.dropRateBonus.normal：此欄位不可為 null |  |
| `balance.affixes.extendedValues.dropRateBonus.fine` | `equipment/affix-pools` | 5 | 字串 "x" | 拒絕：balance  balance.affixes.extendedValues.dropRateBonus.fine：型別必須為 number |  |
| `balance.affixes.extendedValues.dropRateBonus.fine` | `equipment/affix-pools` | 5 | null | 拒絕：balance  balance.affixes.extendedValues.dropRateBonus.fine：此欄位不可為 null |  |
| `balance.affixes.extendedValues.dropRateBonus.rare` | `equipment/affix-pools` | 10 | 字串 "x" | 拒絕：balance  balance.affixes.extendedValues.dropRateBonus.rare：型別必須為 number |  |
| `balance.affixes.extendedValues.dropRateBonus.rare` | `equipment/affix-pools` | 10 | null | 拒絕：balance  balance.affixes.extendedValues.dropRateBonus.rare：此欄位不可為 null |  |
| `balance.affixes.extendedValues.dropRateBonus.legendary` | `equipment/affix-pools` | 20 | 字串 "x" | 拒絕：balance  balance.affixes.extendedValues.dropRateBonus.legendary：型別必須為 number |  |
| `balance.affixes.extendedValues.dropRateBonus.legendary` | `equipment/affix-pools` | 20 | null | 拒絕：balance  balance.affixes.extendedValues.dropRateBonus.legendary：此欄位不可為 null |  |
| `balance.affixes.extendedValues.defenseIgnore.normal` | `equipment/affix-pools` | 0 | 字串 "x" | 拒絕：balance  balance.affixes.extendedValues.defenseIgnore.normal：型別必須為 number |  |
| `balance.affixes.extendedValues.defenseIgnore.normal` | `equipment/affix-pools` | 0 | null | 拒絕：balance  balance.affixes.extendedValues.defenseIgnore.normal：此欄位不可為 null |  |
| `balance.affixes.extendedValues.defenseIgnore.fine` | `equipment/affix-pools` | 4 | 字串 "x" | 拒絕：balance  balance.affixes.extendedValues.defenseIgnore.fine：型別必須為 number |  |
| `balance.affixes.extendedValues.defenseIgnore.fine` | `equipment/affix-pools` | 4 | null | 拒絕：balance  balance.affixes.extendedValues.defenseIgnore.fine：此欄位不可為 null |  |
| `balance.affixes.extendedValues.defenseIgnore.rare` | `equipment/affix-pools` | 8 | 字串 "x" | 拒絕：balance  balance.affixes.extendedValues.defenseIgnore.rare：型別必須為 number |  |
| `balance.affixes.extendedValues.defenseIgnore.rare` | `equipment/affix-pools` | 8 | null | 拒絕：balance  balance.affixes.extendedValues.defenseIgnore.rare：此欄位不可為 null |  |
| `balance.affixes.extendedValues.defenseIgnore.legendary` | `equipment/affix-pools` | 12 | 字串 "x" | 拒絕：balance  balance.affixes.extendedValues.defenseIgnore.legendary：型別必須為 number |  |
| `balance.affixes.extendedValues.defenseIgnore.legendary` | `equipment/affix-pools` | 12 | null | 拒絕：balance  balance.affixes.extendedValues.defenseIgnore.legendary：此欄位不可為 null |  |
| `balance.affixes.rerollCost.gold` | `equipment/affix-pools` | 120 | -1 | 拒絕：rerollCost 不可為負數 |  |
| `balance.affixes.rerollCost.gold` | `equipment/affix-pools` | 120 | 字串 "x" | 拒絕：balance  balance.affixes.rerollCost.gold：型別必須為 number |  |
| `balance.affixes.rerollCost.gold` | `equipment/affix-pools` | 120 | null | 拒絕：balance  balance.affixes.rerollCost.gold：此欄位不可為 null |  |
| `balance.affixes.rerollCost.dustPerRoll` | `equipment/affix-pools` | 20 | -1 | 拒絕：rerollCost 不可為負數 |  |
| `balance.affixes.rerollCost.dustPerRoll` | `equipment/affix-pools` | 20 | 字串 "x" | 拒絕：balance  balance.affixes.rerollCost.dustPerRoll：型別必須為 number |  |
| `balance.affixes.rerollCost.dustPerRoll` | `equipment/affix-pools` | 20 | null | 拒絕：balance  balance.affixes.rerollCost.dustPerRoll：此欄位不可為 null |  |
| `balance.affixes.poolBySlotRank.*.*.*.min` | `equipment/affix-pools` | 1 | 整數加 0.5 | 拒絕：詞條池數值必須至少為 1，且最大值不可小於最小值：0-0-0 |  |
| `balance.affixes.poolBySlotRank.*.*.*.skill` | `equipment/affix-pools` | -1 | null | 拒絕：balance  balance.affixes.poolBySlotRank.0.1.4.skill：此欄位不可為 null |  |
| `classes.*.initialStats.def` | `characters/classes` | 6 | null | 拒絕：職業  classes.0.initialStats.def：此欄位不可為 null |  |
| `classes.*.initialStats.crit` | `characters/classes` | 0.07 | null | 拒絕：職業  classes.0.initialStats.crit：此欄位不可為 null |  |
| `classes.*.initialStats.critDamage` | `characters/classes` | 1.5 | null | 拒絕：職業  classes.0.initialStats.critDamage：此欄位不可為 null |  |
| `balanceSettings.progression.characterLevel.classBonus.*.hp` | `characters/progression` | 6 | 字串 "x" | 拒絕：平衡設定  balanceSettings.progression.characterLevel.classBonus.0.hp：型別必須為 number |  |
| `balanceSettings.progression.characterLevel.classBonus.*.hp` | `characters/progression` | 6 | null | 拒絕：平衡設定  balanceSettings.progression.characterLevel.classBonus.0.hp：此欄位不可為 null |  |
| `balanceSettings.progression.characterLevel.classBonus.*.atk` | `characters/progression` | 1.2 | 字串 "x" | 拒絕：平衡設定  balanceSettings.progression.characterLevel.classBonus.0.atk：型別必須為 number |  |
| `balanceSettings.progression.characterLevel.classBonus.*.atk` | `characters/progression` | 1.2 | null | 拒絕：平衡設定  balanceSettings.progression.characterLevel.classBonus.0.atk：此欄位不可為 null |  |
| `balanceSettings.progression.characterLevel.classBonus.*.def` | `characters/progression` | 1.2 | 字串 "x" | 拒絕：平衡設定  balanceSettings.progression.characterLevel.classBonus.0.def：型別必須為 number |  |
| `balanceSettings.progression.characterLevel.classBonus.*.def` | `characters/progression` | 1.2 | null | 拒絕：平衡設定  balanceSettings.progression.characterLevel.classBonus.0.def：此欄位不可為 null |  |
| `balanceSettings.progression.characterLevel.classBonus.*.crit` | `characters/progression` | 0 | 字串 "x" | 拒絕：平衡設定  balanceSettings.progression.characterLevel.classBonus.0.crit：型別必須為 number |  |
| `balanceSettings.progression.characterLevel.classBonus.*.crit` | `characters/progression` | 0 | null | 拒絕：平衡設定  balanceSettings.progression.characterLevel.classBonus.0.crit：此欄位不可為 null |  |
| `balanceSettings.skills.gems.dustUpgrade.multiplier` | `combat/skill-settings` | 1.5 | 0 | 拒絕：寶石粉塵升級倍率必須大於 0 |  |
| `balanceSettings.skills.gems.dustUpgrade.multiplier` | `combat/skill-settings` | 1.5 | -1 | 拒絕：寶石粉塵升級倍率必須大於 0 |  |
| `balanceSettings.skills.gems.dustUpgrade.multiplier` | `combat/skill-settings` | 1.5 | 1e12 | 拒絕：寶石粉塵升級倍率必須大於 0 |  |
| `balanceSettings.skills.gems.dustUpgrade.baseDustByTargetTier.*` | `combat/skill-settings` | 0 | -1 | 拒絕：寶石粉塵升級成本基準必須是 3 個非負數 |  |
| `balanceSettings.skills.gems.dustUpgrade.baseDustByTargetTier.*` | `combat/skill-settings` | 0 | 1e12 | 拒絕：寶石粉塵升級成本基準必須是 3 個非負數 |  |
| `balanceSettings.skills.gems.dustSalvage.dustByTier.*` | `combat/skill-settings` | 10 | -1 | 拒絕：寶石分解粉塵必須是 3 個非負整數 |  |
| `balanceSettings.skills.gems.dustSalvage.dustByTier.*` | `combat/skill-settings` | 10 | 1e12 | 拒絕：寶石分解粉塵必須是 3 個非負整數 |  |
| `balanceSettings.skills.gems.dustSalvage.dustByTier.*` | `combat/skill-settings` | 10 | 整數加 0.5 | 拒絕：寶石分解粉塵必須是 3 個非負整數 |  |
| `balanceSettings.equipment.baseStats.weaponAttack` | `equipment/settings` | 3 | -1 | 拒絕：裝備基礎白值 weaponAttack 必須為非負有限數值 |  |
| `balanceSettings.equipment.baseStats.armorHp` | `equipment/settings` | 8 | -1 | 拒絕：裝備基礎白值 armorHp 必須為非負有限數值 |  |
| `balanceSettings.equipment.baseStats.armorDefense` | `equipment/settings` | 2 | -1 | 拒絕：裝備基礎白值 armorDefense 必須為非負有限數值 |  |
| `balanceSettings.equipment.baseStats.offhandAttack` | `equipment/settings` | 1 | -1 | 拒絕：裝備基礎白值 offhandAttack 必須為非負有限數值 |  |
| `balanceSettings.equipment.baseStats.offhandHp` | `equipment/settings` | 3 | -1 | 拒絕：裝備基礎白值 offhandHp 必須為非負有限數值 |  |
| `balanceSettings.equipment.baseStats.offhandDefense` | `equipment/settings` | 2 | -1 | 拒絕：裝備基礎白值 offhandDefense 必須為非負有限數值 |  |
| `balanceSettings.equipment.baseStats.accessoryAttack` | `equipment/settings` | 1 | -1 | 拒絕：裝備基礎白值 accessoryAttack 必須為非負有限數值 |  |
| `balanceSettings.equipment.baseStats.accessoryHp` | `equipment/settings` | 3 | -1 | 拒絕：裝備基礎白值 accessoryHp 必須為非負有限數值 |  |
| `balanceSettings.equipment.enhance.costLevelStep` | `equipment/settings` | 5 | 0 | 拒絕：強化材料倍增的裝等間隔必須是 1 以上的整數 |  |
| `balanceSettings.equipment.enhance.costLevelStep` | `equipment/settings` | 5 | -1 | 拒絕：強化材料倍增的裝等間隔必須是 1 以上的整數 |  |
| `balanceSettings.equipment.enhance.costLevelStep` | `equipment/settings` | 5 | 1e12 | 拒絕：強化材料倍增的裝等間隔必須是 1 以上的整數 |  |
| `balanceSettings.equipment.enhance.costLevelStep` | `equipment/settings` | 5 | 整數加 0.5 | 拒絕：強化材料倍增的裝等間隔必須是 1 以上的整數 |  |
| `balanceSettings.equipment.enhance.levels.*.cost.dust` | `equipment/settings` | 10 | -1 | 拒絕：強化表 +1：材料數量必須是非負整數 |  |
| `balanceSettings.equipment.enhance.levels.*.cost.dust` | `equipment/settings` | 10 | 整數加 0.5 | 拒絕：強化表 +1：材料數量必須是非負整數 |  |
| `balanceSettings.equipment.enhance.levels.*.cost.ore` | `equipment/settings` | 0 | -1 | 拒絕：強化表 +1：材料數量必須是非負整數 |  |
| `balanceSettings.equipment.enhance.levels.*.cost.ore` | `equipment/settings` | 0 | 整數加 0.5 | 拒絕：強化表 +1：材料數量必須是非負整數 |  |
| `balanceSettings.equipment.enhance.levels.*.cost.ether` | `equipment/settings` | 0 | -1 | 拒絕：強化表 +1：材料數量必須是非負整數 |  |
| `balanceSettings.equipment.enhance.levels.*.cost.ether` | `equipment/settings` | 0 | 整數加 0.5 | 拒絕：強化表 +1：材料數量必須是非負整數 |  |
| `balanceSettings.equipment.enhance.levels.*.stats.weapon.atk` | `equipment/settings` | 2 | 整數加 0.5 | 拒絕：強化表 +1：強化白值必須是 null，或含 weapon、armor、attackHp、defense 的非負整數 |  |
| `balanceSettings.equipment.enhance.levels.*.stats.armor.hp` | `equipment/settings` | 5 | 整數加 0.5 | 拒絕：強化表 +1：強化白值必須是 null，或含 weapon、armor、attackHp、defense 的非負整數 |  |
| `balanceSettings.equipment.enhance.levels.*.stats.armor.def` | `equipment/settings` | 1 | 整數加 0.5 | 拒絕：強化表 +1：強化白值必須是 null，或含 weapon、armor、attackHp、defense 的非負整數 |  |
| `balanceSettings.equipment.enhance.levels.*.stats.attackHp.atk` | `equipment/settings` | 1 | 整數加 0.5 | 拒絕：強化表 +1：強化白值必須是 null，或含 weapon、armor、attackHp、defense 的非負整數 |  |
| `balanceSettings.equipment.enhance.levels.*.stats.attackHp.hp` | `equipment/settings` | 3 | 整數加 0.5 | 拒絕：強化表 +1：強化白值必須是 null，或含 weapon、armor、attackHp、defense 的非負整數 |  |
| `balanceSettings.equipment.enhance.levels.*.stats.defense.def` | `equipment/settings` | 1 | 整數加 0.5 | 拒絕：強化表 +1：強化白值必須是 null，或含 weapon、armor、attackHp、defense 的非負整數 |  |
| `balanceSettings.equipment.enhance.levels.*.tokenBonus` | `equipment/settings` | 0.06 | -1 | 拒絕：強化表 +1：信物加成無效 |  |
| `balanceSettings.equipment.enhance.levels.*.tokenBonus` | `equipment/settings` | 0.06 | 1e12 | 拒絕：強化表 +1：信物加成無效 |  |
| `balanceSettings.equipment.difficultyAffix.hardFineThreshold` | `equipment/settings` | 0.7 | -1 | 拒絕：平衡設定機率需介於 0~1：equipment.difficultyAffix.hardFineThreshold |  |
| `balanceSettings.equipment.difficultyAffix.hardFineThreshold` | `equipment/settings` | 0.7 | 1e12 | 拒絕：平衡設定機率需介於 0~1：equipment.difficultyAffix.hardFineThreshold |  |
| `balanceSettings.equipment.difficultyAffix.hellFineThreshold` | `equipment/settings` | 0.35 | -1 | 拒絕：平衡設定機率需介於 0~1：equipment.difficultyAffix.hellFineThreshold |  |
| `balanceSettings.equipment.difficultyAffix.hellFineThreshold` | `equipment/settings` | 0.35 | 1e12 | 拒絕：平衡設定機率需介於 0~1：equipment.difficultyAffix.hellFineThreshold |  |
| `balanceSettings.equipment.difficultyAffix.hellRareThreshold` | `equipment/settings` | 0.85 | -1 | 拒絕：平衡設定機率需介於 0~1：equipment.difficultyAffix.hellRareThreshold |  |
| `balanceSettings.equipment.difficultyAffix.hellRareThreshold` | `equipment/settings` | 0.85 | 1e12 | 拒絕：平衡設定機率需介於 0~1：equipment.difficultyAffix.hellRareThreshold |  |
| `balanceSettings.equipment.maxLevel` | `equipment/settings` | 60 | 0 | 拒絕：裝備等級上限設定無效 |  |
| `balanceSettings.equipment.maxLevel` | `equipment/settings` | 60 | 1e12 | 拒絕：裝備等級上限設定無效 |  |
| `balanceSettings.equipment.maxLevel` | `equipment/settings` | 60 | 整數加 0.5 | 拒絕：裝備等級上限設定無效 |  |
| `balanceSettings.equipment.exclusiveEnhance.quantityByLevel.*` | `equipment/settings` | 1 | -1 | 拒絕：專屬素材消耗量必須是 0～9999 的整數陣列 |  |
| `balanceSettings.equipment.exclusiveEnhance.quantityByLevel.*` | `equipment/settings` | 1 | 1e12 | 拒絕：專屬素材消耗量必須是 0～9999 的整數陣列 |  |
| `balanceSettings.equipment.exclusiveEnhance.quantityByLevel.*` | `equipment/settings` | 1 | 整數加 0.5 | 拒絕：專屬素材消耗量必須是 0～9999 的整數陣列 |  |
| `balanceSettings.equipment.dropLevelGap.freeLevels` | `equipment/settings` | 5 | -1 | 拒絕：裝備掉落等級差設定無效 |  |
| `balanceSettings.equipment.dropLevelGap.penaltyPerLevel` | `equipment/settings` | 0.4 | -1 | 拒絕：裝備掉落等級差設定無效 |  |
| `balanceSettings.equipment.dropLevelGap.minimumMultiplier` | `equipment/settings` | 0.05 | -1 | 拒絕：裝備掉落等級差設定無效 |  |
| `balanceSettings.equipment.dropLevelGap.minimumMultiplier` | `equipment/settings` | 0.05 | 1e12 | 拒絕：裝備掉落等級差設定無效 |  |
| `balanceSettings.monsters.kindMultipliers.eliteDefense` | `world/monsters` | 1.43 | 0 | 拒絕：精英／BOSS 防禦倍率必須大於 0 |  |
| `balanceSettings.monsters.kindMultipliers.eliteDefense` | `world/monsters` | 1.43 | -1 | 拒絕：精英／BOSS 防禦倍率必須大於 0 |  |
| `balanceSettings.monsters.kindMultipliers.bossDefense` | `world/monsters` | 1.2 | 0 | 拒絕：精英／BOSS 防禦倍率必須大於 0 |  |
| `balanceSettings.monsters.kindMultipliers.bossDefense` | `world/monsters` | 1.2 | -1 | 拒絕：精英／BOSS 防禦倍率必須大於 0 |  |
| `balanceSettings.difficulty.modes.*.equipmentChance.*` | `world/difficulty` | 0.002 | -1 | 拒絕：難度掉落率需介於 0~1 |  |
| `balanceSettings.difficulty.modes.*.equipmentChance.*` | `world/difficulty` | 0.002 | 1e12 | 拒絕：難度掉落率需介於 0~1 |  |
| `balanceSettings.difficulty.modes.*.gemChance.*` | `world/difficulty` | 0.044 | -1 | 拒絕：難度掉落率需介於 0~1 |  |
| `balanceSettings.difficulty.modes.*.gemChance.*` | `world/difficulty` | 0.044 | 1e12 | 拒絕：難度掉落率需介於 0~1 |  |
| `balanceSettings.difficulty.materialChance.*` | `world/difficulty` | 0.025 | -1 | 拒絕：素材掉落率需介於 0~1 |  |
| `balanceSettings.difficulty.materialChance.*` | `world/difficulty` | 0.025 | 1e12 | 拒絕：素材掉落率需介於 0~1 |  |
| `balanceSettings.rewards.ether.eliteBase` | `systems/rewards` | 0.01 | -1 | 拒絕：平衡設定機率需介於 0~1：rewards.ether.eliteBase |  |
| `balanceSettings.rewards.ether.eliteBase` | `systems/rewards` | 0.01 | 1e12 | 拒絕：平衡設定機率需介於 0~1：rewards.ether.eliteBase |  |
| `balanceSettings.rewards.ether.elitePerTier` | `systems/rewards` | 0.004 | -1 | 拒絕：平衡設定機率需介於 0~1：rewards.ether.elitePerTier |  |
| `balanceSettings.rewards.ether.elitePerTier` | `systems/rewards` | 0.004 | 1e12 | 拒絕：平衡設定機率需介於 0~1：rewards.ether.elitePerTier |  |
| `balanceSettings.rewards.ether.eliteCap` | `systems/rewards` | 0.06 | -1 | 拒絕：平衡設定機率需介於 0~1：rewards.ether.eliteCap |  |
| `balanceSettings.rewards.ether.eliteCap` | `systems/rewards` | 0.06 | 1e12 | 拒絕：平衡設定機率需介於 0~1：rewards.ether.eliteCap |  |
| `balanceSettings.rewards.ether.bossRepeat` | `systems/rewards` | 0.01 | -1 | 拒絕：平衡設定機率需介於 0~1：rewards.ether.bossRepeat |  |
| `balanceSettings.rewards.ether.bossRepeat` | `systems/rewards` | 0.01 | 1e12 | 拒絕：平衡設定機率需介於 0~1：rewards.ether.bossRepeat |  |
| `balanceSettings.rewards.ether.firstBossMax` | `systems/rewards` | 2 | -1 | 拒絕：首次 BOSS 以太鍛鐵範圍無效 |  |
| `balanceSettings.inventory.capacities.equipment` | `meta/balance-settings` | 100 | 0 | 拒絕：背包分頁開放格數必須是 1～3000 的整數（不可超過格數上限）：equipment |  |
| `balanceSettings.inventory.capacities.equipment` | `meta/balance-settings` | 100 | -1 | 拒絕：背包分頁開放格數必須是 1～3000 的整數（不可超過格數上限）：equipment |  |
| `balanceSettings.inventory.capacities.equipment` | `meta/balance-settings` | 100 | 1e12 | 拒絕：背包分頁開放格數必須是 1～3000 的整數（不可超過格數上限）：equipment |  |
| `balanceSettings.inventory.capacities.equipment` | `meta/balance-settings` | 100 | 整數加 0.5 | 拒絕：背包分頁開放格數必須是 1～3000 的整數（不可超過格數上限）：equipment |  |
| `balanceSettings.inventory.capacities.token` | `meta/balance-settings` | 100 | 0 | 拒絕：背包分頁開放格數必須是 1～3000 的整數（不可超過格數上限）：token |  |
| `balanceSettings.inventory.capacities.token` | `meta/balance-settings` | 100 | -1 | 拒絕：背包分頁開放格數必須是 1～3000 的整數（不可超過格數上限）：token |  |
| `balanceSettings.inventory.capacities.token` | `meta/balance-settings` | 100 | 1e12 | 拒絕：背包分頁開放格數必須是 1～3000 的整數（不可超過格數上限）：token |  |
| `balanceSettings.inventory.capacities.token` | `meta/balance-settings` | 100 | 整數加 0.5 | 拒絕：背包分頁開放格數必須是 1～3000 的整數（不可超過格數上限）：token |  |
| `balanceSettings.inventory.capacities.gem` | `meta/balance-settings` | 100 | 0 | 拒絕：背包分頁開放格數必須是 1～3000 的整數（不可超過格數上限）：gem |  |
| `balanceSettings.inventory.capacities.gem` | `meta/balance-settings` | 100 | -1 | 拒絕：背包分頁開放格數必須是 1～3000 的整數（不可超過格數上限）：gem |  |
| `balanceSettings.inventory.capacities.gem` | `meta/balance-settings` | 100 | 1e12 | 拒絕：背包分頁開放格數必須是 1～3000 的整數（不可超過格數上限）：gem |  |
| `balanceSettings.inventory.capacities.gem` | `meta/balance-settings` | 100 | 整數加 0.5 | 拒絕：背包分頁開放格數必須是 1～3000 的整數（不可超過格數上限）：gem |  |
| `balanceSettings.inventory.capacities.material` | `meta/balance-settings` | 100 | 0 | 拒絕：背包分頁開放格數必須是 1～3000 的整數（不可超過格數上限）：material |  |
| `balanceSettings.inventory.capacities.material` | `meta/balance-settings` | 100 | -1 | 拒絕：背包分頁開放格數必須是 1～3000 的整數（不可超過格數上限）：material |  |
| `balanceSettings.inventory.capacities.material` | `meta/balance-settings` | 100 | 1e12 | 拒絕：背包分頁開放格數必須是 1～3000 的整數（不可超過格數上限）：material |  |
| `balanceSettings.inventory.capacities.material` | `meta/balance-settings` | 100 | 整數加 0.5 | 拒絕：背包分頁開放格數必須是 1～3000 的整數（不可超過格數上限）：material |  |
| `balanceSettings.inventory.capacities.consumable` | `meta/balance-settings` | 100 | 0 | 拒絕：背包分頁開放格數必須是 1～3000 的整數（不可超過格數上限）：consumable |  |
| `balanceSettings.inventory.capacities.consumable` | `meta/balance-settings` | 100 | -1 | 拒絕：背包分頁開放格數必須是 1～3000 的整數（不可超過格數上限）：consumable |  |
| `balanceSettings.inventory.capacities.consumable` | `meta/balance-settings` | 100 | 1e12 | 拒絕：背包分頁開放格數必須是 1～3000 的整數（不可超過格數上限）：consumable |  |
| `balanceSettings.inventory.capacities.consumable` | `meta/balance-settings` | 100 | 整數加 0.5 | 拒絕：背包分頁開放格數必須是 1～3000 的整數（不可超過格數上限）：consumable |  |
| `balanceSettings.inventory.capacities.special` | `meta/balance-settings` | 100 | 0 | 拒絕：背包分頁開放格數必須是 1～3000 的整數（不可超過格數上限）：special |  |
| `balanceSettings.inventory.capacities.special` | `meta/balance-settings` | 100 | -1 | 拒絕：背包分頁開放格數必須是 1～3000 的整數（不可超過格數上限）：special |  |
| `balanceSettings.inventory.capacities.special` | `meta/balance-settings` | 100 | 1e12 | 拒絕：背包分頁開放格數必須是 1～3000 的整數（不可超過格數上限）：special |  |
| `balanceSettings.inventory.capacities.special` | `meta/balance-settings` | 100 | 整數加 0.5 | 拒絕：背包分頁開放格數必須是 1～3000 的整數（不可超過格數上限）：special |  |
| `balanceSettings.inventory.stackLimits.gem` | `meta/balance-settings` | 99 | 0 | 拒絕：堆疊上限必須是 1～1000000000 的整數：gem |  |
| `balanceSettings.inventory.stackLimits.gem` | `meta/balance-settings` | 99 | -1 | 拒絕：堆疊上限必須是 1～1000000000 的整數：gem |  |
| `balanceSettings.inventory.stackLimits.gem` | `meta/balance-settings` | 99 | 1e12 | 拒絕：堆疊上限必須是 1～1000000000 的整數：gem |  |
| `balanceSettings.inventory.stackLimits.gem` | `meta/balance-settings` | 99 | 整數加 0.5 | 拒絕：堆疊上限必須是 1～1000000000 的整數：gem |  |
| `balanceSettings.inventory.stackLimits.monsterMaterial` | `meta/balance-settings` | 999 | 0 | 拒絕：堆疊上限必須是 1～1000000000 的整數：monsterMaterial |  |
| `balanceSettings.inventory.stackLimits.monsterMaterial` | `meta/balance-settings` | 999 | -1 | 拒絕：堆疊上限必須是 1～1000000000 的整數：monsterMaterial |  |
| `balanceSettings.inventory.stackLimits.monsterMaterial` | `meta/balance-settings` | 999 | 1e12 | 拒絕：堆疊上限必須是 1～1000000000 的整數：monsterMaterial |  |
| `balanceSettings.inventory.stackLimits.monsterMaterial` | `meta/balance-settings` | 999 | 整數加 0.5 | 拒絕：堆疊上限必須是 1～1000000000 的整數：monsterMaterial |  |
| `balanceSettings.inventory.stackLimits.enhancementMaterial` | `meta/balance-settings` | 999 | 0 | 拒絕：堆疊上限必須是 1～1000000000 的整數：enhancementMaterial |  |
| `balanceSettings.inventory.stackLimits.enhancementMaterial` | `meta/balance-settings` | 999 | -1 | 拒絕：堆疊上限必須是 1～1000000000 的整數：enhancementMaterial |  |
| `balanceSettings.inventory.stackLimits.enhancementMaterial` | `meta/balance-settings` | 999 | 1e12 | 拒絕：堆疊上限必須是 1～1000000000 的整數：enhancementMaterial |  |
| `balanceSettings.inventory.stackLimits.enhancementMaterial` | `meta/balance-settings` | 999 | 整數加 0.5 | 拒絕：堆疊上限必須是 1～1000000000 的整數：enhancementMaterial |  |
| `balanceSettings.inventory.stackLimits.material` | `meta/balance-settings` | 999 | 0 | 拒絕：堆疊上限必須是 1～1000000000 的整數：material |  |
| `balanceSettings.inventory.stackLimits.material` | `meta/balance-settings` | 999 | -1 | 拒絕：堆疊上限必須是 1～1000000000 的整數：material |  |
| `balanceSettings.inventory.stackLimits.material` | `meta/balance-settings` | 999 | 1e12 | 拒絕：堆疊上限必須是 1～1000000000 的整數：material |  |
| `balanceSettings.inventory.stackLimits.material` | `meta/balance-settings` | 999 | 整數加 0.5 | 拒絕：堆疊上限必須是 1～1000000000 的整數：material |  |
| `balanceSettings.inventory.stackLimits.rareMaterial` | `meta/balance-settings` | 999 | 0 | 拒絕：堆疊上限必須是 1～1000000000 的整數：rareMaterial |  |
| `balanceSettings.inventory.stackLimits.rareMaterial` | `meta/balance-settings` | 999 | -1 | 拒絕：堆疊上限必須是 1～1000000000 的整數：rareMaterial |  |
| `balanceSettings.inventory.stackLimits.rareMaterial` | `meta/balance-settings` | 999 | 1e12 | 拒絕：堆疊上限必須是 1～1000000000 的整數：rareMaterial |  |
| `balanceSettings.inventory.stackLimits.rareMaterial` | `meta/balance-settings` | 999 | 整數加 0.5 | 拒絕：堆疊上限必須是 1～1000000000 的整數：rareMaterial |  |
| `balanceSettings.inventory.stackLimits.consumable` | `meta/balance-settings` | 99 | 0 | 拒絕：堆疊上限必須是 1～1000000000 的整數：consumable |  |
| `balanceSettings.inventory.stackLimits.consumable` | `meta/balance-settings` | 99 | -1 | 拒絕：堆疊上限必須是 1～1000000000 的整數：consumable |  |
| `balanceSettings.inventory.stackLimits.consumable` | `meta/balance-settings` | 99 | 1e12 | 拒絕：堆疊上限必須是 1～1000000000 的整數：consumable |  |
| `balanceSettings.inventory.stackLimits.consumable` | `meta/balance-settings` | 99 | 整數加 0.5 | 拒絕：堆疊上限必須是 1～1000000000 的整數：consumable |  |
| `balanceSettings.inventory.stackLimits.special` | `meta/balance-settings` | 999 | 0 | 拒絕：堆疊上限必須是 1～1000000000 的整數：special |  |
| `balanceSettings.inventory.stackLimits.special` | `meta/balance-settings` | 999 | -1 | 拒絕：堆疊上限必須是 1～1000000000 的整數：special |  |
| `balanceSettings.inventory.stackLimits.special` | `meta/balance-settings` | 999 | 1e12 | 拒絕：堆疊上限必須是 1～1000000000 的整數：special |  |
| `balanceSettings.inventory.stackLimits.special` | `meta/balance-settings` | 999 | 整數加 0.5 | 拒絕：堆疊上限必須是 1～1000000000 的整數：special |  |
| `balanceSettings.inventory.stackLimits.questItem` | `meta/balance-settings` | 999 | 0 | 拒絕：堆疊上限必須是 1～1000000000 的整數：questItem |  |
| `balanceSettings.inventory.stackLimits.questItem` | `meta/balance-settings` | 999 | -1 | 拒絕：堆疊上限必須是 1～1000000000 的整數：questItem |  |
| `balanceSettings.inventory.stackLimits.questItem` | `meta/balance-settings` | 999 | 1e12 | 拒絕：堆疊上限必須是 1～1000000000 的整數：questItem |  |
| `balanceSettings.inventory.stackLimits.questItem` | `meta/balance-settings` | 999 | 整數加 0.5 | 拒絕：堆疊上限必須是 1～1000000000 的整數：questItem |  |
| `balanceSettings.drops.entries.*.pool.*.weight` | `world/drops` | 1 | 0 | 拒絕：掉落池項目無效或重複：gear_pool_map0_mob0_normal |  |
| `balanceSettings.drops.entries.*.pool.*.weight` | `world/drops` | 1 | 1e12 | 拒絕：掉落池項目無效或重複：gear_pool_map0_mob0_normal |  |
| `companions.*.actionTiming.baseIntervalSeconds` | `characters/companions` | 2 | 0 | 拒絕：夥伴行動間隔無效：10 |  |
| `companions.*.actionTiming.baseIntervalSeconds` | `characters/companions` | 2 | -1 | 拒絕：夥伴行動間隔無效：10 |  |
| `companions.*.actionTiming.baseIntervalSeconds` | `characters/companions` | 2 | 1e12 | 拒絕：夥伴行動間隔無效：10 |  |
| `companions.*.actionTiming.baseIntervalSeconds` | `characters/companions` | 2 | 字串 "x" | 拒絕：夥伴  companions.0.actionTiming.baseIntervalSeconds：型別必須為 number |  |
| `companions.*.actionTiming.baseIntervalSeconds` | `characters/companions` | 2 | null | 拒絕：夥伴  companions.0.actionTiming.baseIntervalSeconds：此欄位不可為 null |  |
| `companions.*.actionTiming.minIntervalSeconds` | `characters/companions` | 0.6666666666666666 | 0 | 拒絕：夥伴行動間隔無效：10 |  |
| `companions.*.actionTiming.minIntervalSeconds` | `characters/companions` | 0.6666666666666666 | -1 | 拒絕：夥伴行動間隔無效：10 |  |
| `companions.*.actionTiming.minIntervalSeconds` | `characters/companions` | 0.6666666666666666 | 1e12 | 拒絕：夥伴行動間隔無效：10 |  |
| `companions.*.actionTiming.minIntervalSeconds` | `characters/companions` | 0.6666666666666666 | 字串 "x" | 拒絕：夥伴  companions.0.actionTiming.minIntervalSeconds：型別必須為 number |  |
| `companions.*.actionTiming.minIntervalSeconds` | `characters/companions` | 0.6666666666666666 | null | 拒絕：夥伴  companions.0.actionTiming.minIntervalSeconds：此欄位不可為 null |  |
| `companionSettings.activeLimit` | `characters/companion-settings` | 6 | null | 拒絕：夥伴  companionSettings.activeLimit：此欄位不可為 null |  |
| `companionSettings.ratings.maxBaseGapPercent` | `characters/companion-settings` | 20 | null | 拒絕：夥伴  companionSettings.ratings.maxBaseGapPercent：此欄位不可為 null |  |
| `companionSettings.ratings.maxGrowthGapPercent` | `characters/companion-settings` | 13 | null | 拒絕：夥伴  companionSettings.ratings.maxGrowthGapPercent：此欄位不可為 null |  |
| `story.quests.*.stages.*.prologue.scene` | `systems/story` | 1 | 字串 "x" | 拒絕：委託／支線  story.quests.1.stages.0.prologue.scene：委託／支線：型別必須為 number |  |
| `story.quests.*.stages.*.prologue.scene` | `systems/story` | 1 | null | 拒絕：委託／支線  story.quests.1.stages.0.prologue.scene：委託／支線：此欄位不可為 null |  |
| `story.quests.*.prologue.scenes.*.id` | `systems/story` | 1 | 字串 "x" | 拒絕：委託／支線  story.quests.1.prologue.scenes.0.id：委託／支線：型別必須為 number |  |
| `skillSystem.definitions.*.sources.*.companionId` | `combat/skills` | 10 | 字串 "x" | 拒絕：skillSystem  skillSystem.definitions.7.sources.0.companionId：型別必須為 number |  |
| `skillSystem.definitions.*.sources.*.companionId` | `combat/skills` | 10 | null | 拒絕：skillSystem  skillSystem.definitions.7.sources.0.companionId：此欄位不可為 null |  |
| `skillSystem.definitions.*.level` | `combat/skills` | 1 | -1 | 拒絕：輔助技能回合／人物等級無效：0-0 |  |
| `skillSystem.definitions.*.level` | `combat/skills` | 1 | 整數加 0.5 | 拒絕：輔助技能回合／人物等級無效：0-0 |  |
| `skillSystem.definitions.*.level` | `combat/skills` | 1 | 字串 "x" | 拒絕：skillSystem  skillSystem.definitions.10.level：型別必須為 number |  |
| `skillSystem.definitions.*.level` | `combat/skills` | 1 | null | 拒絕：skillSystem  skillSystem.definitions.10.level：此欄位不可為 null |  |
| `skillSystem.definitions.*.hitCount` | `combat/skills` | 1 | 字串 "x" | 拒絕：skillSystem  skillSystem.definitions.56.hitCount：型別必須為 number |  |
| `skillSystem.definitions.*.hitCount` | `combat/skills` | 1 | null | 拒絕：skillSystem  skillSystem.definitions.56.hitCount：此欄位不可為 null |  |
| `skillSystem.definitions.*.procChancePerLevel` | `combat/skills` | 0 | null | 拒絕：skillSystem  skillSystem.definitions.68.procChancePerLevel：此欄位不可為 null |  |
| `skillSystem.definitions.*.statusMaxTargets` | `combat/skills` | 3 | 字串 "x" | 拒絕：skillSystem  skillSystem.definitions.70.statusMaxTargets：型別必須為 number |  |
| `skillSystem.definitions.*.statusMaxTargets` | `combat/skills` | 3 | null | 拒絕：skillSystem  skillSystem.definitions.70.statusMaxTargets：此欄位不可為 null |  |
| `skillSystem.definitions.*.summonCount` | `combat/skills` | 2 | 字串 "x" | 拒絕：skillSystem  skillSystem.definitions.78.summonCount：型別必須為 number |  |
| `skillSystem.definitions.*.summonCount` | `combat/skills` | 2 | null | 拒絕：skillSystem  skillSystem.definitions.78.summonCount：此欄位不可為 null |  |
| `skillSystem.clearingSkillsVersion` | `combat/skill-system` | 1 | 字串 "x" | 拒絕：skillSystem  skillSystem.clearingSkillsVersion：型別必須為 number |  |
| `skillSystem.clearingSkillsVersion` | `combat/skill-system` | 1 | null | 拒絕：skillSystem  skillSystem.clearingSkillsVersion：此欄位不可為 null |  |

## 工作台較嚴格（72）

| 欄位 | 模組 | 原值 | 編輯 | 工作台 |
|---|---|---|---|---|
| `items.*.duration` | `items/items` | 50 | 整數加 0.5 | 拒絕：道具 imbue_fire 的價格必須非負，持續回合必須是非負整數。 |
| `items.*.durationMinutes` | `items/items` | 5 | 0 | 拒絕：現實時間分鐘必須為有效正數 |
| `items.*.durationMinutes` | `items/items` | 5 | 1e12 | 拒絕：現實時間分鐘必須為有效正數 |
| `items.*.effectPercent` | `items/items` | 25 | -1 | 拒絕：屬性藥水效果百分比或時間單位無效：ward_fire |
| `items.*.effectPercent` | `items/items` | 25 | 1e12 | 拒絕：屬性藥水效果百分比或時間單位無效：ward_fire |
| `items.*.bonusPercent` | `items/items` | 100 | 0 | 拒絕：限時增益百分比必須為正整數：exp_100_30m |
| `items.*.bonusPercent` | `items/items` | 100 | -1 | 拒絕：限時增益百分比必須為正整數：exp_100_30m |
| `items.*.bonusPercent` | `items/items` | 100 | 整數加 0.5 | 拒絕：限時增益百分比必須為正整數：exp_100_30m |
| `items.*.cooldown` | `items/items` | 2 | 1e12 | 拒絕：治療藥水 heal_small 的冷卻必須是 0~99 的整數自身回合。 |
| `items.*.cooldown` | `items/items` | 2 | 整數加 0.5 | 改為 3 |
| `balanceSettings.progression.characterLevel.monsterKillXp` | `characters/progression` | 1 | -1 | 拒絕：人物等級設定 progression.characterLevel.monsterKillXp 無效。 |
| `balanceSettings.progression.characterLevel.eliteKillXp` | `characters/progression` | 3 | -1 | 拒絕：人物等級設定 progression.characterLevel.eliteKillXp 無效。 |
| `balanceSettings.progression.characterLevel.bossKillXp` | `characters/progression` | 10 | -1 | 拒絕：人物等級設定 progression.characterLevel.bossKillXp 無效。 |
| `balanceSettings.monsters.catalog.*.combatStats.crit` | `world/monsters` | 0 | -1 | 改為 0（還原） |
| `balanceSettings.monsters.catalog.*.combatStats.critDamage` | `world/monsters` | 1.5 | 0 | 改為 1 |
| `balanceSettings.monsters.catalog.*.combatStats.critDamage` | `world/monsters` | 1.5 | -1 | 改為 1 |
| `balanceSettings.monsters.catalog.*.combatStats.pierce` | `world/monsters` | 0 | -1 | 改為 0（還原） |
| `balanceSettings.monsters.catalog.*.combatStats.defenseIgnore` | `world/monsters` | 0 | -1 | 改為 0（還原） |
| `balanceSettings.monsters.catalog.*.combatStats.defenseIgnore` | `world/monsters` | 0 | 1e12 | 改為 1 |
| `balanceSettings.monsters.catalog.*.combatStats.lifesteal` | `world/monsters` | 0 | -1 | 改為 0（還原） |
| `balanceSettings.monsters.catalog.*.combatStats.evasion` | `world/monsters` | 0 | -1 | 改為 0（還原） |
| `balanceSettings.monsters.catalog.*.combatStats.evasion` | `world/monsters` | 0 | 1e12 | 改為 1 |
| `balanceSettings.monsters.catalog.*.spawnWeight` | `world/monsters` | 1 | 0 | 改為 1（還原） |
| `balanceSettings.monsters.catalog.*.spawnWeight` | `world/monsters` | 1 | -1 | 改為 1（還原） |
| `balanceSettings.monsters.catalog.*.hpMultiplier` | `world/monsters` | 1 | 0 | 改為 1（還原） |
| `balanceSettings.monsters.catalog.*.hpMultiplier` | `world/monsters` | 1 | -1 | 改為 1（還原） |
| `balanceSettings.monsters.catalog.*.attackMultiplier` | `world/monsters` | 1 | 0 | 改為 1（還原） |
| `balanceSettings.monsters.catalog.*.attackMultiplier` | `world/monsters` | 1 | -1 | 改為 1（還原） |
| `balanceSettings.monsters.catalog.*.defenseMultiplier` | `world/monsters` | 1 | 0 | 改為 1（還原） |
| `balanceSettings.monsters.catalog.*.defenseMultiplier` | `world/monsters` | 1 | -1 | 改為 1（還原） |
| `balanceSettings.monsters.catalog.*.stageCount` | `world/monsters` | 1 | 0 | 改為 1（還原） |
| `balanceSettings.monsters.catalog.*.stageCount` | `world/monsters` | 1 | -1 | 改為 1（還原） |
| `balanceSettings.monsters.catalog.*.stageCount` | `world/monsters` | 1 | 1e12 | 拒絕：怪物 map0_mob0 的終局關卡數量／型態／隊列順序無效。 |
| `balanceSettings.monsters.catalog.*.stageCount` | `world/monsters` | 1 | 整數加 0.5 | 改為 1（還原） |
| `balanceSettings.monsters.catalog.*.stageOrder` | `world/monsters` | 10 | -1 | 改為 10（還原） |
| `balanceSettings.monsters.catalog.*.stageOrder` | `world/monsters` | 10 | 1e12 | 拒絕：怪物 map0_mob0 的終局關卡數量／型態／隊列順序無效。 |
| `balanceSettings.monsters.catalog.*.stageOrder` | `world/monsters` | 10 | 整數加 0.5 | 改為 10（還原） |
| `balanceSettings.monsters.catalog.*.bossStageCount` | `world/monsters` | 0 | -1 | 改為 0（還原） |
| `balanceSettings.monsters.catalog.*.bossStageCount` | `world/monsters` | 0 | 整數加 0.5 | 改為 0（還原） |
| `balanceSettings.monsters.catalog.*.bossStageOrder` | `world/monsters` | 10 | -1 | 改為 10（還原） |
| `balanceSettings.monsters.catalog.*.bossStageOrder` | `world/monsters` | 10 | 1e12 | 改為 999 |
| `balanceSettings.monsters.catalog.*.bossStageOrder` | `world/monsters` | 10 | 整數加 0.5 | 改為 10（還原） |
| `balanceSettings.maps.levelRanges.*.min` | `world/maps` | 1 | 0 | 改為 1（還原） |
| `balanceSettings.maps.levelRanges.*.min` | `world/maps` | 1 | -1 | 改為 1（還原） |
| `balanceSettings.maps.levelRanges.*.min` | `world/maps` | 1 | 整數加 0.5 | 改為 1（還原） |
| `balanceSettings.maps.levelRanges.*.max` | `world/maps` | 5 | 0 | 改為 5（還原） |
| `balanceSettings.maps.levelRanges.*.max` | `world/maps` | 5 | -1 | 改為 5（還原） |
| `balanceSettings.maps.levelRanges.*.max` | `world/maps` | 5 | 整數加 0.5 | 改為 5（還原） |
| `balanceSettings.maps.catalog.*.min` | `world/maps` | 1 | 整數加 0.5 | 改為 2 |
| `balanceSettings.maps.catalog.*.max` | `world/maps` | 5 | 整數加 0.5 | 改為 6 |
| `balanceSettings.maps.catalog.*.family` | `world/maps` | 0 | 整數加 0.5 | 改為 0（還原） |
| `balanceSettings.maps.catalog.*.recommendedGearLevel` | `world/maps` | 5 | 0 | 改為 5（還原） |
| `balanceSettings.maps.catalog.*.recommendedGearLevel` | `world/maps` | 5 | -1 | 改為 5（還原） |
| `balanceSettings.maps.catalog.*.recommendedGearLevel` | `world/maps` | 5 | 整數加 0.5 | 改為 5（還原） |
| `equipmentPowerSystem.bossAffixes.*.effects.*.value` | `equipment/power-system` | 10 | 1e12 | 改為 500 |
| `statusDefinitions.*.timing.durationSeconds` | `combat/statuses` | 594 | null | 拒絕：狀態 pain-spread 的永久標記與 timing.durationSeconds 不一致；請於狀態秒數設定修正 |
| `statusDefinitions.*.modifiers.*.value` | `combat/statuses` | 0.3 | -1 | 拒絕：狀態 1：傷害擴散比例不可為負數 |
| `skillSystem.definitions.*.baseCritDamage` | `combat/skills` | 1.5 | 0 | 拒絕：技能 0-0 基礎暴擊傷害必須至少 1。 |
| `skillSystem.definitions.*.baseCritDamage` | `combat/skills` | 1.5 | -1 | 拒絕：技能 0-0 基礎暴擊傷害必須至少 1。 |
| `skillSystem.definitions.*.defensePenetration` | `combat/skills` | 0 | -1 | 拒絕：技能 0-0 固定防禦穿透必須為非負數。 |
| `skillSystem.definitions.*.duration` | `combat/skills` | 3 | 整數加 0.5 | 改為 4 |
| `skillSystem.definitions.*.bossDuration` | `combat/skills` | 1 | -1 | 改為 0 |
| `skillSystem.definitions.*.bossDuration` | `combat/skills` | 1 | 整數加 0.5 | 改為 2 |
| `skillSystem.definitions.*.slowPct` | `combat/skills` | 0.3 | -1 | 改為 0 |
| `skillSystem.definitions.*.slowPct` | `combat/skills` | 0.3 | 1e12 | 改為 1 |
| `skillSystem.definitions.*.basicAttackBonus` | `combat/skills` | 0.2 | -1 | 改為 0 |
| `skillSystem.definitions.*.basicAttackBonus` | `combat/skills` | 0.2 | 1e12 | 改為 1 |
| `skillSystem.definitions.*.damageReduction` | `combat/skills` | 0.2 | -1 | 改為 0 |
| `skillSystem.definitions.*.damageReduction` | `combat/skills` | 0.2 | 1e12 | 改為 1 |
| `skillSystem.definitions.*.trapHp` | `combat/skills` | 1 | 0 | 改為 1（還原） |
| `skillSystem.definitions.*.trapHp` | `combat/skills` | 1 | -1 | 改為 1（還原） |
| `skillSystem.definitions.*.trapHp` | `combat/skills` | 1 | 整數加 0.5 | 改為 2 |

## 各模組被整條鏈路接受的 0、負數與極大值

探測無法判斷設計意圖；下表供檢視哪些模組的數值沒有範圍限制。

| 模組 | 0 | -1 | 1e12 |
|---|--:|--:|--:|
| `equipment/affix-pools` | 71 | 57 | 72 |
| `characters/classes` | 3 | 0 | 5 |
| `equipment/forms` | 0 | 1 | 1 |
| `items/items` | 6 | 0 | 4 |
| `characters/progression` | 14 | 7 | 14 |
| `combat/skill-settings` | 8 | 6 | 6 |
| `equipment/settings` | 41 | 15 | 34 |
| `world/monsters` | 25 | 40 | 57 |
| `world/difficulty` | 11 | 5 | 6 |
| `systems/rewards` | 27 | 16 | 17 |
| `combat/rules` | 53 | 32 | 33 |
| `systems/quests` | 46 | 38 | 44 |
| `systems/economy` | 4 | 0 | 4 |
| `meta/balance-settings` | 1 | 1 | 1 |
| `world/maps` | 2 | 1 | 6 |
| `world/drops` | 1 | 0 | 0 |
| `equipment/power-system` | 1 | 1 | 0 |
| `interface/presentation` | 0 | 4 | 0 |
| `combat/statuses` | 4 | 0 | 1 |
| `items/starter-packs` | 1 | 0 | 0 |
| `characters/companions` | 8 | 0 | 25 |
| `characters/companion-settings` | 45 | 0 | 35 |
| `systems/shop` | 5 | 0 | 0 |
| `systems/story` | 3 | 2 | 2 |
| `combat/skills` | 23 | 5 | 11 |
| `combat/skill-system` | 8 | 1 | 1 |
| `systems/wishing-lake` | 8 | 0 | 0 |
| `systems/tutorials` | 4 | 0 | 0 |

