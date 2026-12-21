---
title: 機制總覽
description: "Savaru IV 機制總覽。比較稀有度、潛力、詞綴條數與數值倍率，查找工具和工作方塊的用途。"
sidebar:
  order: 0
---

正式版 v3.3.4 · 詞綴學 3.16.18。一般裝備先依部位選出可抽取的詞綴，再依權重抽取。重複、互斥或不符合條件的詞綴會被排除，實際條數可能少於下表。獨一無二裝備使用固定詞綴。

| 稀有度 | 詞綴條數 | 數值倍率 |
| --- | --- | --- |
| 普通 | 0-1 | ×0.35 |
| 罕見 | 1-2 | ×0.55 |
| 稀有 | 1-2 | ×0.75 |
| 史詩 | 2-3 | ×0.9 |
| 傳說 | 3-4 | ×1 |
| 神話 | 4-5 | ×1 |
| 超乎想像 | 6-7 | ×1 |
| 無與倫比 | 6-7 | ×1 |
| 奇異 | 8-9 | ×1.5 |
| 獨一無二 | 0（固定詞綴） | ×1 |

## 潛力與數值

有潛力的裝備先將詞綴基礎上限乘以類別倍率，遠程武器再套用弓的上限。接著乘以稀有度倍率，再按下表抽取實際比例。最大生命值傷害與群毒在奇異以下不乘稀有度倍率。固定效果不抽取潛力比例。

| 潛力 | 上限的百分比 |
| --- | --- |
| F | 0～10% |
| E | 0～20% |
| D | 0～30% |
| C | 25～50% |
| B | 40～60% |
| A | 65～85% |
| S | 80～90% |
| SS | 90～100% |
| SSS | 100% |

例如神話武器的弱點命中率上限為 10%，A 潛力抽到的數值介於 6.5% 與 8.5% 之間。法力上限詞綴另有單條限制，固定值最多 50，百分比最多 30%。

## 類別倍率

| 詞綴 | 類別 | 倍率 |
| --- | --- | --- |
| 易傷系列 | 盔甲 | ×1.5 |
| 易傷系列 | 飾品 | ×0.5 |
| 易傷系列 | 武器/法杖 | ×1 |
| 法術冷卻 | 飾品 | ×0.5 |
| 法術冷卻 | 其他 | ×1 |

## 弓的上限

| 詞綴 | 上限 |
| --- | --- |
| 追擊 | 210% |
| 蓄力加速 | 1% |
| 弱點傷害 | 110% |
| 易傷傷害 | 210% |
| 易傷下法術額外傷害 | 125% |

## 裝備調整

- 法蘊：每 1% 最大魔力 → 1% 全法術強度。
- 法術冷卻縮減上限 10%（飾品詞綴範圍 1-5%）。
- 永恆類詞綴：每顆讓最大生命 -50%（最後結算、疊乘）。
- 鐵砧用材料修理：一次修滿。
- 舊裝備讀取時會移除傷害加成、吸食（機率回飽食）。

## 詞綴列表

[武器](./weapon/) · [遠程](./ranged/) · [法杖](./staff/) · [盔甲](./armor/) · [飾品](./accessory/) · [盾牌](./shield/)

## 工具與工作方塊

| 名稱 | 用途 |
| --- | --- |
| <img class="item-icon" src="/savaru-site/items/anvil.svg" alt="" loading="lazy" />[鐵砧](./enhancement/) | 強化裝備，也可用解構石登記或刻入詞綴。 |
| <img class="item-icon" src="/savaru-site/items/deconstruction_stone.png" alt="" loading="lazy" />[解構石](./identification/) | 從來源裝備登記一條隨機詞綴。 |
| <img class="item-icon" src="/savaru-site/items/infusion_station.svg" alt="" loading="lazy" />[灌注台](./infusion/) | 將模具、裝備和材料依序放入三個槽位。 |
| <img class="item-icon" src="/savaru-site/items/infusion_mold.png" alt="" loading="lazy" />[灌注模具](./infusion/) | 放入灌注台左槽。 |
| <img class="item-icon" src="/savaru-site/items/curse_breaking_stone.png" alt="" loading="lazy" />[破咒石](./infusion/) | 放入右槽，選擇要移除的負面詞綴。 |
| <img class="item-icon" src="/savaru-site/items/inscription_proof.png" alt="" loading="lazy" />[銘刻之証](./inscriptions/) | 用來在符合類型的裝備上鑲嵌銘刻。 |
| <img class="item-icon" src="/savaru-site/items/sacrifice_altar.svg" alt="" loading="lazy" />[獻祭壇](./sacrifice/) | 放入主祭品與供品，進行獻祭。 |
| <img class="item-icon" src="/savaru-site/items/construction_cube.svg" alt="" loading="lazy" />[建構魔方](./enhancement/) | 設計專屬裝備的外觀與類型。 |
| <img class="item-icon" src="/savaru-site/items/structure_analyzer.svg" alt="" loading="lazy" />[構造解析台](./enhancement/) | 解析材料，提升專屬裝備。 |
| <img class="item-icon" src="/savaru-site/items/transcendent_remodeling_table.svg" alt="" loading="lazy" />[超越改裝台](./enhancement/) | 改裝專屬裝備的技能、銘刻或類別。 |
