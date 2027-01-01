import assert from 'node:assert/strict'
import { existsSync, readFileSync, globSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const read = path => readFileSync(path, 'utf8')
const html = page => read('dist/' + page + 'index.html')
const sitemap = read('dist/sitemap-0.xml')
const descriptions = new Set()
for (const path of globSync('dist/**/index.html')) {
  const content = read(path)
  const url = 'https://maxgx2002.github.io/savaru-site/'+path.replaceAll('\\','/').slice(5,-10)
  assert.ok(content.includes('rel="canonical" href="'+url+'"') && sitemap.includes('<loc>'+url+'</loc>'),path)
  assert.doesNotMatch(content,/noindex|Savaru IV \| Savaru IV/i,path)
  const desc = content.match(/<meta name="description" content="([^"]+)"/)?.[1]
  assert.ok(desc && !desc.includes('undefined') && !descriptions.has(desc),path)
  descriptions.add(desc)
}
assert.match(html(''),/<title>Savaru IV 官方網站｜Minecraft/)
const classes = html('wiki/classes/')
const {classes: roster} = JSON.parse(read('_sources/classes-full.json'))
assert.ok(!existsSync('dist/_sources'))
let previous = -1
for (const {id, zh, nodes} of roster) {
  const position = classes.indexOf('>' + zh + '</a>', previous + 1)
  assert.ok(position > previous, zh)
  previous = position
  const page = html('wiki/classes/' + id + '/')
  assert.equal(page.match(/<summary>等級與數值<\/summary>/g)?.length,nodes.length,id)
  for (const node of nodes) {
    const spell = node.effects[0].spell
    const file = 'skills/'+spell.id.replace(':','/')+'.png'
    assert.ok(page.includes('<td>'+spell.name+'</td>'), id)
    assert.ok(existsSync('dist/'+file) && page.includes('/savaru-site/'+file),spell.id)
  }
  assert.doesNotMatch(page, /<td>[^<]*(?:undefined|NaN|\{\w+\})/)
}
const impale = html('wiki/classes/terra/').split('<td>穿刺</td>')[1].split('</tr>')[0]
assert.ok(impale.includes('1.2 × 通用法術強度加成 + 2 × 大地法術強度') && !impale.includes('×0.7'))
assert.match(html('wiki/classes/witcher/'),/武器傷害 ×1.5、武器傷害 ×1.5/)
assert.ok(html('wiki/growth/').includes('每 3 級 2 點'))
for (const [path,lang,label] of [['en','en','Download Launcher'],['zh-cn','zh-CN','下载启动器']]) {
  const home=html(path+'/')
  assert.ok(home.includes('lang="'+lang+'"') && home.includes(label) && home.includes('href="/savaru-site/'+path+'/wiki/start/"'),path)
  for (const {id,nodes} of roster) assert.equal(html(path+'/wiki/classes/'+id+'/').match(/<summary>/g)?.length,nodes.length,id)
}
assert.ok(html('en/wiki/classes/ranger/').includes('up to 60 extra arrows'))
assert.ok(html('en/wiki/growth/').includes('Gain 2 points every 3 levels'))
assert.ok(!html('wiki/classes/witcher/').includes(' ×0<'))
// Compare rendered IDs with the v3.3.5 English catalog, including duplicate Chinese names.
const game = JSON.parse(read('scripts/game-en.json'))
const english = [...globSync('dist/en/**/index.html')].map(read)
assert.equal(english.length,64)
const skillIds = new Set(), affixIds = new Set()
for (const page of english) {
  for (const [,path,name] of page.matchAll(/src="\/savaru-site\/skills\/([^"]+)\.png"[^>]*><\/td>\s*<td[^>]*>([^<]+)<\/td>/g)) {
    const id = path.replace('/',':')
    assert.equal(name.replaceAll('&amp;','&'),game.skills[id][0],id)
    skillIds.add(id)
  }
  for (const [,id,name] of page.matchAll(/data-affix="([^"]+)"><strong>([^<]+)<\/strong>/g)) {
    assert.equal(name.replaceAll('&amp;','&'),game.affixes[id][0],id)
    affixIds.add(id)
  }
}
assert.deepEqual(skillIds,new Set(Object.keys(game.skills)))
assert.equal(affixIds.size,196)
assert.ok(html('en/wiki/affixology/unique/').includes('the translation key is shown'))
for (const {id,en} of roster) assert.ok(html('en/wiki/classes/'+id+'/').includes('>'+en+'</h1>'),id)
assert.ok(html('en/wiki/classes/black_samurai/').includes('Adamantite Katana'))
assert.ok(html('en/wiki/classes/druid/').includes('Nature Staff'))
assert.ok(html('en/wiki/affixology/gems/').includes('Earth Breath Gem'))
const special = JSON.parse(read('_sources/affixes-special.json'))
const wings = html('wiki/affixology/wing-effects/')
assert.equal(wings.match(/<table>/g).length, Object.keys(special.wingPoolsByEquipment).length)
for (const {zh} of special.wingEffects) assert.ok(wings.includes('<td>'+zh+'</td>'), zh)
const overflow = html('wiki/affixology/overflow/')
for (const {zh, operation, effectivePerPoint} of special.overflow) {
  const rate = operation === '最終乘算' ? effectivePerPoint * 100 + '%' : String(effectivePerPoint)
  assert.ok(overflow.split('<tr>').some(row => row.includes('<td>'+zh+'</td>') && row.includes('<td>'+rate+'</td>')), zh)
}
const inscriptions = html('wiki/affixology/inscriptions/')
for (const [key, name] of Object.entries(special.inscriptions))
  if (key.startsWith('inscription.')) assert.ok(inscriptions.includes('<td>'+name+'</td>'), name)
assert.match(html('wiki/world/trial/'), /<h1[^>]*>境界突破<\/h1>/)
const active = new Set()
for (const [category,count] of Object.entries({weapon:47,ranged:25,staff:45,armor:95,accessory:29,shield:13})) {
  const cards = [...html('wiki/affixology/'+category+'/').matchAll(/data-affix="([^"]+)"/g)].map(m=>m[1])
  assert.equal(new Set(cards).size,count,category)
  for (const id of cards) active.add(id)
}
const retired = ['armor_spell_haste','staff_haste','staff_res_pen_flat','staff_res_pen_pct','vulnerability_spell_crit_chance']
assert.deepEqual(active,new Set(JSON.parse(read('_sources/affixes-full.json')).affixes.map(a=>a.id).filter(id=>!retired.includes(id))))
assert.ok(classes.includes('編輯此頁'))
assert.equal(html('forum/').match(/data-b="[a-z]+"/g)?.length,9)
for(const path of globSync('dist/**/*.html'))
  assert.doesNotMatch(read(path),/<del>|<s>|需[^，。<]{0,32}模組|鑑定券|未鑑定|已鑑定|配方見下一頁|見下頁|※|<p><\/p><small>神話|§[0-9a-fk-or]/i,path)

async function render(page, feed, online = true) {
  const script = [...html(page).matchAll(/<script>([\s\S]*?)<\/script>/g)].find(m => m[1].includes('const feedUrl'))[1]
  const el = { id: page.slice(0,-1) || 'news', prepend(link) { this.link = link } }
  const nodes = page ? { [page.slice(0,-1)]: el, copy: {} } : { news: el, status: { classList: { toggle() {} } } }
  let calls = 0
  runInNewContext(script, {
    URL, AbortSignal,
    document: { getElementById: id => nodes[id], createElement: () => ({}) },
    fetch: async () => ({ ok: !!feed, json: () => calls++ ? {online, players:{online:2,max:10}} : feed }),
  })
  await new Promise(resolve => setImmediate(resolve))
  return nodes
}
const feed = {
  news: Array(4).fill({title:'測試',date:'',markdown:'原文',i18n:{'zh-Hant':'# 公告\n- **測試** <script>'}}),
  server:{address:'example.org'},pack:{version:'1'},recommendedMemoryMb:4096,
  launcher:{version:'1',download:{url:'https://example.org/',size:1500000}},
}
const home = await render('',feed)
assert.equal(home.news.innerHTML.match(/<article>/g).length,3)
assert.ok(home.news.innerHTML.includes('<h3>公告</h3><ul><li><strong>測試</strong> &lt;script&gt;'))
assert.equal(home.status.textContent,'線上 · 2 / 10 人')
assert.equal((await render('',feed,false)).status.textContent,'離線')
assert.equal((await render('news/',feed)).news.innerHTML.match(/<article>/g).length,4)
assert.match((await render('server/',feed)).server.textContent,/example.org/)
for(const path of ['', 'server/', 'download/', 'wiki/start/'])
  assert.ok(html(path).includes('href="https://maxgx2002.github.io/SavaruLauncher/"'),path)
const unique = html('wiki/affixology/unique/')
const scythe = unique.split('items/white_dragon_scythe.png')[1].split('</summary>')[1].split('</details>')[0]
assert.ok(unique.includes('千靈毒：命中時 20%'))
for (const line of ['攻擊參數 95　·　攻速 0.7　·　攻擊距離加成 +1.5 格','流血機率 80%','易傷傷害 3450%','弱點傷害 1240%','弱點命中率 100%','護甲穿透（%） 100%','抗性穿透（%） 100%'])
  assert.ok(scythe.includes(line),line)
assert.doesNotMatch(scythe,/凋零|吞噬|易傷攻擊加成 700%/)
const items = [...globSync('dist/wiki/affixology/**/*.html')].map(read).join('\n')
for (const file of globSync('public/items/*')) assert.ok(items.includes('items/'+file.split(/[\\/]/).pop()),file)
assert.equal(unique.match(/class="skill-icon"/g)?.length,33)
assert.equal(unique.match(/圖示：無/g)?.length,18)
const basic = html('wiki/affixology/gems/').split('特殊寶石與飾品效果</h2>')[0]
for (const slot of ['近戰武器','遠程武器','法杖','頭盔','胸甲','護腿','靴子','盾牌','飾品'])
  assert.equal(basic.split('<td>'+slot+'</td>').length-1,6,slot)
assert.ok(basic.includes('法術爆擊 +2.5%'))
assert.doesNotMatch(unique,/獨一無二詞綴|鑑定券|未鑑定|已鑑定|配方見下一頁|⨝/)
assert.deepEqual([...unique.matchAll(/<tbody>(.*?)<\/tbody>/gs)].map(m=>m[1].split('<tr>').length-1),[4,4,4,4,4,4,4,5])
for (const asset of ['ruins.jpg','dusk.webp','trail.webp','showcase.mp4','preview.jpg'])
  assert.ok(existsSync('dist/brand/'+asset),asset)
assert.match(html('showcase/'), /<video [^>]*preload="none"[^>]*showcase\.mp4/)
assert.match((await render('',null)).news.textContent,/暫時無法/)
console.log('網站檢查通過')


