---
title: 忍者
description: "Savaru IV 忍者屬於近戰職業，以暗影步接近敵人，用匕首偷襲後消失。查閱各階技能、冷卻時間與職業裝備。"
sidebar:
  order: 8
---

忍者屬於近戰職業，以暗影步接近敵人，用匕首偷襲後消失。主要加成包括暴擊傷害+45%、攻擊速度+10%、真實傷害+5%。

## 職業加成

| 屬性 | 數值 | 疊加方式 |
| --- | --- | --- |
| 暴擊傷害 | +45% | 按基礎值加算 |
| 攻擊速度 | +10% | 按基礎值加算 |
| 真實傷害 | +5% | 按基礎值加算 |
| 翻滾冷卻 | +120% | 按基礎值加算 |
| 翻滾距離 | +25% | 按基礎值加算 |
| 盔甲穿透 | +20% | 按基礎值加算 |

## 職業裝備

依裝備標籤（#）、模組（@）或物品識別碼判定，星號可匹配多個名稱。

- 忍者專屬分類 `#rogues:loot_affiliation/rogue`

## 特殊公式

- 戰士、聖光騎士、野蠻人、忍者、拳王、功夫宗師、黑武士、獵魔巫師、吟遊詩人：手持武器時，攻擊距離 +3 格。
- 戰士、聖光騎士、野蠻人、忍者、拳王、功夫宗師、黑武士、獵魔巫師、吟遊詩人：每次近戰攻擊會對周圍 3.5 格內沒打到的敵人造成 50% 傷害，最多 8 隻。一次打中多個目標時，傷害不會降低。
- 忍者：翻滾次數 +3，可連續跳躍 5 次（地面 1 次加空中 4 次）。使用技能後，下一次造成的傷害提升 1250%（13.5 倍）並成為真實傷害，被動觸發的效果不會啟動。
- 忍者：其他模組的匕首與三叉刺（例如鐵製匕首、鐵三叉刺、貪婪匕首）由忍者使用時，也享有職業加成。

## 技能

從[天賦](../../growth/)學習職業技能。跨職學習會成為散人，無法學習大招。展開「等級與數值」查看學習成本與冷卻。係數依技能設定分項列出，實際傷害還會受到天賦、爆擊與目標減傷影響。

### 階級 1

| 圖示 | 技能名 | 效果與數值 |
| --- | --- | --- |
| <img class="skill-icon" src="/savaru-site/skills/extraspellattributes/sneak_attack.png" alt="" loading="lazy" /> | 偷襲 | **主動**　以精準的近戰攻擊打擊敵人，造成 4.6 倍傷害。若你處於隱蔽效果（隱形、消失……）之下，會消耗隱蔽以保證暴擊。若攻擊同時自然暴擊，則無視盔甲。<br>傷害 物理近戰 ×4.6<details><summary>等級與數值</summary>最高等級 5<br>學習點數 1<br>每級威力 +10%<br>冷卻 6 秒<br>學派 物理近戰<br>範圍 4</details> |

### 階級 2

| 圖示 | 技能名 | 效果與數值 |
| --- | --- | --- |
| <img class="skill-icon" src="/savaru-site/skills/rogues/slice_and_dice.png" alt="" loading="lazy" /> | 切割 | **主動**　進入戰鬥姿態，期間每次攻擊給予 15% 傷害加成，可堆疊9層。<details><summary>等級與數值</summary>最高等級 5<br>學習點數 1<br>每級威力 +10%<br>部分數值未確認<br>冷卻 15 秒<br>消耗條件 魔力 20<br>學派 物理近戰<br>切割（增幅 1）</details> |
| <img class="skill-icon" src="/savaru-site/skills/rogues/shock_powder.png" alt="" loading="lazy" /> | 眩暈粉 | **主動**　眩暈周圍的敵人2秒。<details><summary>等級與數值</summary>最高等級 5<br>學習點數 1<br>每級威力 +10%<br>冷卻 16 秒<br>消耗條件 魔力 20<br>學派 物理近戰<br>眩暈 2 秒<br>範圍 5</details> |

### 階級 3

| 圖示 | 技能名 | 效果與數值 |
| --- | --- | --- |
| <img class="skill-icon" src="/savaru-site/skills/rogues/bear_trap.png" alt="" loading="lazy" /> | 捕熊夾 | **主動**　在你周圍佈置3個陷阱，持續20秒。第一個踏入陷阱的敵人會觸發陷阱，受到雙持近戰 ×1點傷害並被困住3秒。<details><summary>等級與數值</summary>最高等級 5<br>學習點數 1<br>每級威力 +10%<br>冷卻 15 秒<br>消耗條件 魔力 40<br>學派 雙持近戰<br>受困 3 秒</details> |
| <img class="skill-icon" src="/savaru-site/skills/rogues/shadow_step.png" alt="" loading="lazy" /> | 暗影步 | **主動**　如同暗影般瞬移到目標身後。<details><summary>等級與數值</summary>最高等級 5<br>學習點數 1<br>每級威力 +10%<br>冷卻 5 秒<br>消耗條件 魔力 20<br>學派 物理近戰<br>暗影步 1.5 秒<br>範圍 15</details> |

### 階級 4

| 圖示 | 技能名 | 效果與數值 |
| --- | --- | --- |
| <img class="skill-icon" src="/savaru-site/skills/rogues/mutilate.png" alt="" loading="lazy" /> | 殘害 | **主動**　用兩隻手手持的武器撕碎你面前的一切，造成 13.5 倍武器傷害。攻擊時，兩隻手手持的造成的傷害會疊加。<br>武器傷害 ×13.5<details><summary>等級與數值</summary>最高等級 1<br>學習點數 50<br>每級威力 +10%<br>冷卻 12 秒<br>消耗條件 魔力 20<br>學派 雙持近戰</details> |
| <img class="skill-icon" src="/savaru-site/skills/rogues/vanish.png" alt="" loading="lazy" /> | 消失 | **主動**　進入潛行狀態8秒，互動或受到傷害時效果消失。<details><summary>等級與數值</summary>最高等級 1<br>學習點數 50<br>每級威力 +10%<br>冷卻 30 秒<br>消耗條件 魔力 20<br>學派 物理近戰<br>潛行 8 秒</details> |

### 階級 5

| 圖示 | 技能名 | 效果與數值 |
| --- | --- | --- |
| <img class="skill-icon" src="/savaru-site/skills/lne_rogues/dancing_dagger.png" alt="" loading="lazy" /> | 舞動匕首 | **主動**　擲出一把在敵人之間彈射的匕首，造成物理近戰 ×3.7 點傷害，並施加重創 5 秒。<details><summary>等級與數值</summary>最高等級 1<br>學習點數 50<br>每級威力 +10%<br>冷卻 15 秒<br>消耗條件 魔力 48<br>學派 物理近戰<br>重傷 5 秒<br>範圍 26</details> |
