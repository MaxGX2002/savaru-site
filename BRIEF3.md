# Codex brief 3: use the modpack's own Traditional Chinese terms

User rule: every game term on the site must match what players see in game (our modpack translation). Sources (read only):
- `_sources/pack-zh_tw.json`: the in-game zh_tw dictionary (all mods + our Savaru_zh_TW resource pack, 116k keys). Look terms up by key (e.g. `spell.<ns>.<id>.name`, `item.<ns>.<id>`, `item.<ns>.spell_book/<id>`, `savaru_growthology.tr.<English>`).
- `_sources/classes-ingame.json`: the 26 real classes (id, English name, `zh` = in-game name, gear). This is the class list, NOT the spell book ids.

Do (low effort, fewest edits, no new packages, network off):
1. Rewrite `src/content/docs/wiki/classes.md`: one section per class from classes-ingame.json in that order, heading = `zh` name (English name in small text after it). Under it the skills of that class (match class to spell books via the `gear`/book ids where possible; skill names from pack-zh_tw `spell.*.name`, tier, active/passive from class-skill-books.json). If a class has no matching book, write 「技能資料待補充」.
2. Go through every other page in `src/content/docs/` and fix any game term (items, mobs, bosses, dungeons, affixes, stats, UI names) to the exact pack-zh_tw value. Do not invent terms; if a term is not in the dictionary, leave it.
3. Never put player names on the site.

Done when `npm run build` passes. Append 「第三輪：翻譯校正」 (under 10 lines, list renamed terms count) to CODEX-REPORT.md.
