# 平衡編輯器工作規則

- 正式的編輯器是單檔版 `dreaming-abyss-live-editor.html`，原始碼在 `live-editor/`。舊版編輯器與線上發布服務已刪除，不要再加回來。
- 遊戲 repo 放在相鄰目錄 `../DreamingAbyss`。
- 遊戲改版後重建單檔版：`node live-editor/build-html.cjs ../DreamingAbyss dreaming-abyss-live-editor.html`。
- 驗證：`npm test`。
- 測試只寫底層測試（純函式、資料轉換、JSON 往返），不新增瀏覽器操作或跨倉庫的高階測試。規範見 `../DreamingAbyss/docs/TESTING_POLICY.md`。
