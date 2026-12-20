# Savaru IV 官方網站規劃

## 決定事項（使用者 12-20 選定）
- 網址：GitHub Pages 免費網址（之後可換自己的網域）
- 論壇：GitHub Discussions，用 giscus 嵌入網站
- 維基：玩家也能編輯。每頁有「編輯此頁」，用 GitHub 帳號在網頁上修改，送出後由管理者審核合併才上線（不另架 wiki 伺服器）

## 技術
- Astro + Starlight（靜態網站；維基側欄、全文搜尋、繁體中文介面都內建）
- 公開 repo：MaxGX2002/savaru-site（GitHub Pages、Discussions、玩家編輯都需要公開 repo）
- 部署：GitHub Actions 推送後自動建置上線
- 不需要任何伺服器、資料庫、費用

## 頁面
| 頁面 | 內容 | 資料來源 |
|---|---|---|
| 首頁 | 主視覺、伺服器即時狀態（線上人數）、下載啟動器按鈕、最新 3 則公告 | 啟動器 feed（即時讀取）+ mcsrvstat.us |
| 更新公告 | 全部版本更新說明，繁中優先 | 啟動器 feed 的 news（即時讀取，發版後不用改網站） |
| 伺服器資訊 | 伺服器位址、遊戲版本、整合包版本、加入方式、規則 | feed + 站內設定檔 |
| 下載 | 啟動器下載（Windows）、CurseForge 整合包連結、建議記憶體 | feed |
| 維基 | 新手入門、職業與技能、詞綴與強化、地城與聖戰、世界與世界王、成長與天賦、常見問題 | 各模組繁中語系檔、職業技能表 |
| 論壇 | giscus 嵌入的討論區（分類：公告討論、問題回報、建議、閒聊） | GitHub Discussions |

## 流程
1. Codex（gpt-6.3-astra，low）依 BRIEF.md 建好網站，本機 `npm run build` 通過
2. Claude 本機預覽檢查（排版、手機版、公告與伺服器狀態有讀到）
3. 使用者確認後：建立公開 repo、開 Pages 與 Discussions、填 giscus 設定、上線
4. 之後每次發版：不用動網站（公告與下載連結自動跟著 feed）

## 之後再加（現在不做）
- 自己的網域、Discord 連結（拿到邀請連結再填）、維基內容補完、英文版
