import assert from 'node:assert/strict'
import { existsSync, readFileSync, globSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const read = path => readFileSync(path, 'utf8')
const html = page => read('dist/' + page + 'index.html')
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
  for (const node of nodes) assert.ok(page.includes('<td>' + node.effects[0].spell.name + '</td>'), id)
  assert.doesNotMatch(page, /<td>[^<]*(?:undefined|NaN|\{\w+\})/)
}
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
for (const {category, zh} of JSON.parse(read('_sources/affixes-full.json')).affixes)
  assert.ok(html('wiki/affixology/' + category + '/').includes('<strong>' + zh.split('（')[0]), zh)
assert.ok(classes.includes('編輯此頁'))
assert.equal(html('forum/').match(/data-b="[a-z]+"/g)?.length,9)
for(const path of globSync('dist/**/*.html'))
  assert.doesNotMatch(read(path),/<del>|<s>|需[^，。<]{0,32}模組|配方見下一頁|見下頁|※|<p><\/p><small>神話|§[0-9a-fk-or]/i,path)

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
assert.doesNotMatch(unique,/獨一無二詞綴|配方見下一頁|⨝/)
assert.deepEqual([...unique.matchAll(/<tbody>(.*?)<\/tbody>/gs)].map(m=>m[1].split('<tr>').length-1),[4,4,4,4,4])
for (const asset of ['ruins.jpg','dusk.webp','trail.webp','showcase.mp4','preview.jpg'])
  assert.ok(existsSync('dist/brand/'+asset),asset)
assert.match(html('showcase/'), /<video [^>]*preload="none"[^>]*showcase\.mp4/)
assert.match((await render('',null)).news.textContent,/暫時無法/)
console.log('網站檢查通過')


