---
title: 戰士
description: "Savaru IV 戰士屬於近戰職業，投擲武器破甲，再以衝鋒接近目標。查閱各階技能、冷卻時間與職業裝備。"
sidebar:
  order: 1
---

戰士屬於近戰職業，投擲武器破甲，再以衝鋒接近目標。主要加成包括攻擊傷害+2、弱點傷害+35%、弱點命中率+15%。

## 職業加成

| 屬性 | 數值 | 疊加方式 |
| --- | --- | --- |
| 攻擊傷害 | +2 | 固定加算 |
| 弱點傷害 | +35% | 按基礎值加算 |
| 弱點命中率 | +15% | 按基礎值加算 |
| 盔甲強度 | +10% | 按基礎值加算 |
| 橫掃傷害率 | +75% | 按基礎值加算 |
| 抗性 | +75% | 最終乘算 |
| 反傷 | +400% | 按基礎值加算 |

## 職業裝備

依裝備標籤（#）、模組（@）或物品識別碼判定，星號可匹配多個名稱。

- 戰士專屬分類 `#rogues:loot_affiliation/warrior`

## 特殊公式

- 戰士「挫志怒吼」：傷害再 × max(1, 0.3 × 弱點傷害倍率)；「致死打擊」：武器傷害 3.7 倍，再 × max(1, 1.2 × 弱點傷害倍率)。弱點傷害 1240% 即倍率 12.4。沒有弱點傷害時不會變低。
- 戰士、聖光騎士、野蠻人、忍者、拳王、功夫宗師、黑武士、獵魔巫師、吟遊詩人：手持武器時，攻擊距離 +3 格。
- 戰士、聖光騎士、野蠻人、忍者、拳王、功夫宗師、黑武士、獵魔巫師、吟遊詩人：每次近戰攻擊會對周圍 3.5 格內沒打到的敵人造成 50% 傷害，最多 8 隻。一次打中多個目標時，傷害不會降低。
- 戰士「劍氣」：每次攻擊命中都會放出劍氣，貫穿前方 10 格內的敵人。

## 技能

從[天賦](../../growth/)學習職業技能。跨職學習會成為散人，無法學習大招。展開「等級與數值」查看學習成本與冷卻。係數依技能設定分項列出，實際傷害還會受到天賦、爆擊與目標減傷影響。

### 階級 2

| 圖示 | 技能名 | 效果與數值 |
| --- | --- | --- |
| <img class="skill-icon" src="/savaru-site/skills/rogues/throw.png" alt="" loading="lazy" /> | 碎裂投擲 | **主動**　投擲武器攻擊目標，造成物理近戰 ×1.4點傷害，並降低其盔甲，持續8秒。施法越久，投擲傷害越高，範圍更遠。<details><summary>等級與數值</summary>最高等級 5<br>學習點數 1<br>每級威力 +10%<br>部分數值未確認<br>冷卻 8 秒<br>消耗條件 魔力 40<br>學派 物理近戰<br>碎甲 8 秒<br>範圍 12</details> |
| <img class="skill-icon" src="/savaru-site/skills/rogues/throw_net.png" alt="" loading="lazy" /> | 撒網 | **主動**　投擲一張加重的網，造成物理近戰 ×0.1點傷害，並將目標固定在原地3秒。施法時間越長，網落地的力度越大，飛得越遠。<details><summary>等級與數值</summary>最高等級 5<br>學習點數 1<br>每級威力 +10%<br>冷卻 12 秒<br>消耗條件 魔力 20<br>學派 物理近戰<br>被捕獲 3 秒<br>範圍 10</details> |
| <img class="skill-icon" src="/savaru-site/skills/savaru_growthology/warrior_cleave.png" alt="" loading="lazy" /> | 切割 | **主動**　旋身橫掃，對周圍的敵人造成物理近戰 ×12 點傷害。<details><summary>等級與數值</summary>最高等級 5<br>學習點數 1<br>每級威力 +20%<br>冷卻 5 秒<br>消耗條件 魔力 40<br>學派 物理近戰</details> |
| <img class="skill-icon" src="/savaru-site/skills/savaru_growthology/warrior_ground_slam.png" alt="" loading="lazy" /> | 撼地重擊 | **主動**　重擊地面，對範圍內的敵人造成物理近戰 ×14 點傷害。<details><summary>等級與數值</summary>最高等級 5<br>學習點數 1<br>每級威力 +20%<br>冷卻 8 秒<br>消耗條件 魔力 60<br>學派 物理近戰</details> |

### 階級 3

| 圖示 | 技能名 | 效果與數值 |
| --- | --- | --- |
| <img class="skill-icon" src="/savaru-site/skills/rogues/charge.png" alt="" loading="lazy" /> | 衝鋒 | **主動**　提升移速和擊退抗性，持續2秒<details><summary>等級與數值</summary>最高等級 5<br>學習點數 1<br>每級威力 +10%<br>冷卻 12 秒<br>消耗條件 魔力 20<br>學派 物理近戰<br>衝鋒 2 秒</details> |
| <img class="skill-icon" src="/savaru-site/skills/rogues/shout.png" alt="" loading="lazy" /> | 挫志怒吼 | **主動**　向附近敵人發出怒吼，降低其攻擊傷害，持續8秒，並造成少量傷害。<br>傷害 物理近戰 ×0.2<details><summary>等級與數值</summary>最高等級 5<br>學習點數 1<br>每級威力 +10%<br>部分數值未確認<br>冷卻 12 秒<br>消耗條件 魔力 20<br>學派 物理近戰<br>挫志 8 秒（增幅 1）<br>範圍 12</details> |
| <img class="skill-icon" src="/savaru-site/skills/savaru_growthology/warrior_whirlwind.png" alt="" loading="lazy" /> | 旋風斬 | **主動**　按住持續旋轉，每秒對周圍的敵人造成物理近戰 ×9 點傷害。<details><summary>等級與數值</summary>最高等級 5<br>學習點數 1<br>每級威力 +20%<br>冷卻 15 秒<br>消耗條件 魔力 48<br>學派 物理近戰</details> |

### 階級 4

| 圖示 | 技能名 | 效果與數值 |
| --- | --- | --- |
| <img class="skill-icon" src="/savaru-site/skills/rogues/mortal_strike.png" alt="" loading="lazy" /> | 致死打擊 | **主動**　造成武器傷害並使目標流血，弱點傷害加成見特殊公式。<br>武器傷害 ×3.7<details><summary>等級與數值</summary>最高等級 1<br>學習點數 50<br>每級威力 +10%<br>冷卻 15 秒<br>消耗條件 魔力 20<br>學派 物理近戰<br>流血 6 秒（增幅 1）</details> |
| <img class="skill-icon" src="/savaru-site/skills/rogues/last_stand.png" alt="" loading="lazy" /> | 背水一戰 | **主動**　施法時站在原地，效果每疊加一層，你的最大生命值和擊退抗性都會增加，在4層時，增幅最高可達+100%。<br>治療 生命法術強度 ×0.32<details><summary>等級與數值</summary>最高等級 1<br>學習點數 50<br>每級威力 +10%<br>部分數值未確認<br>冷卻 60 秒<br>消耗條件 魔力 20<br>學派 生命法術強度<br>背水一戰（增幅 1）</details> |

### 階級 5

| 圖示 | 技能名 | 效果與數值 |
| --- | --- | --- |
| <img class="skill-icon" src="/savaru-site/skills/lne_rogues/second_wind.png" alt="" loading="lazy" /> | 第二口氣 | **主動**　持續 12.5 秒，每 2 秒回復部分已損失的生命，並依最大生命獲得傷害吸收。<details><summary>等級與數值</summary>最高等級 1<br>學習點數 50<br>每級威力 +10%<br>部分數值未確認<br>冷卻 30 秒<br>消耗條件 魔力 20<br>學派 物理近戰<br>第二口氣 12.5 秒</details> |
