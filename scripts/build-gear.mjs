// Turns the in-game export (D:/minecraft/_tools/geardump -> <instance>/geardump) into public/gear/.
// Run by hand after a gear change: node scripts/build-gear.mjs <geardump folder> <launcher.json> <mods folder>
import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import sharp from 'sharp'

const [dir, feed, modsDir] = process.argv.slice(2)
const json = f => JSON.parse(readFileSync(f, 'utf8'))
const items = json(dir + '/items.json'), names = json(dir + '/names.json'), mobs = json(dir + '/mobs.json')
const recipes = json(dir + '/recipes.json'), tags = json(dir + '/tags.json'), loot = json(dir + '/loot.json')
const OUT = 'public/gear', CELL = 96, COLS = 32, ROWS = 32
const LANGS = { 'zh-tw': 'zh_tw', 'zh-cn': 'zh_cn', en: 'en_us' }

// Mods the test instance has and the released pack does not: their items stay out.
// matched without the version, so jars one release ahead of the feed still count
const bare = n => n.replace(/[-_+.]?v?\d.*$/, '').toLowerCase()
const packed = new Set(json(feed).files.map(f => bare((f.path || f.name || '').split('/').pop())))
const extra = new Set()
for (const jar of readdirSync(modsDir).filter(f => f.endsWith('.jar') && !packed.has(bare(f)))) {
  try {
    const id = JSON.parse(execFileSync('unzip', ['-p', modsDir + '/' + jar, 'fabric.mod.json'], { encoding: 'utf8' }).replace(/[\r\n\t]/g, ' ')).id
    extra.add(id); console.log('not in the pack:', id, jar)
  } catch { console.warn('unreadable', jar) }
}

const CATS = [
  ['melee_weapon', '近戰武器', '近战武器', 'Melee'], ['ranged_weapon', '遠程武器', '远程武器', 'Ranged'], ['staff', '法杖', '法杖', 'Staves'],
  ['shield', '盾牌', '盾牌', 'Shields'], ['helmet', '頭盔', '头盔', 'Helmets'], ['chestplate', '胸甲', '胸甲', 'Chestplates'],
  ['leggings', '護腿', '护腿', 'Leggings'], ['boots', '靴子', '靴子', 'Boots'], ['accessory', '飾品', '饰品', 'Accessories'],
  ['elytra', '鞘翅', '鞘翅', 'Elytra'], ['arrow', '箭矢', '箭矢', 'Arrows'], ['tool', '工具', '工具', 'Tools'], ['worn', '其他穿戴', '其他穿戴', 'Other wearables'],
]
const craftOf = {}, dropOf = {}
const first = i => Array.isArray(i) ? first(i[0]) : i?.item || i?.id || (i?.tag && tags[i.tag]?.[0]) || (typeof i === 'string' ? (i[0] === '#' ? tags[i.slice(1)]?.[0] : i) : null)
for (const r of recipes) {
  const j = r.json, count = new Map(), add = (i, n = 1) => { const id = first(i); if (id && id !== r.out) count.set(id, (count.get(id) || 0) + n) }
  let kind = 'other'
  if (j.pattern) { kind = 'craft'; for (const c of j.pattern.join('')) if (c !== ' ') add(j.key[c]) }
  else if (/smithing/.test(j.type)) { if (/trim/.test(j.type)) continue; kind = 'smith'; add(j.template); add(j.base); add(j.addition) }
  else if (Array.isArray(j.ingredients)) { kind = /crafting/.test(j.type) ? 'craft' : 'other'; j.ingredients.forEach(i => add(i)) }
  else if (j.ingredient) add(j.ingredient)
  if (!count.size) continue
  const list = (craftOf[r.out] ||= [])
  if (list.length < 3) list.push([kind, [...count]])
}
for (const [table, t] of Object.entries(loot)) {
  if (!(table in mobs.zh_tw)) continue
  const walk = (n, seen) => {
    if (Array.isArray(n)) return n.forEach(x => walk(x, seen))
    if (!n || typeof n !== 'object') return
    if (n.type === 'minecraft:item' && n.name) (dropOf[n.name] ||= new Set()).add(table)
    if (n.type === 'minecraft:tag') for (const i of tags[n.name] || []) (dropOf[i] ||= new Set()).add(table)
    if (n.type === 'minecraft:loot_table' && typeof n.value === 'string' && loot[n.value] && !seen.has(n.value)) walk(loot[n.value], new Set([...seen, n.value]))
    Object.entries(n).forEach(([k, v]) => { if (k !== 'functions' && k !== 'conditions') walk(v, seen) })
  }
  walk(t, new Set([table]))
}

const keep = items.map((g, i) => ({ g, i })).filter(({ g }) => !extra.has(g.id.split(':')[0]) && (g.tab || craftOf[g.id] || dropOf[g.id]))
  .sort((a, b) => CATS.findIndex(c => c[0] === a.g.cat) - CATS.findIndex(c => c[0] === b.g.cat) || a.i - b.i)
console.log(items.length, 'exported,', keep.length, 'kept; dropped hidden:', items.filter(g => !extra.has(g.id.split(':')[0]) && !(g.tab || craftOf[g.id] || dropOf[g.id])).map(g => g.id).join(' '))
rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT, { recursive: true })

// repack the kept icons
const pages = [], src = []
for (let p = 0; p * COLS * ROWS < items.length; p++) src.push(await sharp(`${dir}/icons${p}.png`).ensureAlpha().raw().toBuffer())
const W = COLS * CELL, blank = []
for (let p = 0; p * COLS * ROWS < keep.length; p++) {
  const n = Math.min(COLS * ROWS, keep.length - p * COLS * ROWS), H = Math.ceil(n / COLS) * CELL, out = Buffer.alloc(W * H * 4)
  for (let k = 0; k < n; k++) {
    const { i, g } = keep[p * COLS * ROWS + k], s = src[Math.floor(i / (COLS * ROWS))], c = i % (COLS * ROWS)
    let seen = false
    for (let y = 0; y < CELL; y++) {
      const from = ((Math.floor(c / COLS) * CELL + y) * W + c % COLS * CELL) * 4, row = s.subarray(from, from + CELL * 4)
      row.copy(out, ((Math.floor(k / COLS) * CELL + y) * W + k % COLS * CELL) * 4)
      for (let a = 3; !seen && a < row.length; a += 4) seen = row[a] > 16
    }
    if (!seen) blank.push(g.id)
  }
  pages.push(`icons${p}.webp`)
  await sharp(out, { raw: { width: W, height: H, channels: 4 } }).webp({ lossless: true, effort: 6 }).toFile(`${OUT}/icons${p}.webp`)
}
if (blank.length) console.warn('blank icons:', blank.join(' '))

const cats = CATS.filter(c => keep.some(k => k.g.cat === c[0]))
const mods = [...new Set(keep.map(k => k.g.mod))].sort((a, b) => a.localeCompare(b))
for (const [file, lang] of Object.entries(LANGS)) {
  const name = id => names[lang][id] || id, col = { 'zh-tw': 1, 'zh-cn': 2, en: 3 }[file]
  // the export's own character has a class: its "your class / not your class" line means nothing to a reader
  const mine = /^(非?本職業裝備：|非?本职业装备：|Your class: |Not your class: )/
  const clean = lines => lines.filter(l => !mine.test(l.map(s => s[0]).join(''))).map(l => l.map(([t, c, f]) => [t.replace(/§./g, '').replace(/[\uE000-\uF8FF\u{F0000}-\u{10FFFF}]/gu, ''), c, f & 3]).filter(s => s[0]))
  const list = keep.map(({ g }, x) => {
    const o = { i: g.id, n: name(g.id), c: cats.findIndex(c => c[0] === g.cat), m: mods.indexOf(g.mod), x, t: clean(g.tip[lang]) }
    if (craftOf[g.id]) o.r = craftOf[g.id].map(([k, l]) => [k, l.map(([id, n]) => [name(id), n])])
    if (dropOf[g.id]) o.l = [...new Set([...dropOf[g.id]].map(t => mobs[lang][t]))]
    return o
  })
  writeFileSync(`${OUT}/${file}.json`, JSON.stringify({ atlas: pages, cols: COLS, rows: ROWS, cats: cats.map(c => c[col]), mods, items: list }))
}
