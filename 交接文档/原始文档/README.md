# 祖脉 · 家族经营 H5 原型

这是《祖宗模拟器》玩法方向的 H5 原型工程。玩法数值与题材参考用户提供的资料，美术采用独立的“东方青铜 / 朱砂 / 米白”界面方向，不复刻原作素材。

## 技术选型

- **Phaser 3**：负责移动端触控、2D 场景、输入和渲染，适合竖屏 H5 游戏。
- **TypeScript**：把家族成员、资源、势力和事件状态做成可演进的数据结构。
- **Vite**：负责快速开发服务器与生产构建，便于后续部署到虎扑 H5 页面或小游戏容器。

## 当前原型

- 五步开局引导：朝代、国策、落脚地、家训
- 家族 / 产业 / 家事三页签
- 年份推进、产业年收益、族人年龄、分工成长、添丁和寿命结算
- 婚配、三种婚礼规格、外姓说媒
- 文试 / 武试科举、品级和退休扣除
- 女性族人选秀入宫、品级和断代风险
- 赶山 / 赶海、药材、珍宝与年度出行冷却
- 祭祖、宴席、成人礼、看戏、做寿五种民俗活动
- 数据驱动的随机家事与选项结算
- 继承候选、家主寿终和自动交接
- 手动存档、读档与刷新后的自动恢复
- 移动端竖屏画布：设计画布 390 宽，高度按上架平台容器比例自适应，
  容器给多大就铺多大，不会被整体缩小后在上方留出黑边

## 存档兼容与发版纪律

本游戏的主档和手动档都保存在玩家设备的 WebView `localStorage`。当前主档键
`zu-zong-family-state-v2` 是历史兼容键，后续版本必须保持不变；不要改成游戏
版本号拼接的新键，也不要在启动或更新时调用 `localStorage.clear()` 或删除主档键。

存档内容顶层仍保持原来的 `FamilyState` 结构，只增加内部格式标记。新版本会：

- 继续读取没有格式标记的历史直存对象；
- 通过 `src/saveFormat.ts` 做格式版本检查和迁移；
- 每次覆盖前保留上一份主档或手动档；
- 解析失败时保留原文，不用空状态覆盖；
- 遇到新版本暂不支持的格式时回退到备份，而不是清档。

以后增加或重命名存档字段时，先提高 `CURRENT_SAVE_FORMAT_VERSION`，在
`src/saveFormat.ts` 的迁移入口增加旧版本转换，再发布新写入格式。发布前至少验证：

1. 用上一版客户端生成存档，替换为新包后刷新，年份、族人、资源和手动档位仍能读取。
2. 模拟主档 JSON 损坏，确认上一版备份能恢复，且原文仍被保留。
3. 模拟存储写满或不可用，确认游戏提示保存失败，不显示虚假的“已保存”。
4. 确认新包根目录仍是 `index.html`，并在真实平台容器中测试一次更新流程。

### Lamps 更新要求

后续更新必须修改同一个作品，上传时把已有作品返回的 `workSessionId` 作为
`worksSessionId` 请求字段传回，不能每次创建新作品。项目提供的上传脚本会在缺少
已有作品 ID 时直接终止，避免误创建新作品。

```powershell
$env:LAMPS_AUTH_KEY = '<认证 Key>'
$env:LAMPS_WORKS_SESSION_ID = '<已有作品的 workSessionId>'
pnpm package:release
pnpm upload:release
```

上传前先执行 `pnpm build`，再把最新 `dist/` 内容压成 ZIP。
保持同一个作品和同一个存储键可以避免因换作品或换运行容器而读不到旧的
`localStorage`，但它不能抵御玩家清理应用数据、平台更换存储域或 WebView
存储被系统回收。

每次发布还必须执行 `pnpm verify:save-contract`。它会阻止主档键被改名、
`localStorage.clear()` 被重新加入，且会检查备份和格式迁移保护仍然存在。

如果需要跨设备、卸载重装后仍能恢复，必须增加服务端或平台原生持久化：
`localStorage` 只能作为本地缓存，不能作为唯一的长期存档。接入网络保存时，
Lamps 游戏内业务请求必须通过 `lamps.common.request`，并让服务端按玩家账号或
设备标识保存带格式版本的存档。

## 启动

```bash
pnpm install
pnpm dev
```

浏览器打开 `http://localhost:5173/`。

生产构建：

```bash
pnpm build
```

## 画布与适配

- 场景坐标写在 430 宽的“作者坐标系”里（`src/device.ts` 的 `DESIGN_WIDTH`），
  画布按平台的 390 宽出图，两者之间由 `LAYOUT_SCALE` 统一换算，界面代码不用改坐标。
- 画布高度在启动时按宿主容器（平台 WebView）的真实比例算出：画布与容器同比例时
  Phaser 的 `FIT` 缩放正好铺满，不会再出现两侧或上下留黑。
- 底部操作条、状态行、族谱缩放条等一律贴画布底边锚定，画布变矮也不会被裁掉。

## 打包上架

`pnpm build` 的产物在 `dist/`，根目录就是 `index.html`（Lamps 小游戏入口要求）。
把 `dist/` 内容压成 zip 后调用开放平台上传接口：

```bash
curl -X POST "https://lamps-api.hoorahgo.com/creator/openapi/upload" \
  -H "auth_key: <认证 Key>" \
  -F "file=@./package-dist/zu-zong-lamps-upload.zip" \
  -F "worksSessionId=<已有作品的 workSessionId>"
```

## 长期目录结构

根目录是当前正在开发的《祖宗模拟器》游戏本体；通用 H5 游戏运行时位于独立 workspace 包中。引擎包不包含本游戏的场景、玩法数据、美术资源或应用入口。

```text
祖宗模拟器/
├─ src/                         # 当前游戏代码
├─ assets/                      # 当前游戏资源
├─ public/                      # 当前游戏公共资源
└─ packages/
   └─ zu-zong-simulator-core/   # 可复用 H5 游戏开发运行时
```

构建独立引擎包：

```bash
pnpm build:engine
```

构建完成后，包位于 `packages/zu-zong-simulator-core/artifacts/`，安装和使用说明见 [packages/zu-zong-simulator-core/README.md](packages/zu-zong-simulator-core/README.md)。包内已打入 Phaser，其他项目不需要额外安装 Phaser。

## 下一步开发边界

当前规则层已经可以承载完整玩法循环，下一阶段主要是扩充事件和数值表、加入正式美术资源、补家族详情页和音效，并接入虎扑 H5 的登录与广告能力。
