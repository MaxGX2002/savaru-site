import {globSync,readFileSync,mkdirSync,writeFileSync} from 'node:fs'
import {parse,parseFragment,serialize} from 'parse5'
import {Converter} from 'opencc-js'
const hans = Converter({from:'tw',to:'cn'})
const extract = process.argv.includes('--extract')
const en = extract ? {} : JSON.parse(readFileSync('scripts/en.json'))
const terms = {}
const base = '/savaru-site/'
const site = 'https://maxgx2002.github.io'
function translate(text,lang) {
  if(lang==='zh-cn') return hans(text).replaceAll('伺服器','服务器').replaceAll('影片','视频')
  if(Object.hasOwn(en,text)) return en[text]
  // Keep numbers and mathematical operators out of machine translation.
  return text.replace(/[\p{Script=Han}]+/gu, key=>{
    if(extract) terms[key]=hans(key)
    return ' '+(en[key] || key)+' '
  }).replace(/ +/g,' ').replace(/ +(?=[，。、「」：；）])/g,'').replaceAll('，',', ').replaceAll('。','. ').replaceAll('、',', ').replaceAll('：',': ').replaceAll('（',' (').replaceAll('）',') ').replaceAll('；','; ').replace(/ +/g,' ').trim()
}
function visit(node,lang) {
  if(node.attrs?.some(a=>a.name==='translate' && a.value==='no')) return
  if(['script','style','code','pre'].includes(node.tagName)) return
  if(lang==='en' && node.tagName==='main') {
    const note=parseFragment('<small lang="en">English beta · Some descriptions are machine translated. Switch to Traditional Chinese for the original text.</small>')
    node.childNodes.push(...note.childNodes)
  }
  if(node.nodeName==='#text' && /[\p{Script=Han}。]/u.test(node.value)) node.value=translate(node.value,lang)
  const attrs=node.attrs || []
  const meta=attrs.find(a=>['name','property','rel'].includes(a.name))?.value
  for(const a of attrs){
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
