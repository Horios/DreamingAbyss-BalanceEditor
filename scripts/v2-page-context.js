/* Game pages point to existing editors and their shared balance paths. No data is copied. */
(()=>{'use strict';
const row=(label,sections)=>({label,sections:sections.map(([id,label,paths])=>({id,label,paths:paths.split(' ')}))});
const C={
 creation:row('建立角色', [['classes','職業與初始能力','classes'],['skillSystem','初始技能與解鎖','skillSystem.classRules skillSystem.definitions'],['starterPacks','新手物資','starterPacks'],['story','新手任務','story']]),
 battle:row('荒野探索', [['world','目前地圖與怪物','balanceSettings.maps balanceSettings.monsters'],['combatMigration','行動、冷卻與 MP','balanceSettings.combat.seconds'],['skillSystem','戰鬥技能','skillSystem'],['statuses','持續效果','statusDefinitions'],['damageFormula','傷害公式','balanceSettings.combat.damageFormula balance.combat'],['balanceSettings:drops','掉落','balanceSettings.drops companionTokens.drop'],['balanceSettings:rewards','經驗與金幣','balanceSettings.rewards'],['balanceSettings:difficulty','難度','balanceSettings.difficulty'],['teamSettings','隊伍規則','teamSettings']]),
 statistics:row('戰鬥統計', [['balanceSettings:rewards','戰鬥獎勵','balanceSettings.rewards'],['balanceSettings:drops','掉落','balanceSettings.drops'],['combatMigration','戰鬥時間與恢復','balanceSettings.combat.seconds'],['world','地圖與怪物','balanceSettings.maps balanceSettings.monsters']]),
 bestiary:row('怪物圖鑑', [['world','地圖與怪物','balanceSettings.maps balanceSettings.monsters'],['balanceSettings:drops','掉落','balanceSettings.drops']]),
 roster:row('隊伍編成', [['teamSettings','隊伍與招募規則','teamSettings'],['classes','職業資料','classes'],['skillSystem','技能、解鎖與槽位','skillSystem'],['companions','夥伴','companions'],['companionUnlocks','夥伴解鎖','companions'],['balanceSettings:progression','成長與轉職','balanceSettings.progression']]),
 partnerRoster:row('夥伴名冊', [['companions','夥伴資料','companions'],['companionBalance','能力與成長','companionSettings companions'],['companionUnlocks','取得與解鎖','companions'],['skillSystem','夥伴技能','skillSystem'],['companionTokens','夥伴信物','companionTokens']]),
 character:row('角色能力', [['classes','目前角色職業','classes'],['balanceSettings:progression','等級、成長與轉職','balanceSettings.progression'],['damageFormula','能力與傷害公式','balanceSettings.combat.damageFormula balance.combat'],['skillSystem','被動與技能能力','skillSystem'],['balanceSettings:equipment','裝備能力規則','balanceSettings.equipment'],['companionBalance','夥伴能力','companionSettings companions']]),
 skills:row('技能', [['skillSystem','技能、解鎖、槽位與寶石','skillSystem'],['combatMigration','冷卻、消耗與觸發','skillSystem.definitions balanceSettings.combat.seconds'],['statuses','技能使用的狀態','statusDefinitions'],['balanceSettings:skills','技能成長與精通','balanceSettings.skills'],['equipment','附帶技能裝備','equipmentForms'],['companions','夥伴專屬技能','companions']]),
 equipment:row('背包', [['inventoryIcons','目前物品與取得／用途','items equipmentForms companionTokens inventoryIcons'],['equipment','裝備定義','equipmentForms'],['companionTokens','信物定義','companionTokens'],['balanceSettings:equipment','分解規則','balanceSettings.equipment'],['materialPrices','素材與售價','balanceSettings.economy'],['skillSystem','寶石與裝備技能','skillSystem'],['balanceSettings:drops','掉落來源','balanceSettings.drops']]),
 worn:row('裝備與信物', [['equipment','裝備基礎資料','equipmentForms'],['companionTokens','信物與能力','companionTokens'],['skillSystem','裝備技能與孔位','skillSystem.equipment skillSystem.gems skillSystem.definitions'],['equipmentPower','T 級與前後綴','equipmentPowerSystem'],['affixPools','詞綴池','balance.affixes']]),
 forge:row('裝備工坊', [['balanceSettings:equipment','強化、精煉與分解','balanceSettings.equipment'],['equipment','裝備基礎能力','equipmentForms'],['equipmentPower','洗鍊、T 級與詞綴','equipmentPowerSystem'],['skillSystem','孔位與寶石','skillSystem'],['materialPrices','消耗素材價值','balanceSettings.economy']]),
 crafting:row('製作', [['crafting','以太鍛鐵配方','crafting'],['equipmentPower','BOSS 裝備與效果','equipmentPowerSystem'],['world','BOSS 與區域','balanceSettings.maps balanceSettings.monsters'],['balanceSettings:equipment','製作規則與成本','balanceSettings.equipment'],['inventoryIcons','材料與取得來源','inventoryIcons balanceSettings.drops'],['balanceSettings:difficulty','難度','balanceSettings.difficulty']]),
 shop:row('商店', [['shopSettings','商品、價格、數量與刷新','shopSettings'],['inventoryIcons','商品定義與來源','items equipmentForms companionTokens inventoryIcons'],['potions','藥水能力與限制','items'],['materialPrices','素材售價與供應','balanceSettings.economy'],['story','VIP 解鎖條件','story']]),
 'story-main':row('主線任務', [['story','主線、階段、條件與獎勵','story'],['world','任務地圖與怪物','balanceSettings.maps balanceSettings.monsters'],['inventoryIcons','任務道具與獎勵','items inventoryIcons'],['skillSystem','任務解鎖技能','skillSystem']]),
 'story-side':row('支線任務', [['story','劇情支線與獎勵','story'],['sideQuests','支線規則','balanceSettings.quests'],['world','任務目標','balanceSettings.maps balanceSettings.monsters'],['inventoryIcons','材料與獎勵物品','items inventoryIcons']]),
 'story-npc':row('NPC 任務', [['story','NPC、對話、條件與獎勵','story'],['inventoryIcons','交付與獎勵物品','items inventoryIcons'],['shopSettings','解鎖商品','shopSettings']]),
 quests:row('委託', [['dailyQuests','每日委託與獎勵','balanceSettings.quests'],['sideQuests','重複與支線委託','balanceSettings.quests'],['world','地區與目標怪物','balanceSettings.maps balanceSettings.monsters'],['inventoryIcons','交付素材與獎勵','items inventoryIcons']]),
 guide:row('冒險指南', [['uiText','指南與介面文字','uiText'],['navigation','遊戲導覽','navigation'],['balanceSettings:progression','進度門檻','balanceSettings.progression']]),
 wishingLake:row('許願湖', [['wishingLake','投入、回贈與解鎖','wishingLake'],['inventoryIcons','投入物與獎勵','items inventoryIcons'],['companions','仙子夥伴','companions']])
};
// Game v0.278: shop, crafting and the wishing lake are 城鎮 subviews.
C.town={label:'城鎮',sections:[...new Map(['shop','crafting','wishingLake'].flatMap(id=>C[id].sections).map(s=>[s.id+'|'+s.label,s])).values()]};
globalThis.DreamingAbyssPageContexts=Object.freeze(C);
})();

