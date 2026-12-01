# AGENT 交接说明（2026-11-02）

> 面向「下一个接手这个工程的 agent」。本文件**自包含**，读完这一份就能开工，不需要了解之前的对话历史。
> 已有文档（与本文互补，按需再翻）：
> - `豆包交接说明.md` —— 旧版自包含交接（路径/红线/待办，内容与本文有重叠，以本文为准）
> - `开发交接文档.md` —— §0.0a 是最新状态速览；**禁止整读**，只读 §0
> - `剧情包与数值总览.md` —— 剧情数值索引，按需进 `docs/剧情数值/` 分卷

---

## 1. 项目一句话

《开局一座祠，家族全靠我》—— 家族经营 + 朝局权谋 H5 小游戏，**Phaser 3 + TypeScript + Vite**，交付到 **Lamps 平台**（App 内 WebView 运行，靠激励视频广告变现）。

---

## 2. 路径与红线（一条都不能违反）

| 项 | 值 |
|---|---|
| 唯一源码工程 | `C:\Users\hujing\Documents\ChatGPT\祖宗模拟器` |
| 旧静态交付目录 | `C:\Users\hujing\Documents\ChatGPT\游戏`（**只读，禁止修改**） |
| 游戏入口 | 工程根目录 `index.html`（Lamps 硬性要求） |
| 存档主键 | `zu-zong-family-state-v2` —— **永久不变** |
| 存档格式版本 | `CURRENT_SAVE_FORMAT_VERSION = 3`（见 `src/saveFormat.ts`） |
| Lamps workSessionId | `5456299a-91dc-40f7-9f89-1400ba1da8b8` —— **更新作品必须沿用** |
| 用户输入 | **禁止**任何自由文本输入（昵称、问答）；只能用预设选项 |
| 网络请求 | 业务请求必须走 `lamps.common.request` |
| 远端仓库 | `https://github.com/halibaba111/-`（分支 `master`） |

**存档字段变更规矩**：先提高 `CURRENT_SAVE_FORMAT_VERSION`，再在 `migrateStatePayload()` 加迁移分支。新字段一律写成 `optional` 并给默认值兜底（例：`updateGiftClaimedFor`），保证旧档能读。

---

## 3. 上下文预算（先读这一步，能省一半 token）

**开工顺序**：
1. `AGENTS.md`
2. 本文件
3. `开发交接文档.md` 的 §0（约 60 行）
4. 只读与任务相关的那一个分卷（例如改后宅只读 `docs/剧情数值/05-大宅后宅包.md`）

**禁止整读**（一读就爆）：
`dump-full.json`、`.task-tmp/**`、`dist/**`、`package-dist/**`、`art-source/**`、`public/assets/**` 里的二进制、`docs/剧情数值/10-经济与寿命.md` 之后的大文件。

**`src/scenes/FamilyScene.ts` 有 13963 行** —— 永远先 grep 再读：
```powershell
Select-String -Path src\*.ts,src\**\*.ts -Pattern '关键字' | Select-Object -First 30
# 拿到行号后只读 ±60 行
Get-Content src\scenes\FamilyScene.ts | Select-Object -Skip 10940 -First 60
```

---

## 4. 代码地图

| 路径 | 职责 |
|---|---|
| `src/main.ts` | Phaser 启动、场景注册、画布缩放 |
| `src/scenes/FamilyScene.ts` | **单场景巨型文件（约 1.4 万行）**，所有界面都在这：主菜单、族谱、家事、产业册、投资台、皇城、图鉴 |
| `src/data.ts` | 存档结构 `FamilyState`、`normalizeLoadedState`、核心数值公式 |
| `src/saveFormat.ts` / `src/saveStore.ts` | 存档编解码、格式版本、云读云写 |
| `src/courtSystems.ts` / `courtExpansionV2.ts` / `courtPlanV2.ts` | 皇城朝局、结局、新政/边患/储位三线 |
| `src/householdExpansion.ts` | 后宅：宅斗、家学四道、月例、分家 |
| `src/relationshipExpansion.ts` | 关系与家族脉络（`StoryArcView` / `storyArcView()`） |
| `src/industryExpansion.ts` | 产业 8 项新增（茶山/瓷窑/石矿/书坊/当铺/戏班/渡口/马场）+ 行情 |
| `src/industrySpecial.ts` | 产业改造选型、分号连锁、特殊经营算法 |
| `src/industryAd.ts` | 产业侧广告入口文案与调用点 |
| `src/services/rewardAd.ts` | **激励视频总入口**：`RewardPlacement`（23 个点位）、`PLACEMENT_LABEL`、`nativeAdFn()` |
| `src/entertainmentExpansion.ts` / `mapExpansion.ts` / `sceneMapExpansion.ts` | 娱乐、大地图、场景地图 |
| `src/mapChoiceLayout.ts` | 地图选项排版（防压字） |
| `src/device.ts` | 设备判定（含鸿蒙 `IS_HARMONY_OS`）、DPR 与纹理预算 |
| `public/lamps/*.js` | Lamps 桥接：`reward-ad-bridge.js` / `reward-ad-platform.js` / `reward-ad-config.js` |
| `public/assets/**` | 美术资源（50 MB / 381 文件，WebP 为主，CG 有 PNG 兼容回退） |
| `scripts/*.ps1` `scripts/*.mjs` | 优化、兼容资源、打包、上传、验签脚本 |

---

## 5. 当前状态（HEAD = `8eceaab`，已推送到 origin/master）

### 5.1 已交付内容

| 模块 | 内容 |
|---|---|
| 产业与投资 | 产业从「单纯升级」改为**改造选型 + 分号连锁**；新增 8 项（茶山、瓷窑、石矿、书坊、当铺、戏班、渡口、马场）；四条行情（粮/茶/石/戏）；投资扩到 9 个项目，支持提前转让、到期转年金、专项抵押借款、失败后续；加入大户摊派等**防通胀**机制 |
| 大宅/后宅 | 宅斗暗涌（房头结盟，宠爱/信任/怨气三轨）、家学四道、月例账本、子女养成、分家三方案 + 旁支、五幕人物支线 |
| 皇城 | 新政 / 边患 / 储位三线（同时只能推一条）、称帝三步骤、**7 种结局**、入仕指南与「仕途已落幕」只读提示 |
| 图鉴 CG | 后宅 15 + 皇城 7 = **22 张**，`localStorage: zu-zong-cg-unlocked`（**不在存档内**） |
| 版本公告 | 五段大白话（产业·投资 / 家宅·后宅 / 皇城·朝局 / 图鉴·CG / 体验修复），正文独立可拖动视口；奖励条右侧「领取」按钮 |
| 更新奖励 | **+8 全局行动力**（`UPDATE_GIFT_ACTION_POWER` + `grantUpdateGiftActionPower`，按上限 20 截断），**全局只发一次**，不发银钱（防通胀） |
| 广告链路 | 23 个点位，按钮文案统一以「看广告」打头；`AD_TIMEOUT_MS = 180000` 真实时钟超时；防连点 `adPending` |

### 5.2 工作区状态

2026-11-02 收尾时工作区已**干净**（此前 5 个未提交文件已作为「跨代重开仕途 + 族人/族谱虚拟化 + 脉络文案」一次性提交）。

> ⚠️ 历史教训：`8eceaab` 推送时 `FamilyScene` 已 import `storyArcView`，但实现在 `relationshipExpansion.ts` 里没跟上，导致**已推送的提交编译不过**。提交前务必在干净树上跑一次 `tsc -b`。

### 5.3 最近提交

```
8eceaab docs: 记录公告改版与更新奖励的上架结果
f04912b feat: 版本公告改版（大白话正文+分段滚动+领取按钮），更新奖励改为 +8 全局行动力（全局一次）
7d00117 fix: 产业册排版重排 + 族谱卡死 + 广告入口文案 + 大宅红点 + 族人详情叠字 + 鸿蒙画布保守档
```

---

## 6. 待办（按优先级，均**未做**）

| 优先级 | 项 | 说明 |
|---|---|---|
| P1 | **中后期经济断层** | `sim-long4` 30 局仍有 2–4 局破产（最早第 45–52 年）；成功局后期银钱过多缺长线目标。已在产业侧加大户摊派等阀门，未彻底解决 |
| P1 | 皇城 V1 未挂载 | `courtExpansion.ts` 里的 V1 内容未接入实际入口 |
| P2 | `industry-manager` 老朝奉 | 赝品率 −6%、每年 +2 势力；需在 `FamilyScene` 产业页加入口（策划案原文标「可选」） |
| P2 | 戏班外演正式版 | 数据结构已留好（`troupeTour` / `tourStreak` / `lastTourYear`），待接皇城 / 后宅 / 商贾三处读口。**外演所得单列，不计入「产业年入」目标** |
| P2 | 出身 / 家训独立成长线 | 目前无成长链 |
| P2 | 其他异相描述精度 | 五条空头异相已补，剩余文案待复核 |
| P3 | `industry-revive` 之外剩余 5 个 IAA 点位 | 首批 3 个（`industry-revive` / `teahill-cask-guard` / `market-insight`）已上，剩余放 P2 |

---

## 7. 验证命令（改完必跑）

环境：Node v24 / pnpm 11。

```powershell
cd C:\Users\hujing\Documents\ChatGPT\祖宗模拟器

node_modules\.bin\tsc.CMD -b          # 类型检查（必须 0 错）
node_modules\.bin\vite.CMD build      # 构建（约 20~70s）

pnpm verify:save-contract             # 存档主键 / 版本 / 迁移契约
pnpm verify:compat-assets             # 兼容资源成对校验（期望 177 对）
pnpm verify:dist                      # 发布包结构校验（打包后跑）
```

回归脚本在 `.task-tmp/`（**本地、不入库**，clone 下来没有，需要自己重建或问用户要）：

```
node .task-tmp/build-cjs.mjs
node .task-tmp/verify-p2.cjs              # 112 项
node .task-tmp/verify-industry-special.cjs # 37 项
node .task-tmp/verify-accept2.cjs          # 12 项
node .task-tmp/verify-fixes5.cjs / 6 / 7
node .task-tmp/sim-long4.mjs               # 30 局长线模拟
```

`sim-long3/4` 用 `Math.random()`，每次抽样不同，**不是固定种子**，别拿单次结果当回归基线。

---

## 8. 发布上架流程（Lamps）

```powershell
# 1) 一步打包：优化资源 → 生成 CG 兼容 PNG → 构建 → 三项校验 → 打 zip
pnpm package:release

# 2) 上传（更新既有作品，不新建）
$env:LAMPS_AUTH_KEY      = (Get-Content .lamps\auth-key -Raw).Trim()
$env:LAMPS_WORKS_SESSION_ID = (Get-Content .lamps\work-session-id -Raw).Trim()
pnpm upload:release
```

- 环境变量名是 **`LAMPS_WORKS_SESSION_ID`**（有 `S`），写成 `LAMPS_WORK_SESSION_ID` 会报 `This command only updates an existing work.`
- 凭据在 `.lamps/auth-key`、`.lamps/work-session-id`，**已 gitignore，绝不入库**
- 上架包产物：`package-dist/zu-zong-lamps-upload.zip`（约 51.3 MB / 398~404 文件）
- 上传成功判据：返回 `code 200` 且 `[upload] updated existing work: 5456299a-...`（**workSessionId 不变**）

`package:release` 内部顺序：`optimize:assets` → `prepare:compat-assets` → `build` → `verify:compat-assets` → `verify:save-contract` → `verify:dist` → `package-release.ps1`。任何一步红都别上传。

---

## 9. 激励视频广告（IAA）要点

**唯一入口**：`FamilyScene` 的 `playRewardAd()`（约第 10963 行）→ `requestRewardAd()`（约第 11030 行）。

- `nativeAdFn()` 优先级：`LampsPlatform.showRewardedVideo` → `LampsGame.showRewardedVideo` → `__nativeRewardAd` → 微信/抖音小程序
- **只有 `ok === true` 才发奖**；`NOT_REWARDED`（没看完）、`2005`（进行中）一律不发
- DEV 走 `devMockRewardAd`，PROD 走 `showNativeRewardAd`
- 平台返回的 message 优先于点位兜底文案（给玩家看平台原话）
- 新增点位步骤：① 在 `rewardAd.ts` 的 `RewardPlacement` 加 id ② 在 `PLACEMENT_LABEL` 加中文名 ③ 调用处按钮文案必须以「**看广告**」打头，不然玩家会误点
- 顶层浏览器打开（无容器）会返回 `APP_REQUIRED`「请在 App 内观看广告」，属预期

---

## 10. 踩过的坑（改之前先看，能省一轮返工）

1. **`FamilyScene` 单文件 1.4 万行**：改动集中，任何「大范围重构」都会制造冲突。跨线程并行时**逐 hunk 隔离**，别整文件覆盖。
2. **Phaser 中文换行**：`useAdvancedWrap` 下「· 」前缀会被挤成单独一行 → 公告等项目符号改成**单独绘制的 3×3 方块**。宽 318、左 58 / 右 376 是实测安全值。
3. **公告版式自下而上定位**：知道了按钮 `H-58` → 奖励条 82 高 → 正文视口。写死坐标在矮屏会叠（955 屏实测奖励条 771–853、正文框 152–763）。
4. **`portraitAssetKey()`**：`avatar-` 必须映射到 `portrait-`，否则详情弹窗「大图立绘变小头像」。
5. **资源回收竞态**：`ensureAssets(...)` 第 5 参数 `deliverIfStale` + `ensureAssetsThen()` 最多 3 轮重试；`openSavedGenealogy` / `continueGame` / `startNewGame` 都走三段式。**别把背景图和页面资源塞进同一批**，否则 `assetRequestGeneration` 递增会把回调丢弃，`reclaimUnusedAssets(true)` 再删掉刚下好的背景 → 死循环卡死。
6. **连点「推进一年」卡死**：已加 `advancingYear` 守卫；任何会重算整年的按钮都要有等价守卫。
7. **推进一年后家事页闪两次**：`advanceYear` 必须「先算完再一次性重绘」，不要中途 `renderContent()`。
8. **红点点不掉**：打开大宅节点要校验 `hasStorylineAdvance()` + `advancable.length > 0`；空态文案「本年此处没有悬案家事。」。全局新增红点前先想「怎么消」。
9. **`scripts\*.ps1` 必须存成 UTF-8 with BOM**：里面是中文注释，无 BOM 时 PowerShell 5.1 按 ANSI 读会吃掉引号，报 `Unexpected token ')'`，`package:release` 第一步就断。
10. **`.gitignore` 已排除**：`node_modules/` `dist/` `package-dist/` `.lamps/` `.qa/` `.task-tmp/` `dump-full.json` `public/assets/cg/*.png`（兼容回退，由 `prepare:compat-assets` 生成）`.creative-design/`。CG 的 WebP 入库、PNG 不入库。
11. **美术资源预算**：`public/assets` 已 50 MB。新增图必须先压（WebP、限制尺寸），CG 单张别超预算，接入时注意加载时机，不要塞进首屏 `ensureAssets`。
12. **年度账文案**：产业册卡片写「来年预计 +N」，岁末报告写「第 X 年实收 +N」，天然差一年，**两处都必须标注口径**，否则玩家以为账对不上。
13. **数值阀门**：任何给银钱的新增产出都要过 `sim-long4`，看 ruin 局数有没有变多；防通胀优先用「减损 / 多看 / 一次性小额」，别发大额银钱。

---

## 11. 工作方式

- 一次只推进一个可验证的改动，改完立刻 `tsc -b` +（必要时）跑回归脚本
- **结论必须落盘**到 `开发交接文档.md` §0 或本文件，不要只留在对话里 —— 上下文被压缩后文档就是唯一记忆
- 提交信息中文，格式 `fix: ...` / `feat: ...` / `docs: ...`
- 分支前缀默认 `codex/`（但本仓库目前在 `master` 上直接提交，沿用即可）
- 用户偏好：**直接交付、不要冗余步骤**；汇报要短，先说「能交付 / 不能交付」，再给表格

---

## 12. 接手后的第一件事（勾选）

- [ ] 读 `AGENTS.md` + 本文件 + `开发交接文档.md` §0
- [ ] `git status` 看 5 个未提交文件，判断归谁，stash 或逐 hunk 处理
- [ ] `pnpm install`（如 `node_modules` 缺失）
- [ ] `node_modules\.bin\tsc.CMD -b` 确认基线是绿的
- [ ] 选定一个待办（建议先接 P1 经济断层或 P2 老朝奉）
- [ ] 干完把结论写回文档再交出去

