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
  writeFileSync(wiki + path + '.md', '---\ntitle: ' + title + '\nsidebar:\n  order: ' + order + '\n---\n\n' + body.replaceAll('~','～').replace(/，?需(?:要)?[\w +.-]+模組/g,'').replace(/[（(][）)]/g,'').replace(/§[0-9a-fk-or]/gi, '').trim() + '\n')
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
  // 正式版 data/*/spell 中的 summon、clouds 與 teleport 設定
  Object.assign(values, {
    靈魂狼群:{summon_count:'2～10',summon_duration:30},北極熊護衛:{summon_duration:30},
    採光井:{summon_duration:12},風暴元素:{summon_duration:30},冰霜元素:{summon_duration:30},
    奧秘彈幕:{summon_count:3,summon_duration:12},火焰九頭蛇:{summon_count:3,summon_duration:30},
    閃現:{teleport_distance:15},戰旗:{cloud_radius:3,cloud_duration:10},
    火牆術:{cloud_duration:8},捕熊夾:{cloud_duration:20}
  }[s.name])
  if (arrow?.damage_multiplier!=null) coefficients.push('箭矢傷害 ×'+arrow.damage_multiplier)
  if (arrow?.bypass_iframes) effects.push('無視無敵時間')
  if (s.range>0) effects.push('範圍 '+s.range)
  const plain = {
    雙重射擊:'同時射出兩發箭矢，每發造成 88% 箭矢傷害，第二發可無視受擊後的無敵時間。',
    致死打擊:'造成武器傷害並使目標流血，弱點傷害加成見特殊公式。',
    滿月咆哮:'蓄力後向前方扇形範圍斬擊。',一閃:'蓄力後向前衝刺並造成傷害。蓄力越久，衝刺距離越遠。',
    納刀:'強化下一次普通近戰攻擊或武士攻擊技能。招架時，只有反擊命中才會消耗效果。',
    天狐:'蓄力後向目標方向突刺，攻擊距離依近戰範圍而定。',
    心頭滅卻:'每次攻擊命中時，按最大生命的比例回復生命。一次擊中多個目標也只回復一次。',
    武士道:'暫時提高攻擊力、攻擊速度、移動速度、爆擊率與爆擊傷害。',
    雷雨:'在目標上方召喚持續 6 秒的雷雨雲，每秒以閃電攻擊下方 4 格範圍內的敵人。',
    閃電新星:'向四周釋放閃電，擊退並暈眩敵人。首領只會減速。',
    靜電屏蔽:'在 8 秒內減少受到的傷害。遭到近戰攻擊時，以閃電反擊攻擊者。',
    第二口氣:'持續 12.5 秒，每 2 秒回復部分已損失的生命，並依最大生命獲得傷害吸收。',
    北地斷頭台:'躍向目標造成額外 20% 傷害。目標身上的負面效果等級越高，傷害越高。目標生命低於門檻時必定爆擊。',
    治療雨雲:'召喚持續 12 秒的雨雲，傷害敵人並為盟友回復生命。',
    糾纏根鬚:'在周圍召喚持續 8 秒的根鬚，使範圍內的敵人減速。',
    遊俠的專注:'站定蓄力後施放，強化遠程射擊，箭矢命中時會產生魔法傷害區域。持續 12 秒，蓄力越久效果越強。',
    烈焰疾衝:'向前衝刺，在路徑上留下傷害敵人的火焰雲，並提高移動速度與火焰法術強度，持續 4 秒。',
    喚起:'每層提高法術爆擊率與法術急速，也會增加自己受到的傷害，最多疊加 9 層。'
  }
  let unknown = false
  const desc = plain[s.name] ?? s.description.replaceAll('%%','%').replace('只，為你作戰','隻，為你作戰')
    .replace(/\{([^}]+)\}([點秒%]?)/g,(_,k,unit)=>{
      if(values[k]!=null) return values[k]+unit
      unknown = true
      return '※'
    }).replace(/，持續※|持續\s*※\s*秒?的?|可存在※，|※\s*(?:點|秒|顆心)?/g,'').replace('依法術強度計算點','依法術強度計算的').replace(/\s+([，。])/g,'$1').replace(/造成 +([\u4e00-\u9fff])/g,'造成$1').replace('投技傷害','投擲傷害').replace('持續 4。','持續 4 秒。')
  const stats = ['最高等級 '+node.maxRank,'學習點數 '+node.cost,'每級威力 +'+pct(powerPerRank)]
  if(unknown || (plain[s.name] && /\{/.test(s.description) && !['致死打擊','糾纏根鬚'].includes(s.name))) stats.push('部分數值未確認')
  if(cost.cooldown?.duration!=null) stats.push('冷卻 '+cost.cooldown.duration+' 秒')
  if(costs.length) stats.push('消耗條件 '+costs.join('、'))
  const schoolName = cls==='paladin'&&coefficients.length?'生命法術強度':school(s.school)
  if(schoolName && schoolName!=='—') stats.push('學派 '+schoolName)
  return [s.name,'**'+(s.passive?'被動':'主動')+'**　'+desc+'<details><summary>等級與數值</summary>'+[...stats,...coefficients,...effects].join('<br>')+'</details>']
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
  body+='## 技能\n\n從[天賦](../../growth/)學習職業技能。跨職學習會成為散人，無法學習大招。展開「等級與數值」查看學習成本、冷卻與係數。多段係數依命中順序列出。\n\n'
  for(const [tier,nodes] of Object.entries(Object.groupBy(c.nodes,x=>x.tier))) body+='### 階級 '+tier+'\n\n'+table('技能名 效果與數值',nodes.map(x=>skill(x,c.id)))
  page('classes/'+c.id,c.zh,index+1,body)
  return ['['+c.zh+'](./'+c.id+'/)',group,key]
})
page('classes/index','職業總覽',0,'依主要戰鬥方式分組。點選職業查看裝備、屬性與各階技能。\n\n'+table('職業 類型 主要加成',overview))

const {rules:r,affixes} = json('affixes-full')
const {wingEffects,wingPoolsByEquipment,overflow,earthKing,inscriptions,gems} = json('affixes-special')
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
// spell_assignments 與 spell 的順序、冷卻秒數。共用招式沿用整合包語系。
const moves = {
  嗜魂者:[['升天斬','向前上挑，擊飛前方敵人。',3],['切割','旋身斬擊周圍敵人。',3],['連擊','向前連續揮出兩次斬擊。',3],['滑動','向前滑行並連續揮砍，沿途同一目標只受一次命中。',3]],
  無名:[['連擊','向前連續揮出兩次斬擊。',1],['切割','旋身攻擊周圍敵人。',4],['猛擊','重擊前方敵人並擊退，使其暫時無法使用護盾與物品。',2],['第四式（譯名未確認）','躍起後落地重擊，對範圍內的敵人造成近戰傷害並擊退。',3]],
  白龍骨爪鐮刀:[['旋風斬','持續旋轉，攻擊身邊的敵人。',2],['滑動','向前滑行，揮砍路徑上的敵人。',2],['切割','旋身斬擊周圍敵人。',0.5],['撼地重擊','跳起再砸向地面，傷害落點附近的敵人。',1]],
  黑金鋼石大劍:[['bg_triple_slash',4],['bg_charge_slash',5],['bg_skyward_strike',3],['bg_spinning_slash',3]],
  羅亞歐金斯的天空劍:[['sky_sword_feather',5],['sky_sword_vortex',5],['sky_sword_flight',0.3],['sky_sword_destiny',17]]
}
function uniqueGuide(){
  const intro = '五把武器各有一個被動、一個右鍵主動技能，以及技能列上的四式。各武器的招式表列出施放效果與冷卻秒數。\n\n'+
    '- **取得**　將主祭品放入[獻祭壇](../sacrifice/)中央，再放入肉類、寶石與材料。每個世界每種武器只能有一把。重複拾取的副本會消失，原件自然消失或掉入虛空後可重新獻祭。\n'+
    '- **強化與轉移**　可強化，內建詞綴與數值固定。轉入的詞綴數值乘以 10。\n'+
    '- **寶石**　八個插槽只接受褪色的寶石，鑲嵌後按污染品質的五倍效果計算。'
  const weapons = guide('unique').trim().split(/^## /m).slice(1)
  return intro + weapons.map(section=>{
    const [heading,...parts] = section.split('\n### ')
    const name = heading.split('\n')[0].trim()
    const find = prefix => parts.find(p=>p.startsWith(prefix)).split('\n').slice(1).join('\n').trim()
    const stats = find(name==='嗜魂者'?'內建詞綴':'基礎與內建詞綴').replace(/^.*固定詞綴.*$/m,'').trim()
    const skills = parts.filter(p=>/^(被動|主動|白龍的獵爪|食魂|無名的王者|天與罰)/.test(p)).map(p=>
      p.trim().replace(/^(.+)\n/,'**$1**\n').replace('2.1.0 調整：','').replace(/^訣竅：.*|^冷卻中再次.*|^這是常駐效果.*/gm,'').trim())
    const rows = moves[name].map(([id,desc,cd])=>{
      const key = 'spell.savaru_affixes.'+id
      return cd==null ? [pack[key+'.name'],pack[key+'.description'],desc] : [id,desc,cd]
    })
    return '\n\n## '+name+'\n\n**主祭品**　'+find('獻祭主祭品').split('需要把')[1].split('放入')[0]+
      '\n\n'+skills.join('\n\n')+'\n\n**專屬四式**\n\n'+table(['招式','效果','冷卻（秒）'],rows)+
      '<details><summary>查看基礎數值與固定詞綴</summary>\n\n'+stats+'\n\n</details>'
  }).join('')
}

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
  if(type==='accessory' && id!=='barbadis_crystal') return [[affixItem(id),'飾品','提高'+v]]
  return []
}))+'## 寶石來源\n\n'+gemEntries.filter(([[type]])=>/^obtain_(aggregate|boss|hostile)$/.test(type)).map(([,v])=>'- '+v.replace(/^• /,'')).join('\n')+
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
const effects = {
  crit_chance:'提高攻擊命中弱點的機率。',crit_damage:'命中弱點時提高傷害。',lifesteal:'命中時依造成的傷害回復自身生命。',true_damage:'命中時追加無視防禦的傷害。',
  armor_pen_flat:'攻擊時忽略固定點數的護甲。',armor_pen_pct:'攻擊時忽略目標一定比例的護甲。',res_pen_flat:'攻擊時忽略固定點數的抗性。',res_pen_pct:'攻擊時忽略目標一定比例的抗性。',
  wither:'命中時有機率使目標凋零，持續失去生命。',weakness:'命中時有機率降低目標的近戰傷害。',frailty:'命中時有機率讓目標緩速 2 秒。',
  overheal:'命中時有機率獲得 2 點額外生命，持續 2 秒，最多疊至 10 點。',durability_bonus:'提高裝備的有效耐久度。',durability_nocost:'使用裝備時有機率不消耗耐久度。',armor_steal:'每次命中會暫時降低目標的護甲，可累積。',
  max_hp_pct:'依目標最大生命追加傷害。',cur_hp_pct:'依目標目前生命追加傷害，目標剩餘生命越多，傷害越高。',execute_flat:'命中後，若目標剩餘生命不高於指定點數，觸發斬殺。',execute_pct:'命中後，若剩餘生命占最大生命的比例不高於門檻，觸發斬殺。',
  attack_speed:'縮短兩次普通攻擊之間的等待時間。',burn:'命中後在 2 秒內造成 4 次魔法傷害。',arcblade:'將本次攻擊轉為等值魔法傷害。',berserk:'自身生命不高於一半時，傷害變為 2.5 倍。',greedlife:'自身生命至少有 80% 時，傷害提高 150%，否則降低 50%。',wenwu:'每條附魔提高 15% 傷害，每級增加 0.2 攻擊力。沒有附魔時傷害降低 50%。',
  poison_aoe:'命中時有機率使半徑 5 格內的目標中毒 I，持續 3 秒，冷卻 10 秒。',
  accessory_warrior:'提高攻擊傷害。',accessory_berserker_crit_chance:'提高命中弱點的機率。',accessory_berserker_crit_dmg:'提高命中弱點時的傷害。',accessory_hardened:'減少受到的近戰傷害。',accessory_bulletproof:'減少受到的遠程傷害。',accessory_fire_resist:'減少火焰傷害，多件裝備只取最高值。',accessory_heavy:'提高抗擊退能力。',
  shield_grace:'獲得額外生命，每 60 秒刷新。',shield_regen_flat:'每 5 秒回復固定點數的生命。',shield_regen_pct:'每 5 秒按最大生命的比例回血。'
}
function describe(a){
  if(effects[a.id]) return effects[a.id]
  if(a.id.startsWith('accessory_wtrpg_')) return '裝備後提高'+a.zh.replace('印記強度（全）','所有印記的強度')+'。'
  if(!a.desc) return '裝備後按'+(a.percent?'比例':'固定點數')+'提高'+(a.id.startsWith('shield_saint')?'最大生命':a.zh.split('（')[0].replace('提升',''))+'。'
  return a.desc.replace(/，需[^，（）]*模組/g,'').replace(/^（(.*)）$/,'$1')
}
for(const [idx,[id,label]] of Object.entries(categories).entries()){
  const rows = affixes.filter(a=>a.category===id).map(a=>{
    const notes = []
    if(a.mythicOnly) notes.push('神話限定')
    if(a.id.startsWith('vulnerability')) notes.push('易傷系列：盔甲 ×1.5、飾品 ×0.5、武器與法杖 ×1')
    if(id==='accessory'&&a.id==='spell_cooldown_pct') notes.push('飾品 ×0.5（1～5%），上限 10%')
    if(id==='ranged'&&r.bowMax[a.id]!=null) notes.push('弓上限 '+r.bowMax[a.id]+(a.percent?'%':''))
    const range = v => [...new Set([a.min,a.max])].map(x=>num(x*v)+(a.percent?'%':'')).join('～')
    const fixed = r.fixedOnNormalRarities.includes(a.id)
    const bands = rarities.filter(([k])=>k!=='唯一'&&(!a.mythicOnly||k==='神話')).map(([k,v])=>rarityName(k)+' '+(fixed&&k!=='奇異'?(a.id==='max_hp_pct'?'固定 1%':'固定 '+range(1)):range(v)))
    const title = a.zh.replace(/（(?:提升攻速|2秒|傷害轉為|半血|HP≥|每條附魔).*$/,'')
    const detail = a.min===1 && a.max===1 && !a.percent ? '' : '<details><summary>各稀有度範圍</summary>'+bands.join('<br>')+'</details>'
    return '<div class="affix"><strong>'+title+'</strong><p>'+describe(a)+'</p><small>神話 '+(detail?range(1):'固定效果')+'　·　權重 '+a.weight+'</small>'+(notes.length?'<p>'+notes.join('；')+'</p>':'')+detail+'</div>'
  })
  page('affixology/'+id,label+'詞綴列表',30+idx,'各卡片列出神話的基礎範圍。展開可比較不同稀有度的數值，尚未套用[類別倍率與弓上限](../)。權重越高，在同一批候選詞綴中越容易抽到。獨一無二裝備使用固定詞綴。\n\n<div class="affixes">\n'+rows.join('\n')+'\n</div>\n\n'+(id==='shield'?'## 特殊盾牌詞綴：'+earthKing.zh+'\n\n**'+earthKing.effectZh+'**\n\n- '+earthKing.rules.join('\n- '):''))
}
const entries = 'affix-guidebook/entries/'
function guide(folder) {
  return readdirSync('_sources/'+entries+folder).filter(f=>f.endsWith('.json')).map(f=>JSON.parse(read(entries+folder+'/'+f))).sort((a,b)=>a.sortnum-b.sortnum).map(entry=>{
    if(['所有銘刻一覽','強化石'].includes(entry.name)) return ''
    const pages = entry.pages.filter(p=>p.text).map(p=>{
      let text = p.text.replaceAll('\\n','\n').replace(/\$\(br2?\)/g,'\n\n').replaceAll('$(li)','\n- ').replace(/\$\([^)]*\)/g,'').replaceAll('<','&lt;').replaceAll('>','&gt;').replace('每次解析固定有 70% 失敗率','解析基本失敗率為 70%').replaceAll('催化欄','催化槽')
      if (folder==='unique') text = text.replace(/^- 傷害加成 .*$/gm,'').trim()
      text = text.replace('法杖寶石會直接掛上屬性修飾符','鑲嵌在法杖上時，以下寶石直接提高對應屬性').replace('飾品寶石也會吃到法術屬性','鑲嵌在飾品上時，各寶石提供以下加成').replace('造成巨額爆炸傷害','造成 1,500 點爆炸傷害').replace('5%轉化','5% 轉化').replace('最大生命 1% + 攻擊 × 2','目標最大生命 1% + 自身最大生命 2%').replace('若標記範圍內','若 3 格內').replaceAll('-&gt;','→')
        .replace(/^鑑定完成後.*/gm,'').replace(/^(?:本章介紹|這讓模組非常|若模組包中有對應|灰燼不是單純).*$/gm,'').replace('（見下頁）','').replace('下一頁會提供三種選擇','接著選擇改裝類別').replace('3.0.0 新增以玩家自製武器為核心的專屬裝備路線。','使用建構魔方設計武器，再到構造解析台解析材料。')
      return (p.title&&p.title!==entry.name&&p.title!=='鑑定補充'?'### '+p.title+'\n\n':'')+text.trim()
    })
    return pages.length?('## '+entry.name+'\n\n'+pages.join('\n\n'))
      .replace('3.0.0 總覽','自製武器').replaceAll('精熟值','精熟度').replaceAll('唯一武器','獨一無二武器').replaceAll('超越強化石','超越的強化石').replaceAll('墮落品質','污染品質').replaceAll('褪色寶石','褪色的寶石')
      .replace(/(?<!羅亞歐金斯的)天空劍/g,'羅亞歐金斯的天空劍'):''
  }).join('\n\n')
}
const topics = [
 ['identification','鑑定',['identification']],
 ['enhancement','強化與構造解析台',['enhancement','construction'],changes[5].replace('催化欄','催化槽')],
 ['infusion','灌注',['infusion']],
 ['transfer','轉移',[],['在鐵砧上用[解構石](../identification/)登記來源裝備的隨機詞綴，再刻入對應部位的同類裝備。操作前先檢查目標裝備的束縛與剩餘欄位。\n',changes[1],changes[3],'- 鑲嵌束縛：'+pack['binding.savaru_affixes.socketing.desc'],'- 轉移束縛：'+pack['binding.savaru_affixes.transfer.desc'],changes[4]].join('\n')],
 ['wing','奇異與添翼',[],'在灌注台依序放入灌注模具、複製品與強化石。超越的強化石也能用於添翼。一般強化的成功率不代表添翼成功率。\n\n'+wingRules+'\n\n[添翼效果列表](../wing-effects/)'],
 ['inscriptions','銘刻',[],guide('inscriptions')+'\n\n'+inscriptionList],['gems','寶石',['gems'],gemList],
 ['overflow','溢流',[],changes[2]+'\n\n以爆擊溢流・攻擊為例，爆擊率 110% 時，超出的 10 個百分點可換成 5 點攻擊傷害。下表已計入法術爆擊的倍率。\n\n'+overflowTable],
 ['unique','獨一無二裝備',[],uniqueGuide()],
 ['equipment','法杖、遠程、盔甲與飾品',[],changes.slice(6,9).join('\n')+'\n\n## 依裝備查詢\n\n'+table('裝備 選擇方式',[
   ['[法杖](../staff/)','施放法術時觸發專用詞綴。依使用的元素選擇傷害加成，治療技能則查看治療效果。'],
   ['[遠程](../ranged/)','先比較箭矢命中後的效果，再查看各詞綴的弓上限。'],
   ['[盔甲](../armor/)','鋼化減少近戰傷害，防彈減少遠程傷害，防火則只影響火焰傷害。'],
   ['[飾品](../accessory/)','鋼化與防彈可和盔甲疊加。多件裝備都有防火時只取最高值。'],
   ['[盾牌](../shield/)','聖徒提高最大生命，恩賜提供定期刷新的額外生命。']
 ])],
 ['sacrifice','獻祭',['sacrifice']],['commands','指令',['commands']]
]
topics.forEach(([id,title,folders,lead=''],i)=>page('affixology/'+id,title,i+1,[lead,...folders.map(guide)].join('\n\n')))
