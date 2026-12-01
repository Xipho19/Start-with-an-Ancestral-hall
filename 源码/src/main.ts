import './style.css';
import { CANVAS_WIDTH, DEVICE_DPR, DESIGN_WIDTH, LAYOUT_SCALE, resolveDesignHeight } from './device';
import type Phaser from 'phaser';

/**
 * 画布尺寸不能放在模块顶层算。
 *
 * `resolveDesignHeight()` 量的是 #game 容器的真实比例，而 #game 的高度是
 * `100dvh - var(--sat)`。平台脚本要等一次 IPC 才知道状态栏高度，模块顶层
 * 求值时 --sat 还是 0，画布就会按「整屏」比例定死在旧高度；等 --sat 到达后
 * 容器变矮，Phaser 的 FIT 只能等比缩小，真机上表现为左右各一条黑边。
 * 因此改成 boot 里等安全区定稿之后再量（见 resolveRenderSize）。
 */
let game: Phaser.Game | undefined;
let bootReady = false;
let bootTimeout: number | undefined;
let bootSlowTimer: number | undefined;

/**
 * 等平台回包状态栏高度的上限。
 *
 * 平台脚本自己向父页面等 3s（见 public/lamps/game-status-bar-platform.js，
 * 原版是 1.5s，真机冷启动常来不及）。这里必须比它更长，否则会出现
 * 「我们先量完容器，状态栏高度才到」的错序：
 * 画布按整屏比例定死，安全区一到容器变矮，FIT 只能把画面整体缩小、留边。
 * 多等这一小段只影响启动页多转 1–2 秒，却能让画布比例一次就对。
 * 父页面完全不回包时在 3.1s 自然结束，不会无限等。
 */
const STATUS_BAR_WAIT_MS = 3100;
/**
 * 等平台脚本挂上 window.LampsGame 的上限。
 * Vite 生产构建会把入口 module 提升到 <head>，比 body 里 defer 的 lamps 脚本
 * 先执行；dev 与 build 顺序不一致，直接读会拿到 undefined。
 */
const STATUS_BAR_API_WAIT_MS = 300;

type StatusBarHost = {
  applyStatusBarSafeTop?: () => Promise<unknown> | unknown;
  getStatusBarInfo?: () => Promise<{ ok?: boolean; data?: { height?: number } }>;
};

function readStatusBarHost(): StatusBarHost | undefined {
  return (window as unknown as { LampsGame?: StatusBarHost }).LampsGame;
}

/** 轮询等待平台脚本就绪；超时返回 undefined，不影响启动。 */
function waitForStatusBarHost(timeoutMs: number): Promise<StatusBarHost | undefined> {
  return new Promise((resolve) => {
    const deadline = Date.now() + timeoutMs;
    const tick = (): void => {
      const host = readStatusBarHost();
      if (host) {
        resolve(host);
        return;
      }
      if (Date.now() >= deadline) {
        resolve(undefined);
        return;
      }
      window.setTimeout(tick, 16);
    };
    tick();
  });
}

/** 读平台脚本写下的 --sat（CSS 像素）。读不到按 0。 */
function readSafeTopVar(): number {
  try {
    const raw = window.getComputedStyle(document.documentElement).getPropertyValue('--sat');
    const value = Number.parseFloat(raw);
    return Number.isFinite(value) && value > 0 ? value : 0;
  } catch {
    return 0;
  }
}

/**
 * 启动前先把状态栏安全区定下来，让 --sat 落定后再量容器。
 * 平台脚本自己会先写 env() 兜底、再用父页面回包覆盖；这里只需要等它一趟，
 * 并把「回包晚于超时」的情况也接住（下面 MutationObserver 会重排画布）。
 */
async function settleStatusBarSafeArea(): Promise<void> {
  const host = readStatusBarHost() ?? (await waitForStatusBarHost(STATUS_BAR_API_WAIT_MS));
  const apply = host && host.applyStatusBarSafeTop;
  if (!host || typeof apply !== 'function') return;
  try {
    await Promise.race([
      Promise.resolve(apply.call(host)),
      new Promise<void>((resolve) => {
        window.setTimeout(resolve, STATUS_BAR_WAIT_MS);
      }),
    ]);
  } catch {
    // 平台脚本异常不能阻塞启动，退回安全区 0。
  }
}

/**
 * 等浏览器把 --sat 引起的布局真正算完。
 * 只读 getComputedStyle 不会强制回流，紧接着量 clientHeight 可能还是旧值；
 * 读一次 offsetHeight 再交给两帧 rAF，FIT 才能拿到扣掉安全区后的真实容器。
 */
function waitForLayoutAfterSafeTop(): Promise<void> {
  return new Promise((resolve) => {
    const host = document.getElementById('game');
    if (host) void host.offsetHeight;
    if (typeof window.requestAnimationFrame !== 'function') {
      window.setTimeout(resolve, 32);
      return;
    }
    window.requestAnimationFrame(() => window.requestAnimationFrame(() => resolve()));
  });
}

/**
 * 按当前容器比例算出渲染尺寸。
 *
 * 画布 = 390×按容器比例算出的高度：画布与容器同比例时 Phaser 的 FIT 缩放正好
 * 铺满，平台给多大就占多大，不会再被缩小后在两侧留黑边。
 * 界面坐标仍写在 430 宽的作者坐标系里，由 LAYOUT_SCALE 统一换算到 390 画布。
 * 必须在状态栏安全区定值之后再调用。
 */
function resolveRenderSize(): { renderWidth: number; renderHeight: number; designHeight: number } {
  const designHeight = resolveDesignHeight(DESIGN_WIDTH);
  const canvasHeight = Math.round(designHeight * LAYOUT_SCALE);
  // Render at a bounded device pixel resolution for crisp visuals without
  // allocating a multi-million-pixel canvas on older WebViews.
  return {
    renderWidth: Math.max(1, Math.round(CANVAS_WIDTH * DEVICE_DPR)),
    renderHeight: Math.max(1, Math.round(canvasHeight * DEVICE_DPR)),
    designHeight,
  };
}

/**
 * 主循环兜底计数：只用于本地排查与「连续异常」判定，不上报，也不写存档。
 */
const loopFaultStat = { total: 0, streak: 0, lastAt: 0, lastMessage: '' };

/**
 * 给 Phaser 主循环加一层保险。
 *
 * 背景（必须保留这段说明）：Phaser 的 `RequestAnimationFrame.step()` 是
 *
 * ```js
 * _this.callback(time);              // ← 这里抛异常
 * if (_this.isRunning) requestAnimationFrame(step);   // ← 就永远不会执行
 * ```
 *
 * 只要任何一次场景 update / tween / 弹窗回调抛出异常，浏览器不再排下一帧，
 * 整个游戏会**永久冻结**：画面停在最后一帧，点击、计时器、补间全部失效，
 * 玩家只能杀进程重进。这在手机上就是「玩到一半卡死」。
 *
 * 这里把 `TimeStep.callback` 包一层 try/catch：单帧异常被吞掉并记录，下一帧
 * 照常推进。真正的逻辑错误依旧要在开发期修掉——这层只保证玩家不会因为一次
 * 未预料的边界情况丢掉整局进度。
 */
function installLoopGuard(target: Phaser.Game): void {
  type GuardedTimeStep = {
    callback: (time: number, delta: number) => void;
    start: (cb: (time: number, delta: number) => void) => unknown;
    __guardPatched?: boolean;
  };
  const timeStep = target.loop as unknown as GuardedTimeStep;
  if (!timeStep) return;

  const wrap = (callback: (time: number, delta: number) => void): ((time: number, delta: number) => void) => {
    return function guardedStep(this: unknown, time: number, delta: number): void {
      try {
        callback.call(this, time, delta);
        loopFaultStat.streak = 0;
      } catch (error) {
        loopFaultStat.total += 1;
        loopFaultStat.streak += 1;
        loopFaultStat.lastAt = Date.now();
        loopFaultStat.lastMessage = error instanceof Error ? error.message : String(error);
        // 同一个错误每帧刷屏会拖垮低端机控制台，这里按约 1 秒节流。
        if (loopFaultStat.streak === 1 || loopFaultStat.streak % 60 === 0) {
          console.error('[loop] 主循环异常已跳过，游戏继续运行：', error);
        }
      }
    };
  };

  // Game 构造时可能还没 boot（等 DOMContentLoaded），boot 里会重新赋值
  // TimeStep.callback。所以既包当前回调，也接管 start，保证两种时序都装上。
  if (!timeStep.__guardPatched) {
    timeStep.__guardPatched = true;
    const originalStart = timeStep.start;
    timeStep.start = function patchedStart(cb: (time: number, delta: number) => void) {
      return originalStart.call(this, wrap(cb));
    };
  }
  if (typeof timeStep.callback === 'function') {
    timeStep.callback = wrap(timeStep.callback);
  }

  // 便于真机排查：玩家截图这一行就能确认是不是走到了兜底分支。
  (window as unknown as { __loopFaultStat?: typeof loopFaultStat }).__loopFaultStat = loopFaultStat;
}

const BOOT_SLOW_NOTICE_MS = 10000;
const BOOT_TIMEOUT_MS = 45000;

function setBootMessage(message: string): void {
  const messageElement = document.getElementById('boot-message');
  if (messageElement) messageElement.textContent = message;
}

/**
 * 启动失败时给玩家一句环境摘要（机型档位 / 像素密度 / 视口）。
 * 真机问题（如鸿蒙 ArkWeb）无法本地复现，玩家截图这一行就能定位到具体环境。
 */
function bootEnvironmentTag(): string {
  if (typeof window === 'undefined') return '';
  const userAgent = typeof navigator === 'undefined' ? '' : navigator.userAgent || '';
  const flavor = /HarmonyOS|OpenHarmony|ArkWeb/i.test(userAgent) ? '鸿蒙'
    : /iPhone|iPad|iPod/i.test(userAgent) ? 'iOS'
      : /Android/i.test(userAgent) ? '安卓'
        : '桌面';
  const dpr = Math.round((window.devicePixelRatio || 1) * 100) / 100;
  return `${flavor} · ${dpr}x · ${window.innerWidth}×${window.innerHeight}`;
}

function hideBootScreen(): void {
  if (bootTimeout !== undefined) {
    window.clearTimeout(bootTimeout);
    bootTimeout = undefined;
  }
  if (bootSlowTimer !== undefined) {
    window.clearTimeout(bootSlowTimer);
    bootSlowTimer = undefined;
  }
  const screen = document.getElementById('boot-screen');
  if (!screen) return;
  screen.setAttribute('hidden', '');
  screen.removeAttribute('data-state');
}

function showBootError(error: unknown): void {
  if (bootReady) return;
  const detail = error instanceof Error ? error.message : String(error);
  console.error('[boot] 游戏启动失败', detail);
  if (bootTimeout !== undefined) {
    window.clearTimeout(bootTimeout);
    bootTimeout = undefined;
  }
  if (bootSlowTimer !== undefined) {
    window.clearTimeout(bootSlowTimer);
    bootSlowTimer = undefined;
  }
  const screen = document.getElementById('boot-screen');
  if (!screen) return;
  screen.removeAttribute('hidden');
  screen.setAttribute('data-state', 'error');
  const environment = bootEnvironmentTag();
  setBootMessage(environment ? `游戏启动失败，请点击重试。\n（${environment}）` : '游戏启动失败，请点击重试。');
  const retry = document.getElementById('boot-retry');
  if (retry) retry.removeAttribute('hidden');
}

function isLikelyGameError(error: unknown, filename = ''): boolean {
  const detail = `${filename} ${error instanceof Error ? error.stack || error.message : String(error)}`;
  // Lamps' optional ad bridge is loaded before the game entry. Its runtime
  // failure must not hide a playable game behind the boot error screen.
  return !/\/lamps\//i.test(detail);
}

// 兼容部分旧 WebView：模块加载、Canvas 创建或首场景初始化失败时，
// 至少给玩家可见反馈，不留下黑屏。资源元素的 404 不等于启动崩溃，
// 否则平台广告脚本或图标加载失败会把正常游戏误判成“打不开”。
window.addEventListener('error', (event) => {
  if (event.target && event.target !== window) return;
  if (!bootReady && isLikelyGameError(event.error ?? event.message, event.filename)) {
    showBootError(event.error ?? event.message);
  }
});
window.addEventListener('unhandledrejection', (event) => {
  const reason = (event as Event & { reason?: unknown }).reason;
  if (!bootReady && isLikelyGameError(reason)) showBootError(reason);
});
window.addEventListener('family-game-ready', () => {
  bootReady = true;
  hideBootScreen();
});
document.getElementById('boot-retry')?.addEventListener('click', () => {
  // Chunk files can change after a platform update. A cache-busting reload
  // lets iOS WebView discard a stale HTML/module combination.
  const retryUrl = new URL(window.location.href);
  retryUrl.searchParams.set('_bootRetry', String(Date.now()));
  window.location.replace(retryUrl.href);
});

async function boot(): Promise<void> {
  setBootMessage('正在启动游戏...');
  bootSlowTimer = window.setTimeout(() => {
    if (!bootReady) setBootMessage('网络较慢，仍在加载游戏，请稍候...');
  }, BOOT_SLOW_NOTICE_MS);
  bootTimeout = window.setTimeout(() => {
    if (!bootReady) showBootError(new Error('boot timeout'));
  }, BOOT_TIMEOUT_MS);
  // 先只加载引擎并创建轻量启动场景。完整场景包含大量玩法代码与资源表，
  // 延迟到启动场景完成首帧后再请求，避免低端 WebView 在首屏阶段同时解析
  // 两个大模块而卡在黑屏。
  setBootMessage('正在加载游戏资源...');
  const phaserModule = import('phaser');
  // 引擎加载与状态栏确认互不依赖，并行等待，避免串行多花一次 IPC。
  await settleStatusBarSafeArea();
  await waitForLayoutAfterSafeTop();
  const { renderWidth, renderHeight } = resolveRenderSize();
  const { default: PhaserRuntime } = await phaserModule;
  setBootMessage('正在进入游戏...');

  class BootScene extends PhaserRuntime.Scene {
    constructor() {
      super('boot');
    }

    create(): void {
      this.cameras.main.setBackgroundColor('#111918');
      this.add.text(
        this.scale.width / 2,
        this.scale.height / 2,
        '正在加载游戏资源...',
        {
          color: '#d7ddd6',
          fontFamily: 'Noto Sans SC, Microsoft YaHei, sans-serif',
          fontSize: `${Math.max(14, Math.round(16 * LAYOUT_SCALE))}px`,
        },
      ).setOrigin(0.5);

      const loadFamilyScene = (): void => {
        void import('./scenes/FamilyScene')
          .then(({ FamilyScene }) => {
            this.scene.add('family', FamilyScene, true);
            this.scene.stop('boot');
          })
          .catch(showBootError);
      };
      // requestAnimationFrame 让启动场景先完成一次可见绘制；极旧 WebView
      // 没有该 API 时回退到 setTimeout，不能因为兼容兜底本身阻塞启动。
      if (typeof window.requestAnimationFrame === 'function') {
        window.requestAnimationFrame(() => loadFamilyScene());
      } else {
        window.setTimeout(loadFamilyScene, 0);
      }
    }
  }

  // Canvas 避免旧 WebView 创建 WebGL context 失败后黑屏。
  game = new PhaserRuntime.Game({
    type: PhaserRuntime.CANVAS,
    parent: 'game',
    backgroundColor: '#111918',
    width: renderWidth,
    height: renderHeight,
    scale: {
      mode: PhaserRuntime.Scale.FIT,
      autoCenter: PhaserRuntime.Scale.CENTER_BOTH,
      width: renderWidth,
      height: renderHeight,
    },
    dom: {
      createContainer: true,
    },
    input: {
      // 双指缩放需要多个触摸指针；Phaser 默认只启用 1 个。
      activePointers: 3,
    },
    render: {
      // 这是非像素风界面；即使宿主只报告 1 倍 DPR，也不能关闭边缘平滑。
      antialias: true,
      pixelArt: false,
      roundPixels: false,
    },
    scene: [BootScene],
  });

  // 容器尺寸变化时只刷新缩放，不重载整个游戏。
  window.addEventListener('resize', () => {
    game?.scale.refresh();
  });

  // 必须在 Game 构造之后立刻装：boot() 结束时第一帧已经排上，但首次回调
  // 还在下一帧，来得及接住启动阶段抛出的异常。
  installLoopGuard(game);

  // 暴露到全局，便于真机 / 桌面调试与 QA 脚本访问场景。
  (window as unknown as { game: Phaser.Game }).game = game;

  // 平台脚本回包可能晚于启动（超时兜底走完才到达 --sat）。CSS 变量变化不会
  // 派发 window resize，而 Phaser 的 refresh() 只吃 ScaleManager 缓存的父容器
  // 尺寸，所以必须先 getParentBounds() 重读一次，再 refresh()，否则画布会按旧
  // 高度适配、真机上上下被裁。监听 :root style 即可覆盖「--sat 后到」这条路径。
  const safeTopRoot = document.documentElement;
  let safeTopFrame = 0;
  let lastSafeTop = readSafeTopVar();
  const syncCanvasToSafeTop = (): void => {
    safeTopFrame = 0;
    if (!game) return;
    try {
      game.scale.getParentBounds();
    } catch {
      // 极旧实现没有该方法时直接 refresh，行为与之前一致。
    }
    game.scale.refresh();
  };
  const scheduleSafeTopSync = (): void => {
    if (typeof window.requestAnimationFrame !== 'function') {
      syncCanvasToSafeTop();
      return;
    }
    if (safeTopFrame) window.cancelAnimationFrame(safeTopFrame);
    safeTopFrame = window.requestAnimationFrame(syncCanvasToSafeTop);
  };
  const onSafeTopMaybeChanged = (): void => {
    const current = readSafeTopVar();
    if (current === lastSafeTop) return;
    lastSafeTop = current;
    scheduleSafeTopSync();
  };
  if (typeof MutationObserver === 'function') {
    new MutationObserver(onSafeTopMaybeChanged).observe(safeTopRoot, {
      attributes: true,
      attributeFilter: ['style'],
    });
    // 平台脚本也可能在本文件挂监听之前就写完了 --sat，补一次。
    scheduleSafeTopSync();
  } else {
    // 极旧 WebView 没有 MutationObserver：按平台脚本的回包时机补两次。
    window.setTimeout(scheduleSafeTopSync, 800);
    window.setTimeout(scheduleSafeTopSync, 2000);
  }

  // ── 状态栏高度「迟到」自愈 ───────────────────────────────────────────────
  // 平台脚本向父页面要高度时只等一次；父页面回得比超时更晚时，那次请求已经
  // 被 reject 掉，回包到达时没有任何 waiter 接住，--sat 就永远停在 env() 的
  // 兜底值（很多 WebView 里是 0）。表现为顶部控件被状态栏压住，且因为
  // MutationObserver 只在变量「变化」时触发，这种情况根本不会自愈。
  // 这里在启动后补两次有限的重问：每次都会重新向父页面发一次请求，拿到高度
  // 就写 --sat，监听器随后把画布重新适配一遍。
  // 时间点排在平台脚本的 3s 窗口之后；总次数写死，不会退化成轮询。
  const STATUS_BAR_RETRY_DELAYS = [3400, 8000];
  STATUS_BAR_RETRY_DELAYS.forEach((delay) => {
    window.setTimeout(() => {
      const host = readStatusBarHost();
      const apply = host && host.applyStatusBarSafeTop;
      if (typeof apply !== 'function') return;
      try {
        void Promise.resolve(apply.call(host)).then(() => {
          // 有些实现只改 CSS 变量、不触发 style 属性观察（例如改的是
          // 样式表节点），这里再主动比一次，保证画布会跟着重排。
          onSafeTopMaybeChanged();
        }).catch(() => {});
      } catch {
        // 平台脚本异常不能影响游戏主流程。
      }
    }, delay);
  });
  window.addEventListener('orientationchange', () => {
    // 转屏后 env() 与父页面高度都会变，等布局稳定再适配一次。
    window.setTimeout(() => {
      void (readStatusBarHost()?.applyStatusBarSafeTop?.() ?? Promise.resolve());
      window.setTimeout(scheduleSafeTopSync, 120);
    }, 300);
  });
  window.addEventListener('pageshow', onSafeTopMaybeChanged);
}

void boot().catch(showBootError);
