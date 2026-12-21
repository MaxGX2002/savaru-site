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

## 第四輪：詳細維基

全站 61 頁，其中維基 55 頁。職業 27 頁（26 職業、206 個技能）、詞綴學 19 頁（203 條詞綴）、世界學 5 頁，另有入門、地城、成長與常見問題。
建置前自動產生職業及詞綴學 Markdown。npm run build、node check.mjs 通過，維基內部頁面連結均可解析，dist 未含 _sources。
職業分組依主要戰鬥方式整理。部分裝備只提供標籤，無完整物品清單。未提供的動態技能數值以「依法術強度計算」標示。
47 條詞綴未附說明。舊註解與現行資料不同時，採最新規則及 min/max 欄位。
未提供怪物最終屬性計算與經驗倍率疊加順序，分列通用設定與主世界預設值。未進入遊戲實測。

## 第五輪

新增「添翼效果列表」（9 類裝備、28 種效果），擴充溢流（17 條）、盾牌（地王）、獨一無二裝備、銘刻（24 種）與寶石頁。
神聖試煉 -> 境界突破、領主突破任務 -> 升階任務：領主、統治者突破任務 -> 升階任務：統治者
連續通關地城 -> 連勝魔王級以上地城、擊殺首領 -> 擊殺世界王、活樹 -> 砍伐活樹、首領地城通關 -> 累計通關魔王級以上地城、累積傷害 -> 累計造成傷害
精英 -> 菁英（任務為擊殺一般菁英怪）、超級精英 -> 擊殺超級菁英怪、神聖區 -> 神域、安全區 -> 安全區域
自由職業者／無職業 -> 散人、非本職裝備 -> 非本職業裝備、精熟值 -> 精熟度
優良 -> 罕見、超越 -> 超乎想像、唯一 -> 獨一無二、超越強化石 -> 超越的強化石、天空劍 -> 羅亞歐金斯的天空劍
墮落品質 -> 污染品質、褪色寶石 -> 褪色的寶石。最大生命值缺少屬性翻譯鍵，採用遊戲內寶石提示。
npm run build 建置 62 頁成功，node check.mjs 通過。依語系檔與遊戲文字核對，未進入遊戲實測。

## 2026-12-21　維基與展示影片
- 五把獨一無二武器整合主動、被動與四式，移除誤列的銘刻。冷卻依 spell_assignments 與 spell 設定，白龍與食魂數值依執行程式。
- 語系鍵為 spell.savaru_affixes.bg_{triple_slash,charge_slash,skyward_strike,spinning_slash}.{name,description}、spell.savaru_affixes.sky_sword_{feather,vortex,flight,destiny}.{name,description}。
- 共用招式對照 spell.rpg_series.{cleave,flurry,swipe,smash,whirlwind,ground_slam}.name、spell.oathswornpaladins.skyward_strike.name。noname_vaulting_slam 的譯名未確認。
- 六類詞綴改用響應式卡片，補足 47 個缺說明欄位，移除書頁提示、重複列表與模組需求，修正範圍誤顯示刪除線。
- 26 個職業共 206 個技能改為展開查看數值，補正式版召喚、範圍與持續時間。45 個技能仍有部分數值未確認。
- 放大標誌、加入可減少動態效果的互動，下載連結直達啟動器官網。採用啟動器插畫與 12 月無介面實機截圖。
- 新增 2 分 58 秒實機展示，網站副本遮蔽開頭聊天並移除音軌，抽幀檢視，未逐幀審核。
- 本機建置 63 頁、網站檢查、三種視窗寬度與影片播放驗證。未進遊戲實測、未部署。

## 2026-12-21　首頁文案
- 依指定文字更新首頁四行引言，保留原文與分行。未變更遊戲數值。

## 2026-12-21　正式版 v3.3.4 詞綴校正
- 發布清單、正式客戶端、伺服器的 savaru-affixes-3.16.18.jar 雜湊相符。比對註冊值、語系、詞綴池與伺服器設定。
- 六類共 254 個列表項目，涵蓋 200 種一般詞綴，排除 3 個已停用項目。核對各稀有度上限與權重，補充潛力倍率。
- 五把武器改採 ModItems、weapon_attributes 與 UniqueItemHelper 固定詞綴。白龍骨爪鐮刀補千靈毒，移除舊凋零及吞噬。
- 語系鍵為 affix.savaru_affixes.{weapon_mrpg_bleeding_chance,vulnerability,vulnerability_armor,vulnerability_damage,greedlife,crit_chance,crit_damage}、tooltip.savaru_affixes.white_dragon_scythe.passive_l4。
- 依 autoIdentifyUnidentifiedEquipment 與 enableIdentificationTicketMobDrops 修訂自動鑑定、強化、灌注、獻祭與入門說明。
- 35 張物品圖示依正式版模型貼圖，動態材質顯示第一格。物品名稱取自 item.savaru_affixes.*。
- 63 頁建置與 check.mjs 通過。390 與 1440 像素瀏覽器檢查圖示。未進遊戲實測傷害與面板，未部署。

## 2026-12-21　基礎寶石、技能與工具圖示
- 按正式版 GemRegistry、GemEffects.describe 與 GemRarity 列出六種基礎寶石、九部位共 54 格效果與 12 種品質倍率。
- 語系鍵為 item.savaru_affixes.{hex_radiance,welt_wrath,ragnarok,earth_breath,bol_crystal,azka_remnant}、tooltip.savaru_affixes.gem.{label.*,rarity.*}。
- 職業技能 206 張與武器四式 20 張取自正式版 textures/spell。另十個內建主動與被動沒有專屬圖示，標示「無」。
- 新增工具與工作方塊索引。五種工作方塊及鐵砧依正式版模型與原材質投影為 SVG，銘刻之証使用烈焰桿圖示。
- 方塊鍵為 block.savaru_affixes.{construction_cube,structure_analyzer,infusion_station,sacrifice_altar,transcendent_remodeling_table}。
- 63 頁建置與 check.mjs 通過，390、1440 像素瀏覽器檢查通過。阿茲卡遺骸與諸神黃昏寶石的近戰提示及程式差異已註明，未實測傷害，未部署。

## 2026-12-21　搜尋引擎收錄準備
- 更新首頁搜尋標題、介紹、主要導覽與分享圖，保留四行引言。62 個內容頁各有獨立摘要。
- 新增網站地圖、標準網址與摘要檢查，排除 404 頁。建置與檢查通過。
- 依授權加入 IndexNow 公開驗證檔。實際收錄狀態以各搜尋引擎為準，尚未驗證 Google Search Console。

## 2026-12-21　Google Search Console
- 放入使用者提供的 Google 驗證檔，保留原始檔名與內容。建置和網站檢查通過。
- 保留此檔以維持驗證。Google 帳號端的擁有權驗證與網站地圖提交仍待完成。

## 12-21 正式版技能與多語網站
- 依正式服資料包及成長學 0.5.19 核對 26 職業、206 個技能的天賦成長、直接傷害與治療係數、武器加成和冷卻。
- 修正穿刺、鐘乳石陣、地震術、大地魔像等特殊公式，補上召喚物與多段武器倍率，沿用既有遊戲名稱。
- 修正每 3 級 2 點天賦、300 級累積點數和技能點數道具額外獎勵。
- 新增英文測試版及簡中靜態頁、語言切換、網站地圖和三語站內搜尋。英文部分使用離線機翻，未逐句校對，動態公告缺少英文時沿用來源文字。
- npm run build、node check.mjs、git diff --check 通過。未實機測傷，未逐項驗證所有系統，未推送。

## 12-21 英文版校對與正式版 v3.3.5 名稱
- 校對 62 個英文靜態頁，修正職業、技能、詞綴、裝備、寶石、攻略、導覽與頁面摘要。修正含斜線的裝備 ID 查找。
- 職業依 savaru_growthology.json 的 classes[].name，技能與詞綴依 spell.<namespace>.<path>.name、affix.savaru_affixes.<id>。
- 道具依 item、block、gem.savaru_affixes.<id>，另核對 gem_suffix_name、supreme_enhancement_stone.custom 及 tooltip.savaru_affixes.gem.rarity.*。
- 26 職業、206 職業技能、200 個現行一般詞綴、69 件職業裝備及 42 個圖示通過比對。獨一無二武器 20 招中 12 招無專屬 en_us 名稱，顯示翻譯鍵與英文動作說明。
- npm run build、node check.mjs 及英文內部連結檢查通過。未逐一在遊戲中實測，外部公告與留言不在靜態校對範圍。
