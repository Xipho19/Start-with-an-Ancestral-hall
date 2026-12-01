# 开局一座祠 · 家族全靠我

> **Start with an Ancestral Hall · The Family Rests on Me**
>
> 一款以中国古代家族兴衰为题材的家族经营 / 朝局权谋 H5 小游戏。
> Phaser 3 + TypeScript + Vite，发布目标为 Lamps 小游戏平台。

![平台版本](https://img.shields.io/badge/平台版本-0.1.39-2f6f5e)
![技术栈](https://img.shields.io/badge/Phaser%203-TypeScript%20%2B%20Vite-3178c6)
![入口](https://img.shields.io/badge/入口-index.html-8a6d3b)

---

## 一、项目简介

玩家从一座祖祠、一对年轻夫妻、一块一级良田开始，通过安排族人分工、经营产业、处理家事、婚配生育、科举入仕、经营后宅与皇城关系，把一个小家族延续成跨越数代的世家。

游戏的核心是**年度经营循环**：

```text
安排族人分工
    ↓
建设 / 升级产业
    ↓
处理家事、地图遭遇、后宅与皇城事务
    ↓
查看本年预计结算
    ↓
推进一年
    ↓
岁末账本：产业 + 分工 + 俸禄 − 用度 − 维护 = 净结余
    ↓
根据结果调整下一年的分工与投资
```

游戏没有自由文本输入，所有选择均为预设选项；存档以本地 `localStorage` 为主、`IndexedDB` 为镜像，并接入 Lamps 平台的进度云存档、排行榜与激励视频能力。

---

## 二、内容规模

以下数量以当前源码为准（部分交接文档的基线早于源码最后修改时间，数字可能略有差异）：

| 内容 | 规模 |
| --- | --- |
| 基础家事事件 | 68 条（`FAMILY_EVENTS`，每年最多抽取 2 条普通家事） |
| 大地图遭遇 | 23 条（7 条普通 + 16 条红颜结缘） |
| 产业 | 15 项（7 项祖产 + 8 项杂业） |
| 投资项目 | 5 条（稳健 / 风投 / 梭哈型） |
| 分工 | 8 种 + 闲置 |
| 异相 | 20 种 |
| 场景定义 | 10 个场景 / 8 张节点地图 / 32 个节点 |
| 后宅事件 | v2 收敛为 13 条通用事件 + 支线 A–D |
| 皇城朝局 | 12 条朝局事件 + 24 条大朝会议题（C13–C36）+ 12 条部务差事 |
| 家族目标 | 27 个（含称号与奖励） |
| 结局 | 3 个失败结局 + 3 条成功结局路线；皇城内部另有 CE1–CE7 |
| 节令 / 节庆 | 6 个年度节令 + 5 个主动节庆 |
| CG 图鉴 | 22 张（后宅 15 + 皇城 7） |
| 场景 NPC | 10 名 |

---

## 三、快速开始（直接游玩）

### 方式一：双击启动脚本

双击项目根目录的 **`启动游戏.bat`**。脚本会：

1. 切换到 `运行版/`；
2. 用本机 Python 启动只监听 `127.0.0.1` 的静态服务；
3. 自动打开 `http://127.0.0.1:8891/`。

脚本会按顺序探测：

1. `py -3`（Windows Python 启动器）
2. `python`（PATH 中的解释器）
3. 打包环境本机的 Anaconda 绝对路径（仅当该路径存在时生效）

关闭命令行窗口即停止服务。

### 方式二：手动启动

```bat
cd 运行版
python -m http.server 8891 --bind 127.0.0.1
```

然后浏览器访问 `http://127.0.0.1:8891/`。

> **必须走 HTTP 服务。**
> `运行版/index.html` 只加载 `assets/` 下带哈希的 ES Module，直接双击 `index.html` 会因模块跨域限制白屏。
>
> 本机离线运行时，`运行版/lamps/` 的平台桥接脚本会打印「未检测到 Lamps 宿主」并回落到本机行为，属正常现象，不影响试玩。

---

## 四、目录结构

```text
01_开局一座祠-家族全靠我/
├─ 运行版/                可直接玩的完整游戏（Vite 构建产物）
│  ├─ index.html          游戏入口（必须由 HTTP 访问）
│  ├─ assets/             带哈希的 JS / CSS / 图片 / 音频
│  └─ lamps/              Lamps 平台桥接脚本
├─ 源码/                  可二次开发的源码工程
│  ├─ src/                游戏逻辑与场景
│  ├─ public/lamps/       随构建复制的平台脚本（本包仅含激励视频两个）
│  ├─ packages/
│  │  └─ zu-zong-simulator-core/   可复用 H5 运行时包（内嵌 Phaser）
│  ├─ scripts/            资源优化、兼容资源、发布校验、打包、上传
│  ├─ index.html          源码入口
│  ├─ package.json
│  └─ vite.config.ts
├─ 美术/
│  ├─ 游戏内美术/         运行版实际使用的图片（背景 / 立绘 / CG / 场景 / 图标 / UI）
│  └─ 美术源文件/         原始素材与中间产物
├─ 音频/
│  ├─ 游戏内音频/         28 个 .m4a
│  └─ 音频源文件/         BGM 源文件
├─ 图标/                  多尺寸应用图标（1024 / 512 / 256 / 192 / 128 + ICO）
├─ 交接文档/
│  ├─ HANDOVER.md         交接说明：版本、启动、重建、验证范围
│  └─ 原始文档/           42 份策划、数值、剧情与美术文档
├─ README.md
└─ 启动游戏.bat
```

---

## 五、技术栈

| 项 | 值 |
| --- | --- |
| 游戏引擎 | Phaser `^3.90.0`（Canvas 渲染） |
| 语言 | TypeScript `^5.9.2`，构建目标 `es2018` |
| 构建 | Vite `^7.1.7` + `@vitejs/plugin-legacy ^7.2.1` |
| 包管理 | pnpm（建议 11.x） |
| Node | ≥ 20（开发机为 24.x） |
| 兼容目标 | `chrome >= 49`、`android >= 5`、`safari >= 10.1` |
| 部署基址 | `base: './'`，全部相对路径，可挂在平台任意子路径 |
| 开发端口 | `5173` |
| 本地试玩端口 | `8891` |

---

## 六、源码架构

### 6.1 入口与基础设施

| 文件 | 职责 |
| --- | --- |
| `src/main.ts` | Phaser 启动、启动场景、状态栏安全区、主循环异常兜底 |
| `src/device.ts` | 画布适配：设计宽 430、平台渲染宽 390、DPR 与安全区 |
| `src/compat.ts` | WebP 能力探测、`assetUrl()`、深拷贝 |
| `src/style.css` | 启动页、容器、字体、安全区样式 |

### 6.2 玩法数据与场景

| 文件 | 规模 | 职责 |
| --- | ---: | --- |
| `src/scenes/FamilyScene.ts` | 约 1.4 万行 | **唯一主场景**：所有页面、弹窗、交互、存档、广告、排行榜、进度上报 |
| `src/data.ts` | 约 8359 行 | `FamilyState` 存档结构、事件库、产业表、分工 / 科举 / 寿命 / 用度 / 目标等核心数值与纯函数 |
| `src/householdExpansion.ts` | 约 149 KB | 后宅：宅斗、家学四道、月例、分家、子女养成 |
| `src/courtSystems.ts` | 约 130 KB | 皇城朝局：朝会、部务、考成、京察、邸报、旨意、门生、证据链、三主线、结局 |
| `src/courtExpansionV2.ts` | 约 90 KB | 皇城 12 条朝局事件、派系与权谋行动 |
| `src/courtPlanV2.ts` | 约 49 KB | 皇城新政 / 边患 / 储位事件与计划 |
| `src/relationshipExpansion.ts` | 约 65 KB | 关系网、初见誓言、旧族谱、渡口回归信、场景 NPC |
| `src/mapExpansion.ts` | 约 54 KB | 大地图遭遇、远行、派遣、红颜结缘 |
| `src/sceneMapExpansion.ts` | 约 19 KB | 场景地图与 32 个节点定义 |
| `src/industryExpansion.ts` | 约 26 KB | 8 项杂业与行情 |
| `src/industrySpecial.ts` | 约 49 KB | 产业改造、分号连锁、特殊经营算法 |
| `src/industryAd.ts` | 约 8 KB | 产业侧广告入口文案与调用点 |
| `src/entertainmentExpansion.ts` | 约 9 KB | 集市、药园、赶山赶海、比武、斗蛐蛐 |
| `src/mapChoiceLayout.ts` | 约 2.5 KB | 地图选项排版（先测高再排布，防压字） |
| `src/services/rewardAd.ts` | 约 8 KB | 激励视频统一入口与 24 个广告点位 |
| `src/services/devMockRewardAd.ts` | 约 2 KB | 仅 DEV 使用的模拟广告遮罩 |
| `src/saveFormat.ts` / `saveStore.ts` | — | 存档编解码、格式迁移、IndexedDB 双写 |

扩展模块统一范式：

> `xxxExpansion.ts` 只放「定义 + 纯函数 + 结果计算」；真正的渲染与按钮回调仍写在 `FamilyScene.ts`。
> 新增玩法请沿用这个分工，不要把大段 UI 塞进扩展模块。

### 6.3 数据流

```text
main.ts
  └─ BootScene（加载引擎）
       └─ 动态 import FamilyScene
            ├─ 读档：IndexedDB → localStorage → 备份 → 校验 → normalizeLoadedState
            ├─ 渲染：buildFrame() / renderContent()
            ├─ 交互：openXxxModal() / resolveXxxFromUi()
            ├─ 年度结算：advanceYear()（data.ts）
            └─ 写档：localStorage + IndexedDB（失败回退备份）
```

---

## 七、玩法系统

### 7.1 开局

五步开局配置：**朝代 / 国策 / 落脚地 / 家训**，外加一段开局叙事，随后进入第一年经营引导。

初始状态：

| 项 | 值 |
| --- | --- |
| 银钱 / 玉简 / 势力 | 260 / 18 / 28 |
| 家主 | 沈砚川，26 岁 |
| 正室 | 陆清禾，23 岁 |
| 产业 | 溪畔良田 1 级 |
| 地图远行动力 | 2 |

### 7.2 家族与族人

- 六维属性：天资、体魄、品行、文才、武力、谋略。
- 品质区间：凡品 0–39 / 良品 40–59 / 上品 60–79 / 极品 80–94 / 绝品 95–109 / 神品 110+。
- 分工：闲置、修文、习武、酿造、远行、学医、经商、务农。
- 分工名额随势力提升：<700 为 4 人，≥700 为 5 人，≥1500 为 6 人，≥3000 为 7 人，≥6000 为 8 人。
- 人少红利：在世 ≤4 人 +2，5–8 人 +1，≥9 人 0。
- 20 种异相影响成长、科举、婚配、寿命、产业等。
- 家主继承顺序：嫡系 → 旁支 → 在府族人；全族无人时触发 `heirless`「门楣失继」。

### 7.3 产业与投资

- 7 项祖产：溪畔良田、南街铺面、义仓粮秣、族学书院、武馆演武场、仁心药坊、临河酒肆。
- 8 项杂业：岭上茶山、云窑、西山石矿、墨林书坊、青溪渡口、永昌当、同庆班、北郊马场。
- 支持祖产改造、分号连锁、经营方针、行情、茶窖、窑变、矿脉、戏班外演、马匹、当铺赝品等特殊玩法。
- 5 条投资：义仓稳票、漕运稳债、盐路合股、玉矿探股、孤狼风投；支持提前转让、到期转年金、专项抵押借款。

### 7.4 家事与大地图

- 基础家事 68 条，每年最多抽 2 条；选项即时结算 + 延迟回响。
- 大地图遭遇 23 条，每年生成 1–2 个标记；可家主亲往、派族人、折返。
- 处理红颜事件可将角色纳入府中，成为妾室或触发专属剧情。
- 场景地图：祖祠、书院、家产总台、演武场、药园、集市、山野河谷、渡口、大宅、皇城。

### 7.5 婚配、生育与寿命

- 婚礼三档：普通 / 豪华 / 盛大，消耗玉简并提升势力与随礼。
- 外姓候选年龄 20–27，属性按基础值随机；族中有「天生丽质」时六项再 +8。
- 生育：基础 18% + 义仓每级 4% + 特定国策 12%；每对夫妻 6 年保底；母亲 18–42 岁、产后恢复 3 年、一生最多 3 次。
- 寿命：`clamp(62 + floor(体魄 × 0.16), 62, 78)`，绝对上限 80；医馆与药材可延寿。

### 7.6 科举、选秀、比武与娱乐

- 科举：男性、成年、族学 ≥1；三阶段备考；文试 / 武试；落榜可重考。
- 选秀：每 5 年一次，女性 18–30、未婚；评分 `round(谋略×0.6 + 文才×0.25 + 品行×0.2 + 天资×0.2)`。
- 比武：武馆 ≥1，每年 1 次。
- 赶山 / 赶海：每年 1 次，按天资、谋略、年份产出药材 / 银钱 / 珍宝。
- 斗蛐蛐：需皇城开放且有在任官员；最多养 4 只，每年最多 2 场。
- 年度节令 6 个自动轮转；主动节庆 5 个消耗玉简。

### 7.7 后宅

- 节点：正院、东西厢、书房、内库、花园 / 偏厅。
- 三轨：和气、家宅压力、治理权威。
- 压力公式（摘要）：

```text
max(0, 妾室数 - 2) × 12
+ 未成年子女 × 2
+ 继承压力（成年继承候选 ≥2 时 +8）
+ 资源压力（银 <30 →12，<80 →7，<160 →3）
- 正室治理
- 家规缓冲 5
- 铺面等级 / 2（最多 8）
```

- 家学四道、月例账本、分家三方案（长子 / 均分 / 旁支）、支线 A–D、子女养成。

### 7.8 皇城朝局

- 6 个节点：朝堂、权贵府邸、吏部值房、户部银库、都察院、文渊阁。
- 24 条大朝会议题（C13–C36）、12 条部务差事。
- 四轨考成：钱粮、刑名、河工、教化；7 阶仕途：新科 → 部曹 → 郎中 → 侍郎 → 尚书 → 阁臣 → 首辅。
- 六派：宫廷、清议、勋贵、财赋、门生、地方。
- 横向系统：邸报、中旨 / 廷寄 / 密诏、京察、宫宴、密折、门生、证据链。
- 三条主线：新政、边患、储位（同时只能推一条）。
- 结局 CE1–CE7，含称帝与满门抄斩分支。

### 7.9 关系与家族脉络

- 初见誓言三选一：庇护 / 扬名 / 团聚。
- 首次族谱抉择三选一：修谱 / 务农 / 分家。
- 渡口回归信三选一：查访 / 问长辈 / 封存。
- 第二条故事线「一盏渡口灯」：三幕剧情，与旧族谱线并存。
- 10 名场景 NPC，关系三维：亲近、信任、怨气；信任 ≥60 或怨气 ≥55 触发阈值事件（每年最多 1 条）。

### 7.10 目标与结局

- 27 个家族目标，带银钱 / 势力 / 称号奖励；称号册只增不减。
- 失败结局：香火断绝 `extinction`、破产抄家 `ruin`、门楣失继 `heirless`。
- 成功结局路线：
  - 书香门第 `scholar`：族学 5 级 + 诗礼家学 ≥4 级 + 累计 3 人文试中榜
  - 门楣鼎盛 `glory`：势力 ≥2000 + 在世族人跨 ≥5 代
  - 庙堂柱石 `power`：皇城已解锁且达成高阶朝局条件
- 成功结局不封档，可继续经营；同一条线不会年年重弹。

---

## 八、关键数值速查

### 8.1 产业

```text
产业收入 = floor(Σ(等级 × 年收益) × (1 + 义仓等级 × 0.05 + 永昌盛世 0.08))
升级费用 = 基础费 + 当前等级 × 40
年支出   = round(族人用度 × 体面倍率) + 大族管理成本 + 产业总等级
体面倍率 = min(1.8, 1 + 产业总等级 × 0.05)
```

| 产业 | 年收益 / 级 | 升级基础费 | 解锁势力 | 上限 |
| --- | ---: | ---: | ---: | ---: |
| 溪畔良田 | 32 | 60 | 0 | 5 |
| 南街铺面 | 35 | 80 | 100 | 5 |
| 义仓粮秣 | 10 | 110 | 500 | 5 |
| 族学书院 | 0 | 80 | 120 | 5 |
| 武馆演武场 | 0 | 120 | 120 | 5 |
| 仁心药坊 | 0 | 80 | 500 | 5 |
| 临河酒肆 | 42 | 160 | 1000 | 5 |

### 8.2 用度

```text
幼童 3 / 少年 5 / 成年 8 / 50 岁以上 6
正室 12 / 家主 14
人口 >10 后追加管理成本
```

### 8.3 科举

```text
原始分 = 软化(主项) + 软化(天资)×0.35 + 软化(副项)×0.25 + 软化(品行)×0.10
       + 备考阶段×6 + 父祖荫庇 10 + 祈福加成 +（寒门贵相 ? 8 : 0）
最终分 = max(0, 原始分 - min(46, 年代压力 + 同科压力 + 往届压力))
```

品级线：九品 118 分 → 一品 292 分。

### 8.4 后宅与行动力

```text
后宅压力 = max(0, 妾室 - 2) × 12 + 未成年子女 × 2 + 继承压力 + 资源压力
         - 正室治理 - 家规缓冲 5 - min(8, 铺面 ÷ 2)

地图行动力：下一年 = min(3, 上一年 + 2)
皇城行动力：每年 2–5 点（官品、职位、家族朝局影响、支持度）
```

---

## 九、存档系统（重要）

### 9.1 硬约束

| 项 | 值 |
| --- | --- |
| 主档键 | `zu-zong-family-state-v2`（**永久不变**） |
| 备份键 | `zu-zong-family-state-v2-backup` |
| 不可读救援键 | `zu-zong-family-state-v2-unreadable` |
| 存档格式版本 | `CURRENT_SAVE_FORMAT_VERSION = 3` |
| 云镜像 | IndexedDB：库 `zu-zong-simulator-storage`，表 `saves` |

**不要改名、不要加版本后缀、不要另起新键。改名等于全员丢档。**

### 9.2 读写顺序

```text
写：localStorage + IndexedDB 双写
读：IndexedDB → localStorage → 备份 → 校验
    解析失败时保留原文，回退备份并提示，绝不用空状态覆盖
```

### 9.3 改字段流程

1. 新字段一律写成 `optional`，并给默认值兜底；
2. 在 `normalizeLoadedState()` / `normalizeCourtState()` 等归一化函数里补兼容；
3. 结构变更才提高 `CURRENT_SAVE_FORMAT_VERSION`，并在 `migrateStatePayload()` 加迁移分支；
4. 跑 `pnpm verify:save-contract`。

**禁止**在启动或更新时调用 `localStorage.clear()`，也不要 `removeItem` 主档键。

---

## 十、Lamps 平台接入

### 10.1 作品信息

| 项 | 值 |
| --- | --- |
| 平台作品名 | 开局一座祠，家族全靠我 |
| workSessionId | `5456299a-91dc-40f7-9f89-1400ba1da8b8` |
| miniGameId | 494 |
| 平台版本 | 0.1.39（0.1.40 待审，磁盘未落盘） |

`.lamps/work-session-id` 存放作品 id；`.lamps/auth-key` 存放开放平台认证 Key，**不得提交到 git**。

### 10.2 页面加载顺序

`源码/index.html` 与 `运行版/index.html` 均按以下顺序加载：

```html
<script defer src="./lamps/game-rewarded-video-bridge.js"></script>
<script defer src="./lamps/game-rewarded-video-platform.js"></script>
<script defer src="./lamps/game-progress-bridge.js"></script>
<script defer src="./lamps/game-progress-platform.js"></script>
<script defer src="./lamps/game-leaderboard-bridge.js"></script>
<script defer src="./lamps/game-leaderboard-platform.js"></script>
<script defer src="./lamps/game-status-bar-bridge.js"></script>
<script defer src="./lamps/game-status-bar-platform.js"></script>
```

### 10.3 激励视频（新版接口）

旧接口 `window.LampsPlatform.showRewardedVideo` 已全部移除，统一走：

```ts
const res = await (window as any).LampsGame.showRewardedVideo({ source: '场景名' });
if (res.ok === true) {
  // 只有 ok === true 才发奖
}
```

约定：

- 游戏逻辑不直接调用 `callHost`，也不自己向父页面发广告消息；
- 只传 `source`，不传 `gameId` / `workSessionId`；
- 失败展示 `res.message`；没有 message 时使用「观看视频失败，请重试」；
- 同一时间只允许一条激励流程；返回码 `2005` 表示进行中，不重复调用、不发奖、不立即重试；
- 等待父页面回包超时为 **180 秒**，不要改回 15 秒；
- 广告点位共 16 个：重换媒人、应急药材、重刷异相、考前祈福、赈济银、第三存档位、日用补贴、全局行动力、家事援手、投资券、差事加成、会审谢仪、抄家打点、分家族老、月例补发、远行动力。

### 10.4 其它平台能力

| 能力 | 全局对象 | 说明 |
| --- | --- | --- |
| 游戏进度 | `window.LampsPlatform` | `saveGameProgress` / `getGameProgress` |
| 排行榜 | `window.LampsPlatform` | `submitLeaderboardScore` / `getLeaderboard` / `getMyLeaderboardRecord` / `getLeaderboardInfo` |
| 状态栏安全区 | `window.LampsGame` | `applyStatusBarSafeTop` / `getStatusBarInfo` |
| 玩家信息 | `window.LampsGame` | `getPlayerInfo`（昵称 / 头像可能为空） |
| 业务请求 | `window.LampsGame` | `request(options)`，禁止 `fetch` / `XMLHttpRequest` |
| 激励视频 | `window.LampsGame` | `showRewardedVideo({ source })` |

---

## 十一、从源码开发与构建

### 11.1 环境

- Node ≥ 20
- pnpm 11.x
- Windows PowerShell（发布脚本为 `.ps1`；`.ps1` 文件需存成 **UTF-8 with BOM**）

### 11.2 安装与开发

```bash
cd 源码
pnpm install
pnpm build:engine     # 先构建 packages/zu-zong-simulator-core
pnpm dev              # http://localhost:5173/
```

### 11.3 构建

```bash
pnpm build            # tsc -b && vite build，产物在 dist/
pnpm preview          # 预览 dist
```

> **注意：本交付包的 `源码/` 未附带 `public/assets` 美术资源。**
> 直接 `pnpm build` 会得到缺图的 `dist/`。二次构建前，请先把 `运行版/assets/` 下的
> `backgrounds/`、`cg/`、`icons/`、`portraits/`、`scenes/`、`sounds/`、`ui/`
> 同步到 `源码/public/assets/`，或从原始工程恢复完整的 `public/`。
>
> 同样，`源码/public/lamps/` 当前只包含激励视频两个脚本；进度、榜单、状态栏桥接脚本
> 请从 `运行版/lamps/` 同步，否则开发服务器会 404。

### 11.4 校验命令

```bash
pnpm verify:save-contract     # 存档主键 / 版本 / 迁移契约
pnpm verify:compat-assets     # WebP / PNG 兜底资源成对校验
pnpm verify:dist              # 产物入口 / 相对路径 / 源码泄漏检查
```

### 11.5 发布与上传

```bash
pnpm package:release
```

内部顺序：

```text
optimize:assets → prepare:compat-assets → build
→ verify:compat-assets → verify:save-contract → verify:dist
→ package-release.ps1
```

上传（环境变量名带 `S`）：

```powershell
$env:LAMPS_AUTH_KEY = (Get-Content .lamps\auth-key -Raw).Trim()
$env:LAMPS_WORKS_SESSION_ID = (Get-Content .lamps\work-session-id -Raw).Trim()
pnpm upload:release
```

- 产物：`package-dist/zu-zong-lamps-upload.zip`
- 上传成功判据：`code 200` 且 `[upload] updated existing work: 5456299a-...`
- 更新作品必须沿用原 `workSessionId`，否则会新建作品、版本从 0.1.0 重新开始。

---

## 十二、开发约定与常见坑

1. **`FamilyScene.ts` 约 1.4 万行**：先 grep 定位，再读 ±60 行，禁止整读。
2. **`data.ts` 约 8359 行**：同样先定位再取片段。
3. **存档键永久不变**：`zu-zong-family-state-v2`。
4. **禁止用户自由输入**：昵称、问答、文本框一律不做，只能给预设选项。
5. **业务请求必须走 `window.LampsGame.request`**，禁止 `fetch` / `XMLHttpRequest`。
6. **构建不产出 sourcemap**：`vite.config.ts` 明确 `sourcemap: false`，发布校验会检查 `.map` / `sourcesContent`。
7. **`scripts/*.ps1` 必须 UTF-8 with BOM**，否则 PowerShell 5.1 会按 ANSI 读坏中文注释。
8. **资源回收竞态**：`ensureAssets(...)` 与 `ensureAssetsThen()` 有重试与代际控制，不要把背景图与页面资源塞进同一批。
9. **推进一年防连点**：`advancingYear` 守卫；任何重算整年的按钮都要有等价守卫。
10. **红点必须能消**：新增红点前先想清楚关闭条件。
11. **数值改动跑长线**：任何新增银钱产出都要过 `sim-long4`，观察破产局数是否增加。
12. **文档基线可能落后于代码**：`交接文档/原始文档/docs/剧情数值/` 多为 2026-10-27 基线，源码最后修改为 2026-11-04，数量与文案以源码为准。

---

## 十三、已知问题与限制

- 平台待审版本 **0.1.40** 在磁盘上没有独立构建产物，本包交付的是最新可运行的 **0.1.39**。
- `源码/package.json` 的 `version` 是 `0.1.0`，与平台版本号不同步；二次发布注意别覆盖错。
- 中后期经济仍有长线平衡风险；已通过累进摊派、规模成本、糊口营生收口，但仿真使用 `Math.random()`，需要多轮抽样复核。
- **未做**：全流程通关、存档跨版本兼容实测、长时间挂机、真机 / 微信环境测试。
- 本次激励视频迁移直接补丁了 `运行版/assets/FamilyScene-*.js` 两个构建产物；从源码重新构建会重新生成这两个文件，请确保 `public/lamps/` 下两个新脚本齐全。

---

## 十四、文档索引

| 文档 | 内容 |
| --- | --- |
| `交接文档/HANDOVER.md` | 版本来源、源码入口、重建步骤、验证范围 |
| `交接文档/原始文档/AGENTS.md` | 路径红线、低上下文读法、验证命令 |
| `交接文档/原始文档/开发交接文档.md` | 开发总交接（§0 状态速览） |
| `交接文档/原始文档/豆包交接说明.md` | 自包含接手说明与待办 |
| `交接文档/原始文档/剧情包与数值总览.md` | 剧情 / 数值索引 |
| `交接文档/原始文档/docs/剧情数值/01–22` | 剧情、数值、经济、后宅、皇城、产业等分卷 |
| `交接文档/原始文档/游戏核心循环与新手引导修改方案.md` | 核心循环与引导设计 |
| `交接文档/原始文档/次日留存与全场景地图化扩展策划案.md` | 留存与地图化长线方案 |

---

## 十五、版权

```text
《开局一座祠，家族全靠我》 © 2026
本作品的全部代码、美术、音频与文案均受著作权法保护。
未经书面授权，禁止抓取、反编译、二次打包或再分发。
```

仓库：<https://github.com/Xipho19/Start-with-an-Ancestral-hall>
