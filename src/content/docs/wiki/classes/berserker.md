---
title: 野蠻人
description: "Savaru IV 野蠻人屬於近戰職業，以擒拿拉近距離，接續怒氣與鮮血攻擊。查閱各階技能、冷卻時間與職業裝備。"
sidebar:
  order: 6
---

野蠻人屬於近戰職業，以擒拿拉近距離，接續怒氣與鮮血攻擊。主要加成包括暴擊傷害+170%、憤怒之力+100%、流血率+10%。

## 職業加成

| 屬性 | 數值 | 疊加方式 |
| --- | --- | --- |
| 暴擊傷害 | +170% | 按基礎值加算 |
| 憤怒之力 | +100% | 按基礎值加算 |
| 流血率 | +10% | 按基礎值加算 |
| 吸血 | +5% | 按基礎值加算 |
| 盔甲穿透 | +20% | 按基礎值加算 |

## 屬性轉換

| 來源 | 目標 | 比例 | 計算方式 |
| --- | --- | --- | --- |
| 弱點傷害 | 暴擊傷害 | 100% | 按基礎值加算，常駐 |

## 職業裝備

依裝備標籤（#）、模組（@）或物品識別碼判定，星號可匹配多個名稱。

- 野蠻人專屬分類 `#berserker_rpg:loot_affiliation/berserker`

## 特殊公式

- 戰士、聖光騎士、野蠻人、忍者、拳王、功夫宗師、黑武士、獵魔巫師、吟遊詩人：手持武器時，攻擊距離 +3 格。
- 戰士、聖光騎士、野蠻人、忍者、拳王、功夫宗師、黑武士、獵魔巫師、吟遊詩人：每次近戰攻擊會對周圍 3.5 格內沒打到的敵人造成 50% 傷害，最多 8 隻。一次打中多個目標時，傷害不會降低。
- 野蠻人：生命越低傷害越高，最多 3 倍。吸血回復設有上限，生命低於 30% 時每秒最多回復 3% 最大生命，高於 30% 時每秒最多 0.5%。食物、藥水、自然恢復與隊友治療不受影響。

## 技能

從[天賦](../../growth/)學習職業技能。跨職學習會成為散人，無法學習大招。展開「等級與數值」查看學習成本與冷卻。係數依技能設定分項列出，實際傷害還會受到天賦、爆擊與目標減傷影響。

### 階級 2

| 圖示 | 技能名 | 效果與數值 |
| --- | --- | --- |
| <img class="skill-icon" src="/savaru-site/skills/berserker_rpg/apprehend.png" alt="" loading="lazy" /> | 擒拿 | **主動**　橫掃前方大範圍，將命中的敵人拉向你，並使其盔甲值降低。<br>傷害 怒氣近戰 ×15<details><summary>等級與數值</summary>最高等級 5<br>學習點數 1<br>每級威力 +10%<br>部分數值未確認<br>冷卻 16 秒<br>消耗條件 魔力 20<br>學派 怒氣近戰<br>擒拿 6 秒（增幅 0）<br>範圍 0.5</details> |
| <img class="skill-icon" src="/savaru-site/skills/berserker_rpg/wild_rage.png" alt="" loading="lazy" /> | 野性怒火 | **主動**　進入野性怒火狀態，提升 攻擊速度與 怒火值，最高可堆疊 9 次。<details><summary>等級與數值</summary>最高等級 5<br>學習點數 1<br>每級威力 +10%<br>部分數值未確認<br>冷卻 15 秒<br>消耗條件 魔力 20<br>學派 怒氣近戰<br>怒火（增幅 1）</details> |

### 階級 3

| 圖示 | 技能名 | 效果與數值 |
| --- | --- | --- |
| <img class="skill-icon" src="/savaru-site/skills/berserker_rpg/outrage.png" alt="" loading="lazy" /> | 憤怒爆發 | **主動**　清除負面效果，並提升 攻擊速度與傷害。<details><summary>等級與數值</summary>最高等級 5<br>學習點數 1<br>每級威力 +10%<br>部分數值未確認<br>冷卻 30 秒<br>消耗條件 魔力 20<br>學派 怒氣近戰<br>憤怒爆發<br>移除狀態</details> |
| <img class="skill-icon" src="/savaru-site/skills/berserker_rpg/bloody_strike.png" alt="" loading="lazy" /> | 鮮血打擊 | **主動**　以自身受傷為代價造成怒氣近戰 ×0.65 物理傷害，並根據所造傷害賦予傷害吸收。若血量過低則會使玩家虛弱。<details><summary>等級與數值</summary>最高等級 5<br>學習點數 1<br>每級威力 +10%<br>冷卻 13 秒<br>消耗條件 魔力 26<br>學派 怒氣近戰<br>流血 5 秒（增幅 1）<br>鮮血犧牲 15 秒（增幅 1）<br>範圍 0.5</details> |

### 階級 4

| 圖示 | 技能名 | 效果與數值 |
| --- | --- | --- |
| <img class="skill-icon" src="/savaru-site/skills/berserker_rpg/northerners_guillotine.png" alt="" loading="lazy" /> | 北地斷頭台 | **主動**　躍向目標造成額外 20% 傷害。目標身上的負面效果等級越高，傷害越高。目標生命低於門檻時必定爆擊。<details><summary>等級與數值</summary>最高等級 1<br>學習點數 50<br>每級威力 +10%<br>部分數值未確認<br>冷卻 35 秒<br>消耗條件 魔力 20<br>學派 怒氣近戰<br>範圍 0.5</details> |
| <img class="skill-icon" src="/savaru-site/skills/berserker_rpg/blood_reckoning.png" alt="" loading="lazy" /> | 血債血償 | **主動**　施法者治療自身並將傷害吸收轉換為血量。<details><summary>等級與數值</summary>最高等級 1<br>學習點數 50<br>每級威力 +10%<br>冷卻 24 秒<br>消耗條件 魔力 20<br>學派 怒氣近戰<br>血之清算 8 秒</details> |
