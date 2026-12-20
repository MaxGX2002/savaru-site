# Codex brief 4: detailed wiki from the real modpack data

The user says the wiki is too thin. Rewrite it in DETAIL from the extracted data below. Everything the site says about game numbers must come from these files; never guess. Game terms must use the in-game Traditional Chinese (`_sources/pack-zh_tw.json`). Low effort: write pages with a small build-time generator instead of hand-typing hundreds of rows.

## Data (read only, `_sources/`)
- `classes-full.json`: 26 classes (in-game order). Each: `zh`/`en` name, `gear` (what weapons/armor count as class gear), `bonus` (class attribute bonuses: attribute zh name, amount, operation: add_value = flat, add_multiplied_base = +x% of base, add_multiplied_total = final multiply), `convert` (stat conversions), `nodes` (class talent-tree skills: tier, maxRank, cost, `powerPerRank`, and `spell` = the EFFECTIVE spell JSON on the live server: zh name, zh description with {placeholders}, school, cost.cooldown.duration seconds, mana/exhaust, range, deliver, impacts with `damage.spell_power_coefficient` / `heal.spell_power_coefficient`, status effects with duration/amplifier, summons, arrow_perks). `general` = Growthology rules (level cap, points, off-class multipliers, spellGrantBasePower/Bonus, affix rarity level gates).
- `class-formula-notes.md`: code-side formula bonuses that override/extend the JSON (must appear on those classes' pages).
- `affixes-full.json`: all 203 affixes: zh name, desc, category (weapon/armor/accessory/staff/ranged/shield), min..max = mythic band, weight, percent; `rules` = affix count and value multiplier per rarity, category scale, bow caps, removed list.
- `affix-guidebook/`: the in-game Affixology guidebook (Patchouli JSON, zh_tw) = the mechanics text (rarity, identification, enhancement, infusion, inscriptions, gems, construction, sacrifice, unique, staff, ranged, armor, builds, commands).
- `affix-latest-changes.md`: newer than the guidebook; wins on conflicts.
- `worldology-config/*.properties` (live server values) + `worldology-src/*.java` (formulas: region tiers/levels, player level & EXP, mob scaling per level, elites, world bosses, divine trial, exploration mode) + `worldology-zh_tw.json`.
- `dungeonology-config/` + `dungeonology-zh_tw.json`, `growthology-zh_tw.json`.

## Pages (Traditional Chinese, tables over prose, every number from data)
1. 職業：`wiki/classes/index` overview table of all 26 (name, melee/ranged/magic group, key bonuses) + ONE PAGE PER CLASS `wiki/classes/<id>`:
   - 職業描述：2-4 sentences written from the data only (role, weapon, skill themes from the zh skill descriptions, bonuses). No invented lore.
   - 職業加成 table (attribute zh, value with % or flat, how it stacks) + 屬性轉換 if any + 職業裝備.
   - 技能 table per tier: 技能名, 類型 (主動/被動), 階級, 最高等級, 每級威力 (+powerPerRank×100%), 冷卻 (s), 消耗, 法術學派 (zh via pack-zh_tw `attribute.name.spell_power.<school>` or similar), 係數 (each damage/heal impact: 法術強度 ×coef), 效果 (status effect zh name + seconds), 說明 = zh description with {placeholders} replaced by readable values when the JSON has them (else keep a short 「依法術強度計算」).
   - class-formula-notes.md items for that class.
   - Generate these pages with a node script `scripts/gen-wiki.mjs` (run it before build: add `"prebuild": "node scripts/gen-wiki.mjs"`) that writes Markdown into `src/content/docs/wiki/`. The script may read `_sources/` (it runs locally; output is committed). Keep `_sources/` out of the deployed site.
2. 詞綴學：`wiki/affixology/` pages: 機制總覽 (rarity table with affix count + value multiplier, how a value is rolled, category scale, bow caps), 鑑定, 強化與構造解析台 (incl. 強化成功券, failure rates), 灌注, 轉移, 奇異與添翼, 銘刻, 寶石, 溢流, 唯一裝備, 法杖/遠程/盔甲/飾品 notes, 指令 — from the guidebook + latest changes. Plus 詞綴列表 pages per category (weapon, ranged, staff, armor, accessory, shield): table 詞綴, 說明, 神話範圍 (min-max with %), 各稀有度範圍 (×multiplier), 權重, 備註 (mythic-only, vulnerability group scale).
3. 世界學：等級與經驗 (player level, EXP sources and amounts, bonus chances), 區域與難度 (region tiers / how area level is decided), 怪物成長 (HP/attack/armor per level multipliers, elites, caps), 世界王 (spawn, muster, rewards incl. 強化成功券 0.005%), 神聖試煉 / 探索模式 if present. Show formulas in plain Chinese with the live numbers.
4. Keep 地城與聖戰 / 成長與天賦 pages but expand from dungeonology/growthology data where facts are clear (level cap, talent points, off-class multipliers, affix level gates).
5. Update the sidebar: 維基 → 新手入門, 職業 (collapsed group, 26 pages), 詞綴學 (group), 世界學 (group), 地城與聖戰, 成長與天賦, 常見問題.

## Rules
- No player names, no IPs. Don't touch site.config.ts values. Keep the launcher-site look.
- `npm run build` must pass. Append 「第四輪：詳細維基」 (under 15 lines: page count, anything you could not determine) to CODEX-REPORT.md.
