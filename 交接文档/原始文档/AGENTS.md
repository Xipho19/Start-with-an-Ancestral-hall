# 项目工作约定（低上下文模式）

《开局一座祠，家族全靠我》——Phaser 3 + TypeScript + Vite 的家族经营 H5 小游戏。

## 1. 路径铁律

| 用途 | 路径 |
|---|---|
| 唯一源码工程 | `C:\Users\hujing\Documents\ChatGPT\祖宗模拟器` |
| 旧静态交付目录（只读，不要开发） | `C:\Users\hujing\Documents\ChatGPT\游戏` |
| **接手专用交接说明（新线程/新模型先读）** | `豆包交接说明.md` |
| 交接文档 | `开发交接文档.md`（先读 §0 状态速览） |
| 剧情数值索引 | `剧情包与数值总览.md`（只读索引，再按需进分卷） |
| 上架包 | `package-dist\zu-zong-lamps-upload.zip`（git 忽略） |

## 2. 上下文预算（重要）

开工前按顺序读，够用就停：

1. 本文件（`AGENTS.md`）
2. `豆包交接说明.md`（自包含：路径、红线、待办 P0/P1/P2、验收清单）
3. `开发交接文档.md` 的 **§0 当前状态速览**（约 40 行）
4. 只读与本次任务相关的那一个分卷，例如改后宅只读 `docs/剧情数值/05-大宅后宅包.md`

**禁止整读**（会瞬间吃满上下文）：

- `dump-full.json`、`.task-tmp/**`、`dist/**`、`package-dist/**`、`art-source/**`
- `docs/剧情数值/10-经济与寿命.md` 以下的大文件不要一次性读，用 `Select-String` 定位行号后只取片段
- `src/scenes/FamilyScene.ts`（约 1 万行）先 grep 关键字，再读 ±60 行

查代码用「定位 → 片段」：

```powershell
Select-String -Path src\*.ts,src\**\*.ts -Pattern '关键字' | Select-Object -First 30
```

## 3. 硬红线

1. 存档主键 `zu-zong-family-state-v2` **永久不变**；存档格式版本见 `src/saveFormat.ts`。
2. Lamps `workSessionId = 5456299a-91dc-40f7-9f89-1400ba1da8b8`，更新作品必须沿用。
3. 游戏入口必须是根目录 `index.html`。
4. 禁止用户自由输入（昵称、问答），只能给预设选项。
5. 所有业务请求走 `lamps.common.request`。
6. 不要修改 `C:\Users\hujing\Documents\ChatGPT\游戏`。

## 4. 验证（改完必跑）

```powershell
cd C:\Users\hujing\Documents\ChatGPT\祖宗模拟器
node_modules\.bin\tsc.CMD -b          # 类型检查
node_modules\.bin\vite.CMD build      # 构建（约 20s）
```

发布前另跑：`pnpm verify:save-contract`、`pnpm verify:compat-assets`、`pnpm verify:dist`。

## 5. 当前状态（2026-10-30）

- **上架包压缩（2026-11-02，`03445e6`，已上传）**：zip 53.8 MB → **11.5 MB**、dist 28.85 → 14.79 MB。做法：① `cg/` `backgrounds/` `scenes/` 运行时只走 `.jpg`，构建期由 `vite.config.ts` 的 `drop-duplicate-opaque-webp` 删掉同名 WebP（−6.61 MB）；② `prepare-compat-assets.ps1` 的回退 PNG 改 256 色调色板、cutout 降 320 宽（14.9→8.27 MB）；③ BGM 1.43 MB→279 KB。**改图后必须重跑 `pnpm prepare:compat-assets`**，否则构建会保留 WebP 兜底。
- **本轮（2026-10-30）已落地并提交**：`65f20db` 后宅 v3 全量（宅斗暗涌/家学四道/月例账本/分家三方案+旁支/支线 A–D/子女养成，家事池收敛为 13 条）+ 皇城 CE6 九五之尊 / CE7 满门抄斩 + CG 图鉴（22 张，`localStorage: zu-zong-cg-unlocked`，**不在存档内**）；`c14649e` 后宅 15 张 CG 裁掉手机截图假状态栏、HH4/HH6 转正；`83b4055` 回收纹理时跳过仍在界面上的图（修 `drawImage of null`）。备份文件 `FamilyScene.ts.bak-assets-new` 已移到 `.task-tmp/`。
- 后宅与皇城 2026-10-30 之前的基线见下：

- 基线：`ff63d8a`；本轮五条异相 + 经济止血已提交为 `5452b50`；上一轮卡死点修复为 `29a0a11`（改 5 个源文件 + 新增 `src/mapChoiceLayout.ts`）。
- 已修硬锁：科举落榜可重考、地图遭遇可折返、后宅零银可暂缓、嫡系断绝旁支承嗣、全族入宫 `heirless` 结局、台谏反查扣行动力、继承预案扣 10 银。
- 已补五条空头异相：`天生丽质`（婚配候选全属性 +8）、`福星高照`（家事正向银钱 / 势力 +10%）、`寒门贵相`（科举 +8）、`鸿运当头`（传家宝 7→5 年）、`百折不挠`（体魄 <55 衰弱致死风险减半）。
- 经济止血：良田 1 级 32 银 / 升级 60，开局首年 +4；产业事故最低保 1 级；新增「重整家业」（1→2 级，66–132 银，不可套利）。
- **未修完**：低命中剧情与文案精度；其他异相之外的长线目标仍需补齐。中后期经济断层、成功局后期银钱过多、皇城 V1 死代码、出身/家训成长线、异相文案精度均已修（见 `docs/剧情数值/12-缺口与风险.md` §12.7）。
- **2026-11-02 夜新增**：纯挂机兜底「糊口营生」（`data.ts` 的 `idleLivelihoodIncome`，岁末结算前触发，只补缺口、不改分工不涨属性）。`sim-long3` 60 局由 `ruin 60` 变为 `none 60 / 有卡点 0`；`sim-long4` 会玩策略 30 局 `ruin 0 / none 30`。回归脚本 `.task-tmp/verify-idle-livelihood.cjs`。
- 回归脚本在 `.task-tmp/`（本地、不跟踪），改动后重跑 `node .task-tmp/build-cjs.mjs`、`verify-fixes5.cjs`、`verify-fixes6.cjs`、`verify-fixes7.cjs`。注意 `sim-long3/4` 使用 `Math.random()`，每次抽样结果不同，不是固定种子统计。

## 6. 工作方式

- 一次只推进一个可验证的改动，改完立刻 `tsc` + 写/跑回归脚本。
- 结论落盘到 `开发交接文档.md` §0，不要只留在对话里——上下文被压缩后，文档就是唯一记忆。
- 提交信息用中文，格式 `fix: ...` / `feat: ...` / `docs: ...`。
