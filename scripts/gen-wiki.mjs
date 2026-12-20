import { readFileSync, mkdirSync, writeFileSync, readdirSync } from 'node:fs'
// ponytail: _sources/ is local-only (gitignored); CI builds the committed pages as they are
if (!(await import('node:fs')).existsSync('_sources')) process.exit(0)
const read = file => readFileSync('_sources/' + file, 'utf8')
const json = file => JSON.parse(read(file + '.json'))
const pack = json('pack-zh_tw')
const { classes } = json('classes-full')
const formulas = read('class-formula-notes.md').split(/\r?\n/)
const wiki = 'src/content/docs/wiki/'
function page(path, title, order, body) {
  mkdirSync(wiki + path.split('/')[0], {recursive:true})
  writeFileSync(wiki + path + '.md', '---\ntitle: ' + title + '\nsidebar:\n  order: ' + order + '\n---\n\n' + body.replace(/§[0-9a-fk-or]/gi, '').trim() + '\n')
}
function table(head, rows) {
  const cols = Array.isArray(head) ? head : head.split(' ')
  return [cols, cols.map(()=>'---'), ...rows].map(row=>'| ' + row.map(v=>String(v ?? '—').replaceAll('|','&#124;').replace(/\r?\n/g,'<br>')).join(' | ') + ' |').join('\n') + '\n\n'
}
const num = v => +v.toFixed(6)
const pct = v => num(v*100) + '%'
const stack = {add_value:'固定加算',add_multiplied_base:'按基礎值加算',add_multiplied_total:'最終乘算'}
const schools = {physical_melee:'物理近戰',physical_melee_dual:'雙持近戰',physical_ranged:'物理遠程',health:'生命法術強度',fire_ranged:'火焰遠程',frost_ranged:'冰霜遠程',rage_melee:'怒氣近戰',ranged_gadget_fire:'火焰裝置',ranged_gadget_frost:'冰霜裝置',witcher_melee:'獵魔巫師近戰',aard:'阿爾德法印',igni:'伊格尼法印',axii:'亞克席法印',quen:'昆恩法印',yrden:'亞登法印'}
function school(id) {
  const key = id.toLowerCase().split(':').pop()
  return pack['attribute.name.spell_power.'+key] || schools[key]
}
const item = id => pack['item.'+id.replace(':','.')] || ({arrow:'箭矢','minecraft:arrow':'箭矢','savaru_mana:mana':'法力'})[id] || id
function skill(node, cls) {
  const {spell:s,powerPerRank} = node.effects[0]
  const {cost={}, impacts=[], arrow_perks:arrow,deliver} = s
  const material = cost.item
  const costs = []
  if (material) costs.push(item(material.id) + (material.consume===false?'（不消耗）':material.amount!=null?' ×'+material.amount:''))
  if (cost.exhaust!=null) costs.push('疲勞 '+cost.exhaust)
  const coefficients = [], effects = [], statuses = []
  const perks = deliver?.projectile?.projectile?.perks
  const values = {stash_duration:deliver?.stash_effect?.duration,impact_range:s.area_impact?.radius,ricochet:perks?.ricochet ?? arrow?.ricochet,pierce:perks?.pierce ?? arrow?.pierce,trigger_chance_1:(s.passive ?? deliver?.stash_effect)?.triggers?.[0]?.chance!=null?pct((s.passive ?? deliver.stash_effect).triggers[0].chance):null}
  let damage = 0
  for (const i of impacts) {
    const status = i.status_effect
    if (status) {
      statuses.push(status)
      effects.push((status.name || ({strength:'力量',regeneration:'回復',glowing:'發光'})[status.effect_id] || '移除狀態') + (status.duration!=null?' '+status.duration+' 秒':'') + (status.amplifier!=null?'（增幅 '+status.amplifier+'）':''))
    }
    if (i.summon) effects.push('召喚'+(pack['entity.'+i.summon.entity.replace(':','.')] || i.summon.entity))
    if (i.damage || i.heal) {
      const coef = (i.damage || i.heal).spell_power_coefficient
      const power = cls==='paladin'?'生命法術強度':'法術強度'
      const value = coef==null?'依法術強度計算':power+' ×'+coef
      coefficients.push((i.heal?'治療':'傷害')+(i.school && cls!=='paladin'?'（'+school(i.school)+'）':'')+' '+value)
      if (i.damage) values['damage_'+ ++damage] = value
      else values.heal = value
    }
  }
  values.damage = values.damage_1
  statuses.forEach((x,j)=>{
    for (const key of ['duration','amplifier_cap']) {
      values['effect_'+key+'_'+(j+1)] = x[key]
      if (!j) values['effect_'+key] = x[key]
    }
  })
  if (s.name==='致死打擊') coefficients.push('武器傷害 ×3.7，另計弱點倍率')
  if (s.name==='靈魂狼群') values.summon_count='2～10'
  if (arrow?.damage_multiplier!=null) coefficients.push('箭矢傷害 ×'+arrow.damage_multiplier)
  if (arrow?.bypass_iframes) effects.push('無視無敵時間')
  if (s.range!=null) effects.push('範圍 '+s.range)
  const desc = s.name==='致死打擊'?'造成武器傷害並使目標流血，弱點傷害加成見特殊公式。':s.description.replaceAll('%%','%').replace('只，為你作戰','隻，為你作戰').replace(/\{([^}]+)\}([點秒%]?)/g,(_,k,unit)=>values[k]!=null?values[k]+unit:'（依法術強度計算）')
  return [s.name,s.passive?'被動':'主動',node.tier,node.maxRank,node.cost,'+'+pct(powerPerRank),cost.cooldown?.duration,costs.join('、')||'—',cls==='paladin'&&coefficients.length?'生命法術強度':school(s.school),coefficients.join('；')||'—',effects.join('；')||'—',desc]
}
const themes = [
'投擲武器破甲，再以衝鋒接近目標','以箭矢標記敵人，也能召喚靈狼作戰','以彈跳箭矢攻擊多個目標，並用毒氣封鎖區域','以冰結射擊和冰凍彈幕牽制敵人，也能召喚北極熊','以悶燃箭點火，搭配爆炸物和近距射擊',
'以擒拿拉近距離，接續怒氣與鮮血攻擊','以誓約、治療和神聖庇護支援隊友，並用受祝打擊進攻','以暗影步接近敵人，用匕首偷襲後消失','以奧秘飛彈與射線攻擊，靠閃現移動','用烈焰吐息與火牆攻擊，也能召喚火焰九頭蛇','以寒冰護盾防守，用暴風雪與冰霜射線進攻',
'以水球和高壓水炮攻擊，也能召來治療雨雲','用石化肌膚防護自身，以地震和大地魔像作戰','用氣流推動目標，召喚龍捲','使用法術之刃與長袍，施展符印、飛彈和射線','以聖光術和治療之環恢復生命，用神聖屏障保護隊友','以火龍拳近身攻擊，也能發射念力球','以讚歌支援隊友，用惡毒嘲諷干擾敵人','以束縛控制敵人，召喚先祖守護者和圖騰',
'佈置地雷與陷阱，部署迫擊炮後撤退','以蓄力拳和升龍拳展開近身攻擊','使用法術之刃，配合疾風步與冰火攻擊','交替使用快速攻擊、強擊與各種法印','以太刀施展一閃與納刀','持法杖射出荊棘，以樹皮保護自己','持法杖施放連鎖閃電，以靜電屏蔽防守']
function gearName(id, cls) {
  if (id === '*bow') return '識別碼以 bow 結尾的裝備'
  if (id.endsWith('/fencing')) return '劍術裝備'
  if (id.endsWith('/signs')) return '法印裝備'
  if (id.includes('loot_affiliation/')) return cls+'專屬分類'
  if (id.endsWith('/spell_blade')) return '法術之刃'
  if (id.endsWith('/generic_robes')) return '通用長袍'
  if (id.endsWith(':katanas')) return '太刀'
  if (id.startsWith('@')) return '模組裝備'
  return item(id)===id?'':item(id)
}
const overview = classes.map((c,index)=>{
  const group = [1,2,3,4,19].includes(index)?'遠程':[0,5,6,7,16,20,21,22,23].includes(index)?'近戰':'魔法'
  const bonuses = c.bonus.flatMap(b=>b.amount==null?[{...b,amount:b[0],operation:'add_value'},{...b,...b[1]}]:[b]).map(b=>[
    pack['attribute.'+b.attribute.replace(':','.')] || b.zh,(b.amount>=0?'+':'')+(b.operation==='add_value'?b.amount:pct(b.amount)),stack[b.operation]])
  const key = bonuses.slice(0,3).map(([name,value])=>name+value).join('、')
  let body = c.zh+'屬於'+group+'職業，'+themes[index]+'。主要加成包括'+key+'。\n\n## 職業加成\n\n'+table('屬性 數值 疊加方式',bonuses)
  if(c.convert.length) body+='## 屬性轉換\n\n'+table('來源 目標 比例 計算方式',c.convert.map(x=>[x.fromZh,x.toZh,pct(x.ratio),stack[x.operation]+(x.keep?'，保留來源':'')+(x.always?'，常駐':'')]))
  body+='## 職業裝備\n\n依裝備標籤（#）、模組（@）或物品識別碼判定，星號可匹配多個名稱。\n\n'+c.gear.map(id=>'- '+gearName(id,c.zh)+' '+'`'+id+'`').join('\n')+'\n\n'
  const notes = formulas.filter(line=>line.startsWith('- ')&&line.split(/[：「]/)[0].includes(c.zh))
  if(notes.length) body+='## 特殊公式\n\n'+notes.join('\n').replace('「箭雨」','「劍雨」（公式稱「箭雨」）').replace('卡利多風暴','卡利多的暴風').replace('烏祖因的毀滅','烏爾祖因的毀滅')+'\n\n'
  body+='## 技能\n\n點數為學習成本，冷卻以秒計。破折號表示未列數值或不適用。多段係數依命中順序列出。\n\n'
  for(const [tier,nodes] of Object.entries(Object.groupBy(c.nodes,x=>x.tier))) body+='### 階級 '+tier+'\n\n'+table('技能名 類型 階級 最高等級 點數 每級威力 冷卻（秒） 消耗 法術學派 係數 效果 說明',nodes.map(x=>skill(x,c.id)))
  page('classes/'+c.id,c.zh,index+1,body)
  return ['['+c.zh+'](./'+c.id+'/)',group,key]
})
page('classes/index','職業總覽',0,'依主要戰鬥方式分組。點選職業查看裝備、屬性與各階技能。\n\n'+table('職業 類型 主要加成',overview))

const {rules:r,affixes} = json('affixes-full')
const {wingEffects,wingPoolsByEquipment,overflow,earthKing,uniqueAffixes,uniqueWeaponTooltips,inscriptions,gems} = json('affixes-special')
const affixItem = id => pack['item.savaru_affixes.'+id]
const slots = {MELEE_WEAPON:'近戰武器',RANGED_WEAPON:'遠程武器',STAFF:'法杖',SHIELD:'盾牌',HELMET:'頭盔',CHESTPLATE:'胸甲',LEGGINGS:'護腿',BOOTS:'靴子',ACCESSORY:'飾品'}
const wingRules = '近戰武器、遠程武器、法杖、盾牌與防具須為無與倫比以上的複製品。飾品須有 SS 或 SSS 潛力，並備妥 12 個灌注模具與 10 顆超越的強化石。成功後裝備變為奇異，詞綴數值 ×1.5，可突破上限，並從對應列表抽取一種添翼效果。'
page('affixology/wing-effects','添翼效果列表',5.5,wingRules+'\n\n'+Object.entries(slots).map(([slot,label])=>
  '## '+label+'\n\n'+table('效果 說明',wingPoolsByEquipment[slot].map(id=>{
    const {zh,desc} = wingEffects.find(x=>x.id===id)
    return [zh,desc]
  }))).join(''))
const overflowTable = table(['詞綴','來源','轉換成','每 1% 換算','疊加方式'],overflow.map(a=>[
  a.zh,a.source,a.stat==='minecraft:generic.max_health' ? gems['tooltip.savaru_affixes.gem.accessory.welt_wrath'] : pack['attribute.name.'+a.stat.replace(':','.')],
  a.operation==='最終乘算'?pct(a.effectivePerPoint):num(a.effectivePerPoint),a.operation
]))
const uniqueList = '## 獨一無二詞綴\n\n- '+Object.values(uniqueAffixes).join('\n- ')+
  ['sky_sword','white_dragon_scythe','black_gold_greatsword','noname'].map(id=>
    '\n\n### '+affixItem(id)+'\n\n'+Object.entries(uniqueWeaponTooltips).filter(([k])=>k.includes('.'+id+'.'))
      .map(([k,v])=>k.endsWith('_header')?'\n**'+v+'**\n':'- '+v).join('\n')).join('')

const inscriptionGroups = {
  武器異鄉:'blossom blackflash senlingpoison blade_song jingtin_fist heaven_inverted_spear',
  武器秘傳:'truefocus soulbind bafengshen charge sunmoon_corridor starflow',
  弓箭異鄉:'thunderfire_cannon kagushimei chidori', 弓箭秘傳:'spring_rain hundred_blossoms detonation mimic_arrow distant_thunder',
  法杖異鄉:'chibaku_tensei kirin', 法杖秘傳:'raiun wanci'
}
const inscriptionList = Object.entries(inscriptionGroups).map(([group,ids])=>
  '## '+group+'銘刻\n\n'+table('銘刻 效果',ids.split(' ').map(id=>[
    inscriptions['inscription.savaru_affixes.'+id],
    Object.entries(inscriptions).filter(([k])=>k.startsWith('inscription_desc.savaru_affixes.'+id+'.'))
      .sort(([a],[b])=>a.localeCompare(b,'en',{numeric:true})).map(([,v])=>v.replace(/^[->]\s*/, '')).join('\n')
  ]))).join('')
const gemEntries = Object.entries(gems).filter(([k])=>k.startsWith('tooltip.savaru_affixes.gem.'))
  .map(([k,v])=>[k.split('.').slice(3),v.replaceAll('%s%%','一定比例的').replace(' +%s','')])
const categories = {weapon:'武器',ranged:'遠程',staff:'法杖',armor:'盔甲',accessory:'飾品',shield:'盾牌'}
const specialItems = {barbadis:'barbadis_crystal',meri:'meri_blade_shard',elven:'elven_soulstone',eternity:'eternity'}
const gemList = '## 特殊寶石與飾品效果\n\n'+table('寶石 部位 效果',gemEntries.flatMap(([[type,id,slot],v])=>{
  if(type==='special') return [[affixItem(specialItems[id]),categories[slot] || (slot==='melee'?'近戰武器':'通用'),v]]
  if(type==='accessory' && id!=='barbadis_crystal') return [[affixItem(id),'飾品',v]]
  return []
}))+'## 寶石屬性\n\n'+gemEntries.filter(([[type]])=>type==='label').map(([,v])=>'- '+v).join('\n')+
  '\n\n## 寶石來源\n\n'+gemEntries.filter(([[type]])=>/^obtain_(aggregate|boss|hostile)$/.test(type)).map(([,v])=>'- '+v.replace(/^• /,'')).join('\n')+
  '\n\n## 品質與共鳴\n\n'+gemEntries.filter(([[type]])=>type==='rarity').map(([,v])=>v).join('、')+
  '\n\n'+gemEntries.filter(([[type]])=>/_bonus$|^corrupted_penalty$|^restricted_once$/.test(type)).map(([,v])=>'- '+v).join('\n')
const changes = read('affix-latest-changes.md').replace('唯一（獨一無二）','獨一無二').replaceAll('唯一裝備','獨一無二裝備').split(/\r?\n/).slice(1)

const rarityName = k => ({優良:'罕見',超越:'超乎想像',唯一:'獨一無二'})[k] || k
const rarities = Object.entries(r.valueMultiplierByRarity)
const name = id => affixes.find(x=>x.id===id)?.zh || pack['affix.savaru_affixes.'+id] || id
const overviewText = '先在神話範圍內隨機取值，乘以裝備類別倍率，再乘以稀有度倍率。奇異可以突破上限。獨一無二裝備使用固定值。\n\n'+
  table('稀有度 詞綴條數 數值倍率',rarities.map(([k,v])=>[rarityName(k),r.affixCountByRarity[k],'×'+v]))+
  '## 類別倍率\n\n'+table('詞綴 類別 倍率',Object.entries(r.categoryScale).flatMap(([id,scales])=>Object.entries(scales).map(([k,v])=>[id==='vulnerabilityGroup'?'易傷系列':name(id),k,'×'+v])))+
  '## 弓的上限\n\n'+table('詞綴 上限',Object.entries(r.bowMax).map(([id,v])=>[name(id),v+(affixes.find(x=>x.id===id)?.percent?'%':'')]))+
  '## 裝備調整\n\n'+changes.slice(6,10).join('\n')+'\n- 舊裝備讀取時會移除'+r.removedAffixes.map(name).join('、')+'。\n\n## 詞綴列表\n\n'+Object.entries(categories).map(([id,label])=>'['+label+'](./'+id+'/)' ).join(' · ')
page('affixology/index','機制總覽',0,overviewText)
for(const [idx,[id,label]] of Object.entries(categories).entries()){
  const rows = affixes.filter(a=>a.category===id).map(a=>{
    const notes = []
    if(a.mythicOnly) notes.push('神話限定')
    if(a.id.startsWith('vulnerability')) notes.push('易傷系列：盔甲 ×1.5、飾品 ×0.5、武器與法杖 ×1')
    if(a.id==='spell_cooldown_pct') notes.push('飾品 ×0.5（1～5%），上限 10%')
    if(r.bowMax[a.id]!=null) notes.push('弓上限 '+r.bowMax[a.id]+(a.percent?'%':''))
    const range = v => [...new Set([a.min,a.max])].map(x=>num(x*v)+(a.percent?'%':'')).join('～')
    const fixed = r.fixedOnNormalRarities.includes(a.id)
    const bands = rarities.filter(([k])=>k!=='唯一'&&(!a.mythicOnly||k==='神話')).map(([k,v])=>rarityName(k)+' '+(fixed&&k!=='奇異'?(a.id==='max_hp_pct'?'固定 1%':'固定 '+range(1)):range(v)))
    return [a.zh,a.desc||'—',range(1),bands.join('；'),a.weight,notes.join('；')||'—']
  })
  page('affixology/'+id,label+'詞綴列表',30+idx,'神話欄為原始區間，各品質依倍率換算，尚未套用類別修正與弓上限。獨一無二裝備不隨機抽取。權重並非掉落率。「—」表示沒有另列說明。\n\n'+table('詞綴 說明 神話範圍 各稀有度範圍 權重 備註',rows)+(id==='shield'?'## 特殊盾牌詞綴：'+earthKing.zh+'\n\n**'+earthKing.effectZh+'**\n\n- '+earthKing.rules.join('\n- '):''))
}
const entries = 'affix-guidebook/entries/'
function guide(folder) {
  return readdirSync('_sources/'+entries+folder).filter(f=>f.endsWith('.json')).map(f=>JSON.parse(read(entries+folder+'/'+f))).sort((a,b)=>a.sortnum-b.sortnum).map(entry=>{
    if(entry.name==='所有銘刻一覽') return ''
    const pages = entry.pages.filter(p=>p.text).map(p=>{
      let text = p.text.replaceAll('\\n','\n').replace(/\$\(br2?\)/g,'\n\n').replaceAll('$(li)','\n- ').replace(/\$\([^)]*\)/g,'').replaceAll('<','&lt;').replaceAll('>','&gt;').replace('每次解析固定有 70% 失敗率','解析基本失敗率為 70%').replaceAll('催化欄','催化槽')
      if (folder==='unique') text = text.replace(/^- 傷害加成 .*$/gm,'').replaceAll('十條固定詞綴','固定詞綴').trim()
      return (p.title&&p.title!==entry.name?'### '+p.title+'\n\n':'')+text.trim()
    })
    return pages.length?('## '+entry.name+'\n\n'+pages.join('\n\n'))
      .replaceAll('精熟值','精熟度').replaceAll('唯一武器','獨一無二武器').replaceAll('超越強化石','超越的強化石').replaceAll('墮落品質','污染品質').replaceAll('褪色寶石','褪色的寶石')
      .replace(/(?<!羅亞歐金斯的)天空劍/g,'羅亞歐金斯的天空劍'):''
  }).join('\n\n')
}
const topics = [
 ['identification','鑑定',['identification']],
 ['enhancement','強化與構造解析台',['enhancement','construction'],changes[5].replace('催化欄','催化槽')],
 ['infusion','灌注',['infusion']],
 ['transfer','轉移',[],['詞綴之書已移除，無法再用書本轉移詞綴。',changes[1],changes[3],'- 鑲嵌束縛：'+pack['binding.savaru_affixes.socketing.desc'],'- 轉移束縛：'+pack['binding.savaru_affixes.transfer.desc'],changes[4]].join('\n')],
 ['wing','奇異與添翼',[],'在灌注台依序放入灌注模具、複製品與強化石。超越的強化石也能用於添翼。一般強化的成功率不代表添翼成功率。\n\n'+wingRules+'\n\n[添翼效果列表](../wing-effects/)'],
 ['inscriptions','銘刻',['inscriptions'],inscriptionList],['gems','寶石',['gems'],gemList],
 ['overflow','溢流',[],changes[2]+'\n\n下表已計入法術爆擊的倍率。\n\n'+overflowTable],
 ['unique','獨一無二裝備',['unique'],pack['tooltip.savaru_affixes.unique.fixed']+' 舊版攻略列出的「傷害加成」已移除。\n\n'+uniqueList],
 ['equipment','法杖、遠程、盔甲與飾品',['staff','ranged','armor'],changes.slice(6,9).join('\n')],
 ['sacrifice','獻祭',['sacrifice']],['commands','指令',['commands']]
]
topics.forEach(([id,title,folders,lead=''],i)=>page('affixology/'+id,title,i+1,[lead,...folders.map(guide)].join('\n\n')))
