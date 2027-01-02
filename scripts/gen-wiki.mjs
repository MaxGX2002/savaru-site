import { existsSync, readFileSync, mkdirSync, writeFileSync, readdirSync } from 'node:fs'
// ponytail: _sources/ is local-only (gitignored); CI builds the committed pages as they are
if (!existsSync('_sources')) process.exit(0)
const read = file => readFileSync('_sources/' + file, 'utf8')
const json = file => JSON.parse(read(file + '.json'))
const pack = json('pack-zh_tw')
const { classes } = json('classes-full')
const formulas = read('class-formula-notes.md').split(/\r?\n/)
const wiki = 'src/content/docs/wiki/'
const guides = {
  index:'比較稀有度、潛力、詞綴條數與數值倍率，查找工具和工作方塊的用途。',
  identification:'了解自動鑑定與解構石的操作步驟，將詞綴刻入適用的裝備部位。',
  enhancement:'查詢強化石的使用方式、成功率、損壞品修復、武器建構與改裝流程。',
  infusion:'查詢灌注台槽位、灌注模具與複製品規則，了解如何用破咒石移除負面詞綴。',
  transfer:'了解轉移詞綴的數量上限、同名詞綴取值，以及鑲嵌束縛與轉移束縛的差異。',
  wing:'查看添翼所需的裝備品質、飾品潛力、材料和灌注台放置順序。',
  'wing-effects':'按武器、防具、法杖、盾牌與飾品查閱添翼效果和觸發條件。',
  inscriptions:'查閱銘刻之証的製作與鑲嵌方法，比較近戰、弓箭與法杖的異鄉和秘傳銘刻。',
  gems:'比較六種基礎寶石在九個裝備部位的效果，查詢品質倍率、寶石來源與鑲嵌方法。',
  overflow:'查詢爆擊率超出上限後的轉換效果，了解如何指定生效的飾品。',
  unique:'比較嗜魂者、無名、白龍骨爪鐮刀、黑金鋼石大劍、羅亞歐金斯的天空劍、夜空之劍、藍薔薇之劍、破魔、冷雷送葬、無機與湖心銀誓的主祭品、專屬四式及固定詞綴。',
  equipment:'依戰鬥方式挑選法杖、遠程武器、盔甲、飾品和盾牌詞綴。',
  sacrifice:'查閱獻祭壇的主祭品、材料、槽位、成功條件與失敗懲罰。',
  commands:'查閱自訂怪物掉落與武器池指令的用法和參數。'
}
function page(path, title, order, body) {
  const id = path.split('/')[1]
  const description = path==='classes/index' ? 'Savaru IV 職業總覽，依近戰、遠程與魔法比較 26 個職業的主要屬性加成，查看技能與天賦。'
    : path.startsWith('classes/') ? 'Savaru IV '+body.split('。')[0]+'。查閱各階技能、冷卻時間與職業裝備。'
    : 'Savaru IV '+title+'。'+(guides[id] || '查詢'+categories[id]+'可抽取的詞綴、觸發條件、權重及各稀有度的數值上限。')
  mkdirSync(wiki + path.split('/')[0], {recursive:true})
  writeFileSync(wiki + path + '.md', '---\ntitle: ' + title + '\ndescription: '+JSON.stringify(description)+'\nsidebar:\n  order: ' + order + '\n---\n\n' + body.replaceAll('~','～').replace(/，?需(?:要)?[\w +.-]+模組/g,'').replace(/[（(][）)]/g,'').replace(/§[0-9a-fk-or]/gi, '').trim() + '\n')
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
const item = id => pack['item.'+id.replace(/[:/]/g,'.')] || ({arrow:'箭矢','minecraft:arrow':'箭矢','savaru_mana:mana':'法力'})[id] || id
function skillIcon(id){
  const path = 'skills/'+id.replace(':','/')+'.png'
  return existsSync('public/'+path) ? '<img class="skill-icon" src="/savaru-site/'+path+'" alt="" loading="lazy" />' : '無'
}
function skill(node, cls) {
  const {spell:s,powerPerRank} = node.effects[0]
  const {cost={}, impacts=[], arrow_perks:arrow,deliver} = s
  const material = cost.item
  const costs = []
  if (material) costs.push(item(material.id) + (material.consume===false?'（不消耗）':material.amount!=null?' ×'+material.amount:''))
  if (cost.exhaust!=null) costs.push('疲勞 '+cost.exhaust)
  if (cost.mana!=null) costs.push('魔力 '+cost.mana)
  const coefficients = [], effects = [], statuses = []
  const perks = deliver?.projectile?.projectile?.perks
  const values = {stash_duration:deliver?.stash_effect?.duration,impact_range:s.area_impact?.radius,ricochet:perks?.ricochet ?? arrow?.ricochet,pierce:perks?.pierce ?? arrow?.pierce,trigger_chance_1:(s.passive ?? deliver?.stash_effect)?.triggers?.[0]?.chance!=null?pct((s.passive ?? deliver.stash_effect).triggers[0].chance):null}
  // Growthology 0.5.19 EarthSpellDamage 與正式版 helper spells
  const special = {
    'elemental_wizards_rpg:terra_impale':'傷害 4.65 × (1.2 × 通用法術強度加成 + 2 × 大地法術強度)',
    'elemental_wizards_rpg:terra_drip_circle':'每次命中 8.06 × 大地法術強度 ×（1 + 自身護甲值%）',
    'elemental_wizards_rpg:terra_earthquake':'每次命中 24.8 × 大地法術強度 ×（1 + 自身護甲值%）',
    'elemental_wizards_rpg:terra_earth_golem':'近戰、重擊與尖刺的傷害 ×7.44',
    'elemental_wizards_rpg:aqua_healing_rain':'治療 水流法術強度 ×0.75，傷害 水流法術強度 ×16.87',
    'elemental_wizards_rpg:aqua_tidal_wave':'傷害 水流法術強度 ×45',
    'elemental_wizards_rpg:wind_twister':'傷害 空氣法術強度 ×14'
  }[s.id]
  if (special) coefficients.push(special)
  let damage = 0
  for (const i of impacts) {
    const status = i.status_effect
    if (status) {
      statuses.push(status)
      effects.push((status.name || ({strength:'力量',regeneration:'回復',glowing:'發光'})[status.effect_id] || '移除狀態') + (status.duration!=null?' '+status.duration+' 秒':'') + (status.amplifier!=null?'（增幅 '+status.amplifier+'）':''))
    }
    if (i.summon) effects.push('召喚'+(pack['entity.'+i.summon.entity.replace(':','.')] || i.summon.entity))
    if (!special && (i.damage || i.heal)) {
      const coef = (i.damage || i.heal).spell_power_coefficient
      if (coef===0 && deliver?.melee) continue
      const power = cls==='paladin'?'生命法術強度':school(i.school || s.school) || '法術強度'
      const value = power+' ×'+(coef ?? 1)
      coefficients.push((i.heal?'治療':'傷害')+' '+value)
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
  for (const hit of deliver?.melee?.attacks ?? []) {
    if (hit.damage_bonus!=null) coefficients.push('武器傷害 ×'+num(1+hit.damage_bonus))
  }
  if (s.id==='archers:spirit_wolf') coefficients.push('靈狼攻擊力額外增加 遠程傷害 ×'+impacts[0].summon.attribute_scaling.entries[2].modifiers[0].coefficient)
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
    蓄力拳:'蓄力打出一記重拳並干擾目標。武器攻擊與命中效果分開列出。',
    怒氣爆發:'發動重擊並干擾目標，效果隨腎上腺素提升。',
    強擊:'以劍連續發動兩次強力攻擊。',
    穿刺:'以尖銳石塊刺穿目標，限制其移動。通用法術強度為目前數值減去基礎值。',
    雙重射擊:'同時射出兩發箭矢，第二發可無視受擊後的無敵時間。',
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
  Object.assign(values, {
    'effect|bards_rpg:crescendo':'5%','effect|bards_rpg:ballad|0|minecraft:generic.attack_damage':'35%',
    'effect|bards_rpg:vicious_mockery|0|minecraft:generic.attack_damage|abs':'（攻擊力 -5%、受到傷害 +8%）',
    'effect|berserker_rpg:apprehend|0||abs':'50%','effect|lne_paladins:templars_retribution|0||abs':'20%',
    'effect|elemental_wizards_rpg:stone_flesh|0|minecraft:generic.armor':'5','effect|elemental_wizards_rpg:stone_flesh|0|minecraft:generic.armor_toughness':'25%',
    'effect|elemental_wizards_rpg:windfield':'70%','effect|witcher_rpg:axii_puppet':'10%'
  })
  let unknown = false
  const desc = plain[s.name] ?? s.description.replaceAll('%%','%').replace('只，為你作戰','隻，為你作戰')
    .replace(/\{([^}]+)\}([點秒%]?)/g,(_,k,unit)=>{
      if(values[k]!=null) return values[k]+unit
      unknown = true
      return '※'
    }).replace(/，持續※|持續\s*※\s*秒?的?|可存在※，|※\s*(?:點|秒|顆心)?/g,'').replace('依法術強度計算點','依法術強度計算的').replace(/\s+([，。])/g,'$1').replace(/造成 +([\u4e00-\u9fff])/g,'造成$1').replace('投技傷害','投擲傷害').replace('持續 4。','持續 4 秒。')
  const stats = ['最高等級 '+node.maxRank,'學習點數 '+node.cost,'每級威力 +'+pct(powerPerRank)]
  if(!special && (unknown || (plain[s.name] && /\{/.test(s.description) && !['致死打擊','糾纏根鬚','強擊','怒氣爆發'].includes(s.name)))) stats.push('部分數值未確認')
  if(cost.cooldown?.duration!=null) stats.push('冷卻 '+cost.cooldown.duration+' 秒')
  if(costs.length) stats.push('消耗條件 '+costs.join('、'))
  const schoolName = cls==='paladin'&&coefficients.length?'生命法術強度':school(s.school)
  if(schoolName && schoolName!=='—') stats.push('學派 '+schoolName)
  const extra = coefficients.filter(x => !desc.includes(x.replace(/^(傷害|治療) /,'')) || coefficients.length>1)
  return [skillIcon(s.id),s.name,'**'+(s.passive?'被動':'主動')+'**　'+desc+(extra.length?'<br>'+extra.join('、'):'')+'<details><summary>等級與數值</summary>'+[...stats,...effects].join('<br>')+'</details>']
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
  if(notes.length) body+='## 特殊公式\n\n'+notes.join('\n').replace('卡利多風暴','卡利多的暴風').replace('烏祖因的毀滅','烏爾祖因的毀滅')+'\n\n'
  body+='## 技能\n\n從[天賦](../../growth/)學習職業技能。跨職學習會成為散人，無法學習大招。展開「等級與數值」查看學習成本與冷卻。係數依技能設定分項列出，實際傷害還會受到天賦、爆擊與目標減傷影響。\n\n'
  for(const [tier,nodes] of Object.entries(Object.groupBy(c.nodes,x=>x.tier))) body+='### 階級 '+tier+'\n\n'+table('圖示 技能名 效果與數值',nodes.map(x=>skill(x,c.id)))
  page('classes/'+c.id,c.zh,index+1,body)
  return ['['+c.zh+'](./'+c.id+'/)',group,key]
})
page('classes/index','職業總覽',0,'依主要戰鬥方式分組。點選職業查看裝備、屬性與各階技能。\n\n'+table('職業 類型 主要加成',overview))

const {rules:r,affixes} = json('affixes-full')
const {wingEffects,wingPoolsByEquipment,overflow,earthKing,inscriptions,gems} = json('affixes-special')
const affixItem = id => pack['item.savaru_affixes.'+id]
const icons = new Map(readdirSync('public/items').map(file=>{
  const id = file.slice(0,-4)
  return [affixItem(id) || pack['block.savaru_affixes.'+id] || ({anvil:'鐵砧',inscription_proof:'銘刻之証'})[id],file]
}))
function icon(name){
  const file = icons.get(name)
  return file ? '<img class="item-icon" src="/savaru-site/items/'+file+'" alt="" loading="lazy" />' : ''
}
// 3.16.18 ModItems、weapon_attributes 與 UniqueItemHelper。排除讀取時移除的 bonus_damage。
const weaponStats = {
  [affixItem('soul_eater')]: [66,1.0,1.2,{true_damage:70, execute_pct:35, lifesteal:25, crit_chance:65, crit_damage:760, armor_pen_flat:10, armor_pen_pct:40, res_pen_flat:5, res_pen_pct:20}],
  [affixItem('noname')]: [35,1.2,0.5,{arcblade:1, max_hp_pct:5, armor_steal:50, crit_chance:25, crit_damage:1250, armor_pen_flat:10, armor_pen_pct:15, greedlife:1, berserk:1}],
  [affixItem('white_dragon_scythe')]: [95,0.7,1.5,{weapon_mrpg_bleeding_chance:80, vulnerability:100, vulnerability_armor:40, vulnerability_damage:3450, greedlife:1, armor_pen_flat:10, armor_pen_pct:100, res_pen_flat:10, res_pen_pct:100, crit_chance:100, crit_damage:1240}],
  [affixItem('black_gold_greatsword')]: [85,0.5,2.5,{armor_pen_flat:20, armor_pen_pct:100, res_pen_flat:10, res_pen_pct:100, greedlife:1, berserk:1, execute_pct:15, true_damage:80}],
  [affixItem('sky_sword')]: [55,1.4,0.5,{greedlife:1, arcblade:1, mana_blade:250, mana_burst:125, staff_spell_damage_pct:800, staff_crit_damage:450, staff_crit_chance:45, armor_trailblazer:1, res_pen_pct:100}],
  [affixItem('blue_rose_sword')]: [40,1.1,1,{arcblade:1, max_hp_pct:5, armor_steal:50, crit_chance:25, crit_damage:1250, armor_pen_flat:10, armor_pen_pct:15, greedlife:1, berserk:1}],
  [affixItem('pomo_bow')]: ['遠端傷害 35　·　上弦時間 1.7 秒',0,0,{crit_damage:1250, crit_chance:50, piercing_path:100, lifeshot:5, finisher_shot:450, vulnerability:35, vulnerability_damage:560}],
  [affixItem('cold_thunder_staff')]: ['攻擊參數 1　·　攻速 0.3　·　攻擊距離 7.85 格　·　雷電與冰霜法術強度各 +30',0,0,{staff_spell_damage_pct:70, staff_crit_damage:1275, staff_spell_leech:30, staff_burst:350, weapon_chain_lightning_chance:100, weapon_chain_lightning_count:15}],
  [affixItem('wuji')]: ['攻擊傷害 72　·　攻速 1.4　·　弓形態遠程傷害 23.5、上弦 1.2 秒　·　全法術強度 +235%　·　各系法術強度 +10',0,0,{}],
  [affixItem('lakeheart_oath')]: ['攻擊傷害 48　·　攻速 1.6　·　攻擊距離 3.5 格　·　法印強度 +20%　·　腎上腺素獲取 +10%',0,0,{crit_chance:25, crit_damage:570, mana_blade:120, true_damage:150, true_sword:1, thorn_cleaver:1}],
  [affixItem('nightsky_sword')]: [67,3.1,1,{arcblade:1, max_hp_pct:5, armor_steal:50, crit_chance:25, crit_damage:1250, armor_pen_flat:10, armor_pen_pct:15, greedlife:1, berserk:1}],
}
const slots = {MELEE_WEAPON:'近戰武器',RANGED_WEAPON:'遠程武器',STAFF:'法杖',SHIELD:'盾牌',HELMET:'頭盔',CHESTPLATE:'胸甲',LEGGINGS:'護腿',BOOTS:'靴子',ACCESSORY:'飾品'}
const wingRules = '近戰武器、遠程武器、法杖、盾牌與防具須為無與倫比以上的複製品。飾品須有 SS 或 SSS 潛力，並備妥 12 個灌注模具與 10 顆超越的強化石。成功後裝備變為奇異，並從對應列表抽取一種添翼效果。武器、法杖、盾牌與防具的所有數值詞綴 ×1.5，可突破上限。飾品只有數值最大的那一條詞綴 ×2，其他詞綴不變；轉移與灌注的詞綴也會一起比較，法力與法術冷卻不列入。添翼之後才轉移上去的詞綴不會再加成。'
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
// 正式版 spell_assignments 技能列順序
const weaponSpells = {
  [affixItem('black_gold_greatsword')]: ["savaru_affixes:bg_triple_slash","savaru_affixes:bg_charge_slash","savaru_affixes:bg_skyward_strike","savaru_affixes:bg_spinning_slash"],
  [affixItem('noname')]: ["savaru_affixes:noname_flurry","savaru_affixes:noname_cleave","savaru_affixes:noname_smash","savaru_affixes:noname_vaulting_slam"],
  [affixItem('sky_sword')]: ["savaru_affixes:sky_sword_feather","savaru_affixes:sky_sword_vortex","savaru_affixes:sky_sword_flight","savaru_affixes:sky_sword_destiny"],
  [affixItem('blue_rose_sword')]: ["savaru_affixes:blue_rose_spellstrike","savaru_affixes:blue_rose_wave","savaru_affixes:blue_rose_cleave","savaru_affixes:blue_rose_flurry"],
  [affixItem('cold_thunder_staff')]: ["savaru_affixes:cold_thunder_lance","savaru_affixes:cold_thunder_bloom","savaru_affixes:cold_thunder_prison","savaru_affixes:cold_thunder_storm","savaru_affixes:cold_thunder_judgement"],
  [affixItem('nightsky_sword')]: ["savaru_affixes:nightsky_flurry","savaru_affixes:nightsky_cleave","savaru_affixes:nightsky_smash","savaru_affixes:nightsky_vaulting_slam"],
  [affixItem('soul_eater')]: ["savaru_affixes:soul_eater_skyward_strike","savaru_affixes:soul_eater_cleave","savaru_affixes:soul_eater_flurry","savaru_affixes:soul_eater_swipe"],
  [affixItem('white_dragon_scythe')]: ["savaru_affixes:white_dragon_scythe_whirlwind","savaru_affixes:white_dragon_scythe_swipe","savaru_affixes:white_dragon_scythe_cleave","savaru_affixes:white_dragon_scythe_ground_slam"],
}
const moves = {
  嗜魂者:[['升天斬','向前上挑，擊飛前方敵人。',3],['切割','旋身斬擊周圍敵人。',3],['連擊','向前連續揮出兩次斬擊。',3],['滑動','向前滑行並連續揮砍，沿途同一目標只受一次命中。',3]],
  無名:[['連擊','向前連續揮出兩次斬擊。',1],['切割','旋身攻擊周圍敵人。',4],['猛擊','重擊前方敵人並擊退，使其暫時無法使用護盾與物品。',2],['躍空重擊','躍起後落地重擊，對範圍內的敵人造成近戰傷害並擊退。',3]],
  白龍骨爪鐮刀:[['旋風斬','持續旋轉，攻擊身邊的敵人。',2],['滑動','向前滑行，揮砍路徑上的敵人。',2],['切割','旋身斬擊周圍敵人。',0.5],['撼地重擊','跳起再砸向地面，傷害落點附近的敵人。',1]],
  黑金鋼石大劍:[['bg_triple_slash',4],['bg_charge_slash',5],['bg_skyward_strike',3],['bg_spinning_slash',3]],
  羅亞歐金斯的天空劍:[['sky_sword_feather',5],['sky_sword_vortex',5],['sky_sword_flight',0.3],['sky_sword_destiny',17]],
  藍薔薇之劍:[['薔薇冰擊','被動：以主手的藍薔薇之劍命中時，在 2.5 格內引爆冰霜傷害。',1],['冰霜劍波','向前揮出一道寬大的冰霜劍波，傷害路徑上的敵人。',10.85],['薔薇橫掃','迴身橫掃，對周圍所有敵人造成冰霜傷害。',2],['薔薇連斬','引導期間連續斬擊並向前推進，每次命中附加冰霜傷害。',2]],
  冷雷送葬:[['冷雷槍','投出貫穿敵人的冰槍，造成冰霜與雷電傷害。',9],['霜華綻放','以自身為中心造成冰霜傷害並緩速。',24],['連鎖雷獄','放出雷電，在敵人之間最多跳躍 8 次並緩速。',3],['冰晶雷暴','在目標上空降下 12 枚冰晶，造成冰霜與雷電傷害。',7],['送葬天雷','對 8 格內的敵人造成雷電與冰霜傷害，使其幾乎無法移動。',16]],
  夜空之劍:[['夜空連擊','向前連續揮出兩次斬擊。',2],['夜空橫掃','旋身攻擊周圍敵人。',2],['夜空上擊','重擊前方敵人並擊退，使其暫時無法使用護盾與物品。',2],['夜空躍擊','躍起後落地重擊，對範圍內的敵人造成近戰傷害並擊退。',2]]
}
function uniqueGuide(){
  const intro = '十一把武器各有一個被動與一個主動技能，七把近戰武器另有技能列上的四式，冷雷送葬則有五個專屬法術。招式表列出施放效果與冷卻秒數。展開下方數值可查看武器設定，攻擊參數尚未計入材質與角色加成。\n\n'+
    '- **取得**　將主祭品放入[獻祭壇](../sacrifice/)中央，再放入肉類、寶石與材料。每個世界每種武器只能有一把。重複拾取的副本會消失，原件自然消失或掉入虛空後可重新獻祭。\n'+
    '- **強化與轉移**　潛力固定為 SS，可以無限強化，內建詞綴與數值固定。轉入的詞綴數值乘以 10。\n'+
    '- **寶石**　八個插槽只接受褪色的寶石，鑲嵌後按污染品質的五倍效果計算。'
  const weapons = guide('unique').trim().split(/^## /m).slice(1)
  return intro + weapons.map(section=>{
    const [heading,...parts] = section.split('\n### ')
    const name = heading.split('\n')[0].trim()
    const find = prefix => parts.find(p=>p.startsWith(prefix)).split('\n').slice(1).join('\n').trim()
    const [attack,speed,reach,values] = weaponStats[name]
    const stats = (typeof attack==='string' ? attack : '攻擊參數 '+attack+'　·　攻速 '+speed+'　·　攻擊距離加成 +'+reach+' 格')+'\n\n'+
      Object.entries(values).map(([id,value])=>{
        const a = affixes.find(x=>x.id===id)
        const binary = !a.percent && a.min===1 && a.max===1
        return '- '+a.zh+(binary?'':' '+value+(a.percent?'%':''))
      }).join('\n')
    const offering = find('獻祭主祭品').split('需要把')[1].split('放入')[0]
    const skills = parts.filter(p=>/^(被動|主動|白龍的獵爪|食魂|無名的王者|天與罰|基家斯西達|冰晶|記憶解放術|破魔矢|王法|冰雷|七十二變|劍痕效果|餘痕效果)/.test(p)).map(p=>
      p.trim().replace(/^(.+)\n/,'**$1**\n').replace('2.1.0 調整：','').replace(/^訣竅：.*|^冷卻中再次.*|^這是常駐效果.*/gm,'').trim())
    for(const i of [skills.findIndex(x=>x.startsWith('**被動')),skills.findIndex(x=>x.startsWith('**主動'))]){
      if(i>=0) skills[i]=skills[i].replace('**\n','**　圖示：無\n')
    }
    if(name===affixItem('white_dragon_scythe')) skills.splice(1,0,pack['tooltip.savaru_affixes.white_dragon_scythe.passive_l4'])
    const rows = moves[name]?.map(([id,desc,cd],i)=>{
      const image = skillIcon(weaponSpells[name][i])
      const key = 'spell.savaru_affixes.'+id
      return cd==null ? [image,pack[key+'.name'],pack[key+'.description'],desc] : [image,id,desc,cd]
    })
    return '\n\n## '+name+'\n\n**主祭品**　'+icon(offering)+offering+
      '\n\n'+skills.join('\n\n')+'\n\n'+(rows ? '**'+(rows.length===5?'專屬法術':'專屬四式')+'**\n\n'+table(['圖示','招式','效果','冷卻（秒）'],rows) : '')+
      '<details><summary>查看基礎數值與固定詞綴</summary>\n\n'+stats+'\n\n</details>'
  }).join('')
}

const inscriptionGroups = {
  武器異鄉:'blossom blackflash senlingpoison blade_song jingtin_fist heaven_inverted_spear',
  武器秘傳:'truefocus soulbind bafengshen charge sunmoon_corridor starflow azure_wave energy_relay',
  弓箭異鄉:'thunderfire_cannon kagushimei chidori', 弓箭秘傳:'spring_rain hundred_blossoms detonation mimic_arrow distant_thunder',
  法杖異鄉:'chibaku_tensei kirin', 法杖秘傳:'raiun wanci final_echo'
}
const inscriptionList = Object.entries(inscriptionGroups).map(([group,ids])=>
  '## '+group+'銘刻\n\n'+table('銘刻 效果',ids.split(' ').map(id=>[
    inscriptions['inscription.savaru_affixes.'+id],
    Object.entries(inscriptions).filter(([k])=>k.startsWith('inscription_desc.savaru_affixes.'+id+'.'))
      .sort(([a],[b])=>a.localeCompare(b,'en',{numeric:true})).map(([,v])=>v.replace(/^[->]\s*/, '')).join('\n')
  ]))).join('')
const gemEntries = Object.entries(gems).filter(([k])=>k.startsWith('tooltip.savaru_affixes.gem.'))
  .map(([k,v])=>[k.split('.').slice(3),v.replaceAll('%s%%','2%').replace(' +%s','')])
const categories = {weapon:'武器',ranged:'遠程',staff:'法杖',armor:'盔甲',accessory:'飾品',shield:'盾牌'}
const specialItems = {barbadis:'barbadis_crystal',meri:'meri_blade_shard',elven:'elven_soulstone',eternity:'eternity'}
// GemEffects.describe，依 GemSlotType 排列。數值為精雕細琢的寶石，未套用共鳴與束縛。
const gemSlots = ['近戰武器','遠程武器','法杖','頭盔','胸甲','護腿','靴子','盾牌','飾品']
const basicGems = {
  hex_radiance: ["base_damage:0.5","on_hit_damage:2%","all_spell_power:5%","damage_taken_reduction:4%","armor_power:2","resistance_up:3%","attack_speed:4%","cs_crit_damage:1%","cs_crit_damage:1%"],
  welt_wrath: ["weakpoint_damage:5%","damage_to_zombies:15%","spell_crit:2.5%","weakpoint_hit:1%","knockback_resistance:8%","evasion:4%","move_speed:5%","max_health:5%","max_health:5%"],
  ragnarok: ["damage_vs_no_resist:10%","pin_arrow_damage:15%","lightning_fire_spell_damage:20%","rage_power:8%","healing_received:8%","luck:1","jump_height:8%","magic_crit_chance:5%","magic_crit_chance:5%"],
  earth_breath: ["knockback:0.4","arrow_potion_effect:15%","nature_frost_earth_air_spell_damage:20%","special_ore_rate:3%","natural_regen:8%","armor:2","step_height:0.5","all_spell_power:6%","all_spell_power:6%"],
  bol_crystal: ["weakpoint_hit:0.75%","bounce_count:1","arcane_heal_soul_spell_damage:10%","enchantment_effect:8%","health:4","cs_crit_chance:1.5%","affix_effect:2.5%","armor:1","armor:1"],
  azka_remnant: ["res_pen:8%","damage_to_arthropods:15%","spell_haste:2.5%","exp:25%","extra_loot:5%","extra_health:2.5","frost_walker_range:1","attack_damage:2.5%","attack_damage:2.5%"],
}
const gemGrades = {"lifeless":0.0,"faded":0.5,"common":0.75,"crafted":1.0,"vibrant":1.05,"rare":1.1,"clear":1.15,"ancient":1.2,"renowned":1.25,"flawless":1.3,"unprecedented":1.5,"corrupted":2.0}
const basicList = '## 基礎寶石與裝備部位\n\n下表依遊戲內寶石提示列出「精雕細琢的」品質（×1）的單顆效果，尚未計入共鳴、束縛或特殊插槽。其他品質請將數值乘以[品質倍率](#品質與共鳴)。彈射次數與冰霜行者範圍在提示中四捨五入，最低顯示 1。\n\n'+
  Object.entries(basicGems).map(([id,entries])=>{
    const name = affixItem(id)
    return '### '+name+'\n\n'+table('裝備部位 鑲嵌效果',entries.map((entry,i)=>{
      const [key,value] = entry.split(':')
      const label = pack['tooltip.savaru_affixes.gem.label.'+key].replace('Rage Power','狂暴能量')
      return [gemSlots[i],label.replace('%s',value)]
    }))
  }).join('')+
  '近戰武器上的阿茲卡遺骸除了提示列出的抗性穿透，程式還會加 1 點攻擊傷害。諸神黃昏寶石的提示寫「對無抗性目標增傷」，裝備屬性則直接加成攻擊傷害，裝多顆時加成相加。兩者的實際傷害尚未在遊戲內測量。\n\n'
const gemList = basicList+'## 特殊寶石與飾品效果\n\n'+table('寶石 部位 效果',gemEntries.flatMap(([[type,id,slot],v])=>{
  if(type==='special') return [[icon(affixItem(specialItems[id]))+affixItem(specialItems[id]),categories[slot] || (slot==='melee'?'近戰武器':'通用'),v]]
  return []
}))+'## 寶石來源\n\n'+gemEntries.filter(([[type]])=>/^obtain_(aggregate|boss|hostile)$/.test(type)).map(([,v])=>'- '+v.replace(/^• /,'')).join('\n')+
  '\n\n## 品質與共鳴\n\n'+table('品質 倍率',Object.entries(gemGrades).map(([key,v])=>[pack['tooltip.savaru_affixes.gem.rarity.'+key],'×'+v]))+
  '\n\n'+gemEntries.filter(([[type]])=>/_bonus$|^corrupted_penalty$|^restricted_once$/.test(type)).map(([,v])=>'- '+v).join('\n')
const changes = read('affix-latest-changes.md').replace('唯一（獨一無二）','獨一無二').replaceAll('唯一裝備','獨一無二裝備').split(/\r?\n/).slice(1)

const rarityName = k => ({優良:'罕見',超越:'超乎想像',唯一:'獨一無二'})[k] || k
const rarities = Object.entries(r.valueMultiplierByRarity)
const name = id => affixes.find(x=>x.id===id)?.zh || pack['affix.savaru_affixes.'+id] || id
const overviewText = '正式版 v3.3.4 · 詞綴學 3.16.18。一般裝備先依部位選出可抽取的詞綴，再依權重抽取。重複、互斥或不符合條件的詞綴會被排除，實際條數可能少於下表。獨一無二裝備使用固定詞綴。\n\n'+
  table('稀有度 詞綴條數 數值倍率',rarities.map(([k,v])=>[rarityName(k),r.affixCountByRarity[k],'×'+v]))+
  '## 潛力與數值\n\n有潛力的裝備先將詞綴基礎上限乘以類別倍率，接著乘以稀有度倍率，再按下表抽取實際比例。最大生命值傷害與群毒在奇異以下不乘稀有度倍率。固定效果不抽取潛力比例。\n\n'+
  table('潛力 上限的百分比',[['F','0～10%'],['E','0～20%'],['D','0～30%'],['C','25～50%'],['B','40～60%'],['A','65～85%'],['S','80～90%'],['SS','90～100%'],['SSS','100%']])+
  '例如神話武器的弱點命中率上限為 10%，A 潛力抽到的數值介於 6.5% 與 8.5% 之間。法力上限詞綴另有單條限制，固定值最多 50，百分比最多 30%。\n\n'+
  '## 類別倍率\n\n'+table('詞綴 類別 倍率',Object.entries(r.categoryScale).flatMap(([id,scales])=>Object.entries(scales).map(([k,v])=>[id==='vulnerabilityGroup'?'易傷系列':name(id),k,'×'+v])))+
  '## 裝備調整\n\n'+changes.slice(6,10).join('\n')+'\n- 舊裝備讀取時會移除'+r.removedAffixes.map(name).join('、')+'。\n\n## 詞綴列表\n\n'+Object.entries(categories).map(([id,label])=>'['+label+'](./'+id+'/)' ).join(' · ')
const tools = [
  ['鐵砧','enhancement','強化裝備，也可用解構石登記或刻入詞綴。'],
  ['解構石','identification','從來源裝備登記一條隨機詞綴。'],
  ['灌注台','infusion','將模具、裝備和材料依序放入三個槽位。'],
  ['灌注模具','infusion','放入灌注台左槽。'],
  ['破咒石','infusion','放入右槽，選擇要移除的負面詞綴。'],
  ['銘刻之証','inscriptions','用來在符合類型的裝備上鑲嵌銘刻。'],
  ['獻祭壇','sacrifice','放入主祭品與供品，進行獻祭。'],
  ['建構魔方','enhancement','設計專屬裝備的外觀與類型。'],
  ['構造解析台','enhancement','解析材料，提升專屬裝備。'],
  ['超越改裝台','enhancement','改裝專屬裝備的技能、銘刻或類別。']
]
page('affixology/index','機制總覽',0,overviewText+'\n\n## 工具與工作方塊\n\n'+table('名稱 用途',tools.map(([label,path,use])=>[icon(label)+'['+label+'](./'+path+'/)',use])))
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
  return a.desc.replace(/[，；]需[^（）]*模組/g,'').replace(/[，；]需 Savaru's Mana[^）]*/g,'').replace('More RPG Classes ','').replace(' mana','法力').replace(/^（(.*)）$/,'$1')
}
// 正式版 3.16.18 AffixHelper.rollAffixes 與 AffixRules.filterPool，依可抽取的裝備分組。
const pools = [
  ['weapon ranged', 'crit_chance crit_damage'],
  ['weapon', 'lifesteal true_damage armor_pen_flat armor_pen_pct wither weakness frailty overheal durability_bonus durability_nocost armor_steal res_pen_flat res_pen_pct max_hp_pct cur_hp_pct execute_flat execute_pct attack_speed burn arcblade berserk greedlife wenwu thorn_cleaver armor_trailblazer true_sword poison_aoe mana_blade mana_on_hit mana_burst weapon_multistrike_chance weapon_multistrike_count weapon_multistrike_damage'],
  ['ranged', 'magic_arrow piercing_path draw_speed lifeshot hunter_mark luminous_arrow finisher_shot ricochet pin_arrow reserve'],
  ['armor', 'armor_protection_flat armor_protection_pct armor_toughness_flat armor_toughness_pct armor_hardened armor_bulletproof armor_fire_resist armor_adapt_dmg armor_adapt_dur armor_adapt_lvl armor_heavy armor_warrior armor_berserker_crit_chance armor_berserker_crit_dmg armor_cs_crit_chance_pct armor_cs_crit_chance_flat armor_cs_crit_dmg armor_saint_flat armor_saint_pct armor_grace armor_regen_flat armor_regen_pct armor_limiter_flat armor_limiter_pct armor_chest_thorns armor_chest_flame_steel armor_chest_charged_burst armor_chest_shield armor_spell_power armor_spell_crit_chance armor_spell_crit_damage armor_spell_resistance armor_spell_nature armor_spell_arcane armor_spell_fire armor_spell_frost armor_spell_lightning armor_spell_soul armor_spell_earth armor_spell_air armor_ranged_damage armor_roll_count armor_roll_recharge armor_evasion armor_mrpg_rage armor_mrpg_air_fuse armor_mrpg_arcane_fuse armor_mrpg_earth_fuse armor_mrpg_fire_fuse armor_mrpg_frost_fuse armor_mrpg_healing_fuse armor_mrpg_dmg_reflect armor_mrpg_lifesteal armor_mrpg_spell_vampire armor_wtrpg_aard armor_wtrpg_axii armor_wtrpg_igni armor_wtrpg_sign armor_wtrpg_quen armor_wtrpg_yrden armor_wtrpg_adrenaline armor_spell_blood armor_spell_holy armor_spell_shadow armor_spell_unholy armor_spell_water armor_roll_distance armor_mana_damage_reduction armor_mind_over_matter armor_mindbarrier armor_esa_physique armor_esa_finesse armor_esa_attunement armor_esa_defiance armor_esa_glancing_blow armor_esa_spell_suppression armor_esa_serenity armor_esa_reabsorption armor_esa_recoup armor_esa_recoup_absorb armor_esa_reabsorb_cap magic_blood magic_explosion magic_skates'],
  ['weapon ranged staff shield armor accessory', 'mana_flat mana_pct spell_cooldown_pct mana_cost_pct rune_scholar rune_apprentice non_equivalent mana_regen_pct'],
  ['staff', 'staff_spell_damage_pct staff_armor_pen_flat staff_armor_pen_pct staff_crit_chance staff_crit_damage staff_nature_damage staff_arcane_damage staff_fire_damage staff_frost_damage staff_lightning_damage staff_soul_damage staff_earth_damage staff_air_damage staff_holy_damage staff_water_damage staff_healing_bonus staff_magic_overflow staff_spell_leech staff_burst staff_demon_whisper append_strike weapon_pierce_chance weapon_chain_lightning_chance weapon_chain_lightning_count weapon_frost_nova_chance weapon_fire_tornado_chance weapon_arcane_rupture_chance weapon_arcane_rupture_damage weapon_soul_link_chance weapon_soul_link_damage weapon_mrpg_bleeding_chance weapon_mrpg_burning_chance weapon_mrpg_freeze_chance weapon_mrpg_poison_chance weapon_mrpg_stagger_chance weapon_mrpg_stun_chance'],
  ['weapon ranged staff armor accessory', 'vulnerability vulnerability_armor vulnerability_spell_chance'],
  ['weapon ranged staff', 'vulnerability_spell_crit_damage vulnerability_damage'],
  ['accessory', 'accessory_protection_flat accessory_protection_pct accessory_toughness_flat accessory_toughness_pct accessory_warrior accessory_berserker_crit_chance accessory_berserker_crit_dmg accessory_hardened accessory_bulletproof accessory_fire_resist accessory_heavy accessory_wtrpg_aard accessory_wtrpg_axii accessory_wtrpg_igni accessory_wtrpg_sign accessory_wtrpg_quen accessory_wtrpg_yrden accessory_wtrpg_adrenaline'],
  ['shield', 'shield_saint_flat shield_saint_pct shield_grace shield_regen_flat shield_regen_pct'],
].map(([classes,ids])=>[classes.split(' '),new Set(ids.split(' '))])
for(const [idx,[id,label]] of Object.entries(categories).entries()){
  const allowed = pools.filter(([classes])=>classes.includes(id)).map(([,ids])=>ids)
  const rows = affixes.filter(a=>allowed.some(ids=>ids.has(a.id))).map(a=>{
    const notes = []
    if(a.mythicOnly) notes.push('神話以上')
    if(a.id.startsWith('armor_chest_')) notes.push('胸甲專屬')
    const scale = a.id.startsWith('vulnerability') ? (id==='armor'?1.5:id==='accessory'?0.5:1) :
      id==='accessory' && a.id==='spell_cooldown_pct' ? 0.5 : 1
    const cap = a.max*scale
    const fixed = r.fixedOnNormalRarities.includes(a.id)
    const display = v => num(Math.min(v,a.id==='mana_flat'?50:a.id==='mana_pct'?30:a.id==='draw_speed'?1:Infinity))+(a.id==='draw_speed'?' 秒':a.percent?'%':'')
    const bands = rarities.filter(([k])=>k!=='唯一'&&(!a.mythicOnly||['神話','超越','無與倫比','奇異'].includes(k))).map(([k,v])=>
      rarityName(k)+' '+display(cap*(fixed&&k!=='奇異'?1:v)))
    const title = a.zh.replace(/（(?:提升攻速|2秒|傷害轉為|半血|HP≥|每條附魔).*$/,'')
    const detail = a.min===1 && a.max===1 && !a.percent ? '' : '<details><summary>各稀有度上限</summary>'+bands.join('<br>')+'</details>'
    return '<div class="affix" data-affix="'+a.id+'"><strong>'+title+'</strong><p>'+describe(a)+'</p><small>'+(detail?'神話上限 '+display(cap):'固定效果')+'　·　權重 '+a.weight+'</small>'+(notes.length?'<p>'+notes.join('；')+'</p>':'')+detail+'</div>'
  })
  page('affixology/'+id,label+'詞綴列表',30+idx,'列出此類裝備可抽取的詞綴。上限已計入裝備類別，實際數值依[潛力比例](../)抽取。法力上限詞綴先抽取再套用單條限制。權重越高，在同一批候選詞綴中越容易抽到。獨一無二裝備使用固定詞綴。\n\n<div class="affixes">\n'+rows.join('\n')+'\n</div>\n\n'+(id==='shield'?'## 特殊盾牌詞綴：'+earthKing.zh+'\n\n**'+earthKing.effectZh+'**\n\n- '+earthKing.rules.join('\n- '):''))
}
const entries = 'affix-guidebook/entries/'
function guide(folder) {
  return readdirSync('_sources/'+entries+folder).filter(f=>f.endsWith('.json')).map(f=>JSON.parse(read(entries+folder+'/'+f))).sort((a,b)=>a.sortnum-b.sortnum).map(entry=>{
    if(['所有銘刻一覽','強化石'].includes(entry.name)) return ''
    const pages = entry.pages.filter(p=>p.text && !['法杖寶石屬性','飾品寶石補充'].includes(p.title)).map(p=>{
      let text = p.text.replace(/§[0-9a-fk-or]/gi,'').replaceAll('\\n','\n').replace(/\$\(br2?\)/g,'\n\n').replaceAll('$(li)','\n- ').replace(/\$\([^)]*\)/g,'').replaceAll('<','&lt;').replaceAll('>','&gt;').replace('每次解析固定有 70% 失敗率','解析基本失敗率為 70%').replaceAll('催化欄','催化槽')
      text = text.replace('法杖寶石會直接掛上屬性修飾符','鑲嵌在法杖上時，以下寶石直接提高對應屬性').replace('飾品寶石也會吃到法術屬性','鑲嵌在飾品上時，各寶石提供以下加成').replace('造成巨額爆炸傷害','造成 1,500 點爆炸傷害').replace('5%轉化','5% 轉化').replace('最大生命 1% + 攻擊 × 2','目標最大生命 1% + 自身最大生命 2%').replace('若標記範圍內','若 3 格內').replaceAll('-&gt;','→')
        .replace('（未鑑定裝備無法強化）','').replaceAll('已鑑定且','').replaceAll('已鑑定','')
        .replace('先完成鑑定、強化與寶石','先強化裝備並鑲嵌寶石').replace('在鑑定、重鑄','在取得、重鑄')
        .replace(/^- 裝備已經鑑定。$/gm,'').replaceAll('未鑑定裝備','裝備').replace('拿到後仍需用鑑定流程揭露詞綴；','')
        .replace(/^(?:本章介紹|這讓模組非常|若模組包中有對應|灰燼不是單純).*$/gm,'').replace('（見下頁）','').replace('下一頁會提供三種選擇','接著選擇改裝類別').replace('3.0.0 新增以玩家自製武器為核心的專屬裝備路線。','使用建構魔方設計武器，再到構造解析台解析材料。')
      return (p.title&&p.title!==entry.name?'### '+p.title+'\n\n':'')+text.trim()
    })
    return pages.length?('## '+entry.name+'\n\n'+pages.join('\n\n'))
      .replace('3.0.0 總覽','自製武器').replaceAll('精熟值','精熟度').replaceAll('唯一武器','獨一無二武器').replaceAll('超越強化石','超越的強化石').replaceAll('墮落品質','污染品質').replaceAll('褪色寶石','褪色的寶石')
      .replace(/(?<!羅亞歐金斯的)天空劍/g,'羅亞歐金斯的天空劍'):''
  }).join('\n\n')
}
const topics = [
 ['identification','裝備與解構石',[],'伺服器會自動鑑定裝備。取得裝備後，直接查看稀有度與詞綴，再決定要[強化](../enhancement/)或保留詞綴。\n\n## 解構石\n\n1. 在鐵砧放入來源裝備與解構石，隨機登記一條詞綴。\n2. 查看解構石上標示的詞綴與適用部位，選擇相同類型、對應部位的目標裝備。\n3. 把目標裝備與已登記的解構石放上鐵砧，確認輸出結果後再取出。\n\n若無法刻入，先檢查目標裝備是否已有相同詞綴，再確認[轉移上限與束縛](../transfer/)。'],
 ['enhancement','強化與構造解析台',['enhancement','construction'],changes[5].replace('催化欄','催化槽')],
 ['infusion','灌注',['infusion']],
 ['transfer','轉移',[],['在鐵砧上用[解構石](../identification/)登記來源裝備的隨機詞綴，再刻入對應部位的同類裝備。操作前先檢查目標裝備的束縛與剩餘欄位。\n',changes[1],changes[3],'- 鑲嵌束縛：'+pack['binding.savaru_affixes.socketing.desc'],'- 轉移束縛：'+pack['binding.savaru_affixes.transfer.desc'],changes[4]].join('\n')],
 ['wing','奇異與添翼',[],'在灌注台依序放入灌注模具、複製品與強化石。超越的強化石也能用於添翼。一般強化的成功率不代表添翼成功率。\n\n'+wingRules+'\n\n[添翼效果列表](../wing-effects/)'],
 ['inscriptions','銘刻',[],guide('inscriptions')+'\n\n'+inscriptionList],['gems','寶石',['gems'],gemList],
 ['overflow','溢流',[],changes[2]+'\n\n以爆擊溢流・攻擊為例，物理爆擊率 110% 時，超出的 10 個百分點可換成 10 點攻擊傷害。下表已計入法術爆擊的倍率。\n\n'+overflowTable],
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
topics.forEach(([id,title,folders,lead=''],i)=>{
  const body = [lead,...folders.map(guide)].join('\n\n')
    .replace(/^(#{2,3} )(.+)$/gm,(_,prefix,label)=>prefix+icon(label.split('：').at(-1))+label)
    .replace('新道具「強化成功券」',icon('強化成功券')+'強化成功券')
    .replace('製作銘刻之証：',icon('銘刻之証')+'製作銘刻之証：')
  page('affixology/'+id,title,i+1,body)
})
