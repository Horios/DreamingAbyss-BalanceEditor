# 平衡編輯器工作規則

- 正式的編輯器是單檔版 `dreaming-abyss-live-editor.html`，原始碼在 `live-editor/`。舊版編輯器與線上發布服務已刪除，不要再加回來。
- 遊戲 repo 放在相鄰目錄 `../DreamingAbyss`。
- 遊戲改版後重建單檔版：`node live-editor/build-html.cjs ../DreamingAbyss dreaming-abyss-live-editor.html`。
- 差異、變更清單、路徑、引用、改名、複製的邏輯在 `live-editor/editor-model.cjs`（不碰畫面，Node 直接測試）；畫面與遊戲介面在 `live-editor/live-editor.js`。
- 職業技能表、輔助技能表、被動表由技能定義（`skillSystem.definitions`）產生，編輯器不單獨修改。
- 驗證：`npm test`（靜態掃描、單元測試、瀏覽器測試）。只改邏輯時可先跑 `npm run test:unit`；瀏覽器測試可用 `node live-editor/test/run-tests.cjs --only 群組名稱` 只跑一組。

# 新寫法規則（id 引用）

與遊戲 repo 相同：技能、地圖、怪物、夥伴一律以字串 id 引用，不以陣列位置取資料。編輯器取技能用 `skillById`，不讀 `adapter.job`、`adapter.index`；不判斷 `deleted`；不再有最終關卡欄位（`finalBoss`、`final`），地圖引用欄位為 `mapId`。
