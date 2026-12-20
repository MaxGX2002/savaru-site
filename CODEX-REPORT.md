# Savaru IV 官網建置報告

## 已完成
- `npm run build` 通過。共 13 頁，含 404 頁，已產生搜尋索引與網站地圖。
- `astro.config.mjs`、`src/site.config.ts`、`src/content.config.ts`、`src/content/i18n/zh-TW.json` 設定路徑、外部服務、側欄與繁中介面。
- `src/Portal.astro`、`src/Landscape.astro`、`src/styles/theme.css` 提供即時資訊、首頁插畫與深淺配色。
- `src/content/docs/` 新增首頁、公告、伺服器、下載、論壇與七篇維基。
- `src/content/docs/wiki/classes.md` 共 25 張表，逐筆比對 204 筆技能的名稱、階級與類型，全部相符。職業標題依技能書識別碼翻譯，待確認遊戲內譯名。
- `node check.mjs` 通過。以模擬回應檢查公告、跳脫處理、線上與離線狀態、伺服器資訊、下載及錯誤提示。
- 已建立 `.github/workflows/deploy.yml`，未執行部署。未新增套件，建置不讀取 `_sources/`。

## 待補充與未驗證
- 伺服器規則待公布。論壇待填入 giscus 的 repoId 和 categoryId，Discord 連結目前隱藏。
- 參考資料中有 9 則公告缺繁中版本，依簡報顯示原始 Markdown，可能出現英文。
- 離線環境未驗證外部服務、實際下載及自動加入遊戲。桌機與手機排版待瀏覽器預覽。
- 尚未建立公開儲存庫、啟用 Pages 或 Discussions。

## 第二輪：視覺

套用啟動器的紙色、字體、官方標誌與網站圖示，移除主題選單及城堡插圖，首頁改用遊戲實景橫幅。
離線建置 13 頁成功，node check.mjs 通過。外部服務以模擬資料測試。

## 第三輪：翻譯校正

更名 15 項（12 個職業標題、催化槽、天賦點數、技能點數），另將獵魔大師、劍術、法印合併至獵魔巫師。
依遊戲順序列出 26 個職業。符印法師與戰鬥法師裝備分類相同，均列兩本相關技能書。
黑武士、德魯伊、雷電法師缺少對應技能書，標示「技能資料待補充」。
已核對技能名稱、階級與類型。npm run build 建置 13 頁成功，node check.mjs 通過。
