import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const read = path => readFileSync(path, 'utf8')
const html = page => read('dist/' + page + 'index.html')
const classes = html('wiki/classes/')
const roster = JSON.parse(read('_sources/classes-ingame.json'))
assert.deepEqual([...classes.matchAll(/>([^<>]+) <small lang="en">([^<]+)<\/small>/g)].map(m => m.slice(1)), roster.map(x => [x.zh, x.name]))
assert.equal(classes.match(/技能資料待補充/g).length, 3)
assert.equal(classes.match(/<tbody>[\s\S]*?<\/tbody>/g).join('').match(/<tr>/g).length, 212)
assert.ok(classes.includes('編輯此頁'))
assert.ok(html('forum/').includes('論壇即將開放'))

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
assert.match((await render('download/',feed)).download.link.textContent,/1.5 MB/)
assert.match((await render('',null)).news.textContent,/暫時無法/)
console.log('網站檢查通過')


