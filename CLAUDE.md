# 平衡編輯器工作規則

## 以單檔版為準
- 正式的編輯器是單檔版 `dreaming-abyss-live-editor.html`。原始碼在 `live-editor/`，用 `node live-editor/build-html.cjs ../DreamingAbyss dreaming-abyss-live-editor.html` 重建。
- 不要再修改舊版編輯器：`balance-editor.html`、`balance-editor-v2.html` 以及只供舊版使用的 `scripts/v2-*.js`。
- 遊戲改版後只更新單檔版。舊版和遊戲對不上不需要修。
- 驗證以 `npm test`（live-editor 測試）和 `node scripts/check-game-sync.cjs` 為準。
- `tests/` 裡載入舊版（`tests/headless-editor.cjs` 的 loadRuntime）的測試屬於舊版，不作為合併條件。

## 同步遊戲
- 遊戲 repo 放在相鄰目錄 `../DreamingAbyss`。
- `node scripts/sync-game.cjs` 同步並記錄遊戲 commit。
