# Codex brief 5: missing affix families + in-game terminology audit

## A. Add the affix families that are not in AffixRegistry (`_sources/affixes-special.json`)
Add them to `scripts/gen-wiki.mjs` (generated pages, same style as the affix list pages) and to the 詞綴學 sidebar group:
1. `affixology/wing-effects` 添翼效果列表: one table per equipment type (近戰武器, 遠程武器, 法杖, 盾牌, 頭盔, 胸甲, 護腿, 靴子, 飾品; map MELEE_WEAPON etc.), columns 效果, 說明 (in-game desc). Put `wingRules` (in Chinese) above. Link it from the existing 奇異與添翼 page.
2. `affixology/overflow` (extend the existing page): table 詞綴, 來源 (爆擊率/法術爆擊率超過 100% 的部分), 轉換成 (stat zh name via pack-zh_tw `attribute.name.*`), 每 1% 換算 (effectivePerPoint; 最終乘算 values are fractions -> show as %), 疊加方式. Keep the rules: only one overflow counts, sneak + right-click to pick, spell-crit rates x0.1.
3. Shield page: add 地王 (earthKing) as a special shield affix section with its rules.
4. `affixology/unique` (extend): unique affixes (uniqueAffixes) and unique weapon tooltips (sky_sword, white_dragon_scythe, black_gold_greatsword, noname) as readable lists; drop Minecraft formatting codes.
5. `affixology/inscriptions` and `affixology/gems` (extend): full lists from `inscriptions` / `gems` entries (name + effect), grouped sensibly; skip pure UI/button strings.

## B. Terminology audit (user rule: words on the site = words players see in game)
Codex invented some names from code class names. Known wrong ones (fix everywhere):
- 神聖試煉 -> 境界突破 (quest.svrquests.divine.title). Rename the page `wiki/world/trial` title to 境界突破 and fix all mentions/links.
- 領主突破任務 / 統治者突破任務 -> 升階任務：領主 / 升階任務：統治者.
Then check EVERY hand-written page (`wiki/world/*`, `wiki/dungeons.md`, `wiki/growth.md`, `wiki/start.md`, `wiki/faq.md`, affixology mechanics pages, home/server/download) for other system / item / UI / mode / quest names: each must exist as a value in `_sources/pack-zh_tw.json` or `_sources/ingame-literals.json`. Search by meaning (keys contain the code word, e.g. divine, ascension, exploration, territory, holy_war, arena). Replace invented names with the in-game string. Plain descriptive words are fine.

## Done
`npm run build` passes (prebuild regenerates). Append 「第五輪」 to CODEX-REPORT.md (under 12 lines): pages added, and a list `舊名 -> 遊戲內名稱` of every term you renamed.
