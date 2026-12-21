import {globSync,readFileSync,mkdirSync,writeFileSync} from 'node:fs'
import {parse,parseFragment,serialize} from 'parse5'
import {Converter} from 'opencc-js'
const hans = Converter({from:'tw',to:'cn'})
const extract = process.argv.includes('--extract')
const en = JSON.parse(readFileSync('scripts/en.json'))
// Savaru IV v3.3.5 en_us names. A shared Chinese label can refer to different IDs.
const game = JSON.parse(readFileSync('scripts/game-en.json'))
const terms = {}
function setText(node,value) {
  node.childNodes=[{nodeName:'#text',value,parentNode:node}]
}
function localizeEntry(node) {
  const id=node.attrs?.find(a=>a.name==='data-affix')?.value
  if(id) {
    const [name,description]=game.affixes[id]
    setText(node.childNodes.find(n=>n.tagName==='strong'),name)
    setText(node.childNodes.find(n=>n.tagName==='p'),description)
  }
  if(node.tagName!=='tr') return
  const cells=node.childNodes.filter(n=>n.tagName==='td')
  const icon=cells[0]?.childNodes.find(n=>n.tagName==='img')
  const path=icon?.attrs.find(a=>a.name==='src')?.value
  if(!path?.startsWith(base+'skills/')) return
  const key=path.slice((base+'skills/').length,-4).replace('/',':')
  const [name,description,...effects]=game.skills[key]
  if(name.startsWith('spell.')) cells[1].attrs.push({name:'style',value:'overflow-wrap:anywhere'})
  setText(cells[1],name)
  const body=cells[2]
  const stats=body.childNodes.find(n=>n.tagName==='details')
  if(!stats) return setText(body,description)
  const type=body.childNodes.find(n=>n.tagName==='strong')
  setText(body,' '+description)
  body.childNodes.unshift(type)
  for(const effect of effects) {
    body.childNodes.push(...parseFragment('<br>').childNodes,{nodeName:'#text',value:effect,parentNode:body})
  }
  body.childNodes.push(stats)
}
const base = '/savaru-site/'
const site = 'https://maxgx2002.github.io'
function translate(text,lang) {
  if(lang==='zh-cn') return hans(text).replaceAll('伺服器','服务器').replaceAll('影片','视频')
  if(Object.hasOwn(en,text.trim())) {
    if(extract) terms[text.trim()]=en[text.trim()]
    return text.replace(text.trim(),()=>en[text.trim()])
  }
  if(text.startsWith('前往「') && text.endsWith('」段落')) return 'Go to '+translate(text.slice(3,-3),lang)
  // Keep numbers and mathematical operators out of machine translation.
  return text.replace(/[\p{Script=Han}]+/gu, key=>{
    if(extract) terms[key]=en[key] || null
    return ' '+(en[key] || key)+' '
  }).replace(/ +/g,' ').replace(/ +(?=[，。、「」：；）])/g,'').replaceAll('，',', ').replaceAll('。','. ').replaceAll('、',', ').replaceAll('：',': ').replaceAll('（',' (').replaceAll('）',') ').replaceAll('；','; ').replace(/ +/g,' ').trim()
}
function visit(node,lang) {
  if(node.attrs?.some(a=>a.name==='translate' && a.value==='no')) return
  if(['script','style','code','pre'].includes(node.tagName)) return
  if(lang==='en') localizeEntry(node)
  if(lang==='en' && node.tagName==='main' && serialize(node).includes('/skills/savaru_affixes/')) {
    const note=parseFragment('<small lang="en">Savaru IV v3.3.5 · Where the game has no English skill name, the translation key is shown.</small>')
    const heading=node.childNodes.findIndex(n=>n.tagName==='h1')
    node.childNodes.splice(heading+1,0,...note.childNodes)
  }
  if(node.nodeName==='#text' && /[\p{Script=Han}。]/u.test(node.value)) node.value=translate(node.value,lang)
  const attrs=node.attrs || []
  const meta=attrs.find(a=>['name','property','rel'].includes(a.name))?.value
  for(const a of attrs){
    if(a.name==='data-translations') a.value=JSON.stringify({placeholder:lang==='en'?'Search':'搜索'})
    if(a.name==='lang' || meta==='og:locale' && a.name==='content') a.value=lang==='en'?'en':'zh-CN'
    if(['title','alt','aria-label','placeholder'].includes(a.name) || a.name==='content' && ['description','og:description','og:title'].includes(meta)) a.value=translate(a.value,lang)
    if(a.name==='href' && node.tagName==='a' && a.value.startsWith(base) && !a.value.startsWith(base+'brand/')) a.value=a.value.replace(base,base+lang+'/')
    if((meta==='canonical' || meta==='og:url') && a.value.startsWith(site+base)) a.value=a.value.replace(base,base+lang+'/')
  }
  for(const child of node.childNodes || []) visit(child,lang)
}
for(const file of globSync('dist/**/index.html').map(p=>p.replaceAll('\\','/')).filter(p=>!/^dist\/(en|zh-cn)\//.test(p))){
  for(const lang of extract?['en']:['zh-cn','en']){
    const doc=parse(readFileSync(file,'utf8'))
    visit(doc,lang)
    if(!extract){
      const out=file.replace('dist/','dist/'+lang+'/')
      mkdirSync(out.slice(0,-10),{recursive:true})
      writeFileSync(out,serialize(doc))
    }
  }
}
if(!extract){
  const path='dist/sitemap-0.xml'
  writeFileSync(path,readFileSync(path,'utf8').replace(/<url><loc>[^<]+<\/loc><\/url>/g,entry=>
    entry+entry.replace(base,base+'en/')+entry.replace(base,base+'zh-cn/')))
}
if(extract) writeFileSync('_sources/terms.json',JSON.stringify(terms))
