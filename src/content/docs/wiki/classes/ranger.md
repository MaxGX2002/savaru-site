---
title: 遊俠
description: "Savaru IV 遊俠屬於遠程職業，以箭矢標記敵人，也能召喚靈狼作戰。查閱各階技能、冷卻時間與職業裝備。"
sidebar:
  order: 2
---

遊俠屬於遠程職業，以箭矢標記敵人，也能召喚靈狼作戰。主要加成包括遠端傷害+2、箭矢速度+75%、實體互動距離+2。

## 職業加成

| 屬性 | 數值 | 疊加方式 |
| --- | --- | --- |
| 遠端傷害 | +2 | 固定加算 |
| 箭矢速度 | +75% | 按基礎值加算 |
| 實體互動距離 | +2 | 固定加算 |
| 方塊互動距離 | +15% | 按基礎值加算 |
| 額外翻滾次數 | +1 | 固定加算 |

## 職業裝備

依裝備標籤（#）、模組（@）或物品識別碼判定，星號可匹配多個名稱。

- 遊俠專屬分類 `#archers:loot_affiliation/archer`
- 識別碼以 bow 結尾的裝備 `*bow`

## 特殊公式

- 遊俠「靈魂狼群」：狼的數量 = 2 + 每 100 點遠程傷害多 1 隻，最多 10 隻。
- 遊俠「劍雨」（公式稱「箭雨」）：額外箭數 = 20 + 每 100 點遠程傷害多 1 支，最多 60 支。

## 技能

從[天賦](../../growth/)學習職業技能。跨職學習會成為散人，無法學習大招。展開「等級與數值」查看學習成本與冷卻。係數依技能設定分項列出，實際傷害還會受到天賦、爆擊與目標減傷影響。

### 階級 2

| 圖示 | 技能名 | 效果與數值 |
| --- | --- | --- |
| <img class="skill-icon" src="/savaru-site/skills/archers/power_shot.png" alt="" loading="lazy" /> | 強勁射擊 | **主動**　你的下2支箭會對目標施加12秒的獵人標記效果，使其受到的傷害增加，可堆疊2層。<details><summary>等級與數值</summary>最高等級 5<br>學習點數 1<br>每級威力 +10%<br>部分數值未確認<br>冷卻 8 秒<br>學派 物理遠程<br>獵人標記 12 秒（增幅 1）<br>無視無敵時間</details> |
| <img class="skill-icon" src="/savaru-site/skills/archers/entangling_roots.png" alt="" loading="lazy" /> | 糾纏根鬚 | **主動**　在周圍召喚持續 8 秒的根鬚，使範圍內的敵人減速。<details><summary>等級與數值</summary>最高等級 5<br>學習點數 1<br>每級威力 +10%<br>冷卻 18 秒<br>消耗條件 疲勞 0.2<br>學派 物理近戰<br>糾纏根鬚 1 秒</details> |

### 階級 3

| 圖示 | 技能名 | 效果與數值 |
| --- | --- | --- |
| <img class="skill-icon" src="/savaru-site/skills/archers/barrage.png" alt="" loading="lazy" /> | 連箭射擊 | **主動**　快速地連續發射多支箭。<br>箭矢傷害 ×1.15<details><summary>等級與數值</summary>最高等級 5<br>學習點數 1<br>每級威力 +10%<br>冷卻 5 秒<br>消耗條件 箭矢（不消耗）<br>學派 物理遠程<br>無視無敵時間</details> |
| <img class="skill-icon" src="/savaru-site/skills/archers/spirit_wolf.png" alt="" loading="lazy" /> | 靈魂狼群 | **主動**　召喚一群靈狼，共2～10隻，為你作戰30秒，攻擊力受遠端傷害影響。<br>靈狼攻擊力額外增加 遠程傷害 ×4.75<details><summary>等級與數值</summary>最高等級 5<br>學習點數 1<br>每級威力 +10%<br>冷卻 45 秒<br>學派 物理遠程<br>召喚靈狼<br>範圍 16</details> |

### 階級 4

| 圖示 | 技能名 | 效果與數值 |
| --- | --- | --- |
| <img class="skill-icon" src="/savaru-site/skills/archers/rain_of_arrows.png" alt="" loading="lazy" /> | 劍雨 | **主動**　在目標區域傾瀉劍雨，持續5秒，每支箭對1.5方塊範圍內造成物理遠程 ×0.92傷害。<details><summary>等級與數值</summary>最高等級 1<br>學習點數 50<br>每級威力 +10%<br>冷卻 8 秒<br>學派 物理遠程<br>範圍 32</details> |
| <img class="skill-icon" src="/savaru-site/skills/archers/magic_arrow.png" alt="" loading="lazy" /> | 魔法箭 | **主動**　射出一支魔法箭，穿透路徑上的所有敵人，對每個目標造成物理遠程 ×1.8傷害。施法越久，造成的傷害更高，魔法箭飛行得更遠。<details><summary>等級與數值</summary>最高等級 1<br>學習點數 50<br>每級威力 +10%<br>冷卻 8 秒<br>消耗條件 箭矢<br>學派 物理遠程<br>範圍 16</details> |

### 階級 5

| 圖示 | 技能名 | 效果與數值 |
| --- | --- | --- |
| <img class="skill-icon" src="/savaru-site/skills/lne_archers/rangers_focus.png" alt="" loading="lazy" /> | 遊俠的專注 | **主動**　站定蓄力後施放，強化遠程射擊，箭矢命中時會產生魔法傷害區域。持續 12 秒，蓄力越久效果越強。<br>傷害 物理遠程 ×0.95<details><summary>等級與數值</summary>最高等級 1<br>學習點數 50<br>每級威力 +10%<br>部分數值未確認<br>冷卻 33 秒<br>消耗條件 疲勞 0.5<br>學派 物理遠程<br>無視無敵時間</details> |
