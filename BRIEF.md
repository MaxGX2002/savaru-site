# Codex brief: Savaru IV official website

Read PLAN.md first (Traditional Chinese). Build the site it describes in THIS folder. Keep it small: low effort, fewest files, no extra npm packages (astro, @astrojs/starlight, sharp are installed; network is off).

## Hard rules
- All visible text in Traditional Chinese (zh-TW). Starlight locale: root, lang "zh-TW".
- `site`: "https://maxgx2002.github.io", `base`: "/savaru-site".
- Put every external value in ONE file `src/site.config.ts`: feedUrl = "https://raw.githubusercontent.com/MaxGX2002/SavaruLauncher/main/feed/launcher.json", curseforgeUrl = "https://www.curseforge.com/projects/1502016", discordUrl = "https://discord.gg/frQnpEaeuv" (hide the link when empty), giscus = { repo: "MaxGX2002/savaru-site", repoId: "", category: "General", categoryId: "" } (forum page shows 「論壇即將開放」 while repoId is empty).
- Starlight editLink baseUrl "https://github.com/MaxGX2002/savaru-site/edit/main/" so players can edit wiki pages.
- Feed data (news, server address, launcher download, pack version) is fetched IN THE BROWSER from feedUrl at runtime with a small inline script; show a short fallback text if the fetch fails. News: use `news[i].i18n["zh-Hant"]` when present else `markdown`; render with a tiny built-in markdown-to-HTML (headings, lists, paragraphs, bold) and escape HTML first.
- Server status: fetch `https://api.mcsrvstat.us/3/<server.address>` in the browser; show online/offline + players online/max. Never print player names.
- Do NOT read or copy anything outside this folder. `_sources/` is reference material only: never import it into the build, never copy it to `public/`.
- No invented game mechanics. Wiki text may only state facts found in `_sources/` (lang files: affixology, dungeonology, worldology, growthology; class-skill-books.json = class skill lists; launcher.json news = changelogs). If unsure, write 「本頁內容待補充，歡迎點下方「編輯此頁」協助完善。」
- Never write player names, IPs, tokens, or emails.

## Pages
- `/` custom landing page (Starlight splash template is fine): title Savaru IV, one-line tagline, buttons 下載啟動器 / 加入伺服器 / 維基, live server status card, latest 3 news.
- `/news/` all news.
- `/server/` address (copy button), Minecraft 1.21.1 Fabric, pack version from feed, how to join (use the launcher, it auto-joins), rules placeholder list (「規則待公布」).
- `/download/` launcher download button (feed `launcher.download.url`, show version and size in MB), CurseForge pack link, recommended memory (`recommendedMemoryMb`).
- `/forum/` giscus embed (script from giscus.app with values from site.config, lang zh-TW, mapping "specific", term "forum").
- Wiki under `src/content/docs/wiki/`: 新手入門, 職業與技能 (one table per class from class-skill-books.json: skill zh name + tier + active/passive), 詞綴與強化 (include 強化成功券 from the v3.3.4 news), 地城與聖戰, 世界與世界王, 成長與天賦, 常見問題. Short pages; a table beats prose.
- Sidebar: 首頁資訊 (公告, 伺服器, 下載, 論壇) and 維基.

## Look
Dark theme first (Starlight custom CSS, one file `src/styles/theme.css`): deep blue-slate ground, warm gold accent (#d4a84a range), font "Noto Sans TC" from Google Fonts. No emoji icons. Keep light theme readable too.

## Deploy file
Add `.github/workflows/deploy.yml` using withastro/action + actions/deploy-pages (do not run it).

## Done when
`npm run build` succeeds with no errors. Write `CODEX-REPORT.md` (Traditional Chinese, under 30 lines): files created, anything left as 待補充, anything you could not do.
