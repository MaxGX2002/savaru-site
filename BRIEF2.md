# Codex brief 2: match the launcher website's look + official logo

The user wants this site to look like the Savaru IV launcher website. Reference (read only): `_sources/launcher-site.css` and `_sources/launcher-site.html`. Brand files are already in `public/brand/`: logo.png (official logo, black ink + crimson IV, needs a light page), icon.png, cinzel.woff2, reel.jpg (night game footage still).

Do, with the fewest edits (low effort, no new packages, network off):
1. ONE theme only, light, same tokens as the launcher site: paper #f1ece2, paper-2 #e4dccd, ink #1b1715, ink-2 #4f4640, ink-3 #877c72, line rgba(27,23,21,.14), crimson #8f2422, crimson-hi #b3322d, ember #e8743b, night #110f15. Map them onto Starlight's --sl-color-* variables for BOTH Starlight theme states so the dark toggle cannot make it dark; hide the theme picker (Starlight `components.ThemeSelect` override with an empty component, or CSS).
2. Fonts like the launcher site: body "Microsoft JhengHei UI","Microsoft JhengHei","PingFang TC","Noto Sans TC",sans-serif; headings "Noto Serif TC","Cinzel",Georgia,serif (Google Fonts link for Noto Serif TC 700 is fine); @font-face Cinzel from /savaru-site/brand/cinzel.woff2. Replace the current Noto Sans TC font link in site.config/astro config.
3. Header: logo image (brand/logo.png, height ~32px) instead of the text title (Starlight `logo: { src: './public/brand/logo.png' or import path, replacesTitle: true }`; if Starlight needs it in src/assets, copy it there). Favicon = brand/icon.png.
4. Home hero: like the launcher site hero: centered logo.png (max 460px) on the paper page, tagline under it, primary button crimson with paper text (square-ish, radius 2px), secondary buttons outlined in ink. Remove the night castle illustration (src/Landscape.astro) and its use. Under the hero, a full-width band with reel.jpg (cover, aspect 1600/670, max-height 60vh).
5. h2 style like the launcher: Noto Serif TC 700 and the small ornament under it (the h2::after SVG in launcher-site.css) only on the home page sections. Links crimson. Cards: paper-2 background, 1px line border, radius 2px.
6. Keep everything else working (live feed, server status, wiki, edit links). Keep text Traditional Chinese.

Done when `npm run build` passes. Append a short section 「第二輪：視覺」 to CODEX-REPORT.md (under 10 lines).
