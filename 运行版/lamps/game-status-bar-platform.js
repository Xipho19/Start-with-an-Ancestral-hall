/**
 * 状态栏预留的游戏入口。
 * 向父页面要状态栏信息；父页面失败时用子页面自己的 env()。
 * 游戏代码只调 window.LampsGame.getStatusBarInfo / applyStatusBarSafeTop。
 *
 * 本地加固说明（协议未改，仍是 getStatusBarInfo + call-result）：
 * 平台包默认只问一次、1.5 秒就放弃。真机冷启动时父页面偶尔要 1.5 秒以上
 * 才回（低端机 WebView 正忙于解析首屏），而**超时之后到达的回包会被通道
 * 直接丢弃**——因为同一时刻再发一次请求也救不回来（第二次同样 1.5 秒超时）。
 * 结果 --sat 永远停在 env() 的 0，顶部控件被状态栏压住。
 *
 * 因此这里不靠「多发几次」，而是把**第一次请求本身的等待窗口**放宽到 3 秒：
 * 父页面 1.5–3 秒回包都能被同一个 waiter 正常接住。只有 3 秒仍无回音才退回
 * env()，且只发这一次，不会变成轮询、不会重复占用通道。
 */
(function (global) {
  "use strict";

  var HOST_TIMEOUT_MS = 3000;
  var SAT_VAR = "--sat";

  function bridge() {
    return global.__HOORAH_LAMPS_BRIDGE__;
  }

  function isUsableHeight(value) {
    return typeof value === "number" && isFinite(value) && value > 0;
  }

  function readEnvHeight() {
    var height = 0;
    try {
      var doc = global.document;
      if (!doc || !doc.documentElement) return 0;
      var probe = doc.createElement("div");
      probe.setAttribute("aria-hidden", "true");
      probe.style.cssText =
        "position:absolute;visibility:hidden;pointer-events:none;" +
        "padding-top:constant(safe-area-inset-top);" +
        "padding-top:env(safe-area-inset-top, 0px);";
      doc.documentElement.appendChild(probe);
      height = parseFloat(global.getComputedStyle(probe).paddingTop) || 0;
      if (probe.parentNode) probe.parentNode.removeChild(probe);
    } catch (_) {
      height = 0;
    }
    return isUsableHeight(height) ? height : 0;
  }

  function applySat(px) {
    var height = typeof px === "number" && isFinite(px) && px > 0 ? px : 0;
    try {
      var root = global.document && global.document.documentElement;
      if (root && root.style) {
        root.style.setProperty(SAT_VAR, height + "px");
      }
    } catch (_) {}
    return height;
  }

  function pickParentHeight(msg) {
    if (!msg || msg.ok === false || !msg.data || typeof msg.data !== "object") {
      return null;
    }
    var height = Number(msg.data.height);
    return isUsableHeight(height) ? height : null;
  }

  /** 不在 iframe 里（本地预览、独立打开）就别白等，直接用 env()。 */
  function inHostFrame() {
    try {
      return !!(global.parent && global.parent !== global);
    } catch (_) {
      return false;
    }
  }

  function askParent(timeoutMs) {
    var b = bridge();
    if (!b || typeof b.callHost !== "function") {
      return Promise.resolve(null);
    }
    return b
      .callHost("getStatusBarInfo", {}, timeoutMs || HOST_TIMEOUT_MS)
      .then(pickParentHeight)
      .catch(function () {
        return null;
      });
  }

  /** 问一次，等满 HOST_TIMEOUT_MS；不在 iframe 里就直接用 env()。 */
  function askParentOnce() {
    if (!inHostFrame()) {
      return Promise.resolve(null);
    }
    return askParent(HOST_TIMEOUT_MS);
  }

  function getStatusBarInfo() {
    var envHeight = readEnvHeight();
    return askParentOnce().then(function (parentHeight) {
      var height = parentHeight != null ? parentHeight : envHeight;
      return {
        ok: true,
        data: { height: height },
      };
    });
  }

  function applyStatusBarSafeTop() {
    applySat(readEnvHeight());
    return getStatusBarInfo().then(function (res) {
      applySat(res.data.height);
      return res;
    });
  }

  var api = global.LampsGame || {};
  api.getStatusBarInfo = getStatusBarInfo;
  api.applyStatusBarSafeTop = applyStatusBarSafeTop;
  if (!api.bridge) api.bridge = bridge;
  global.LampsGame = api;

  try {
    applyStatusBarSafeTop();
  } catch (_) {}
})(typeof window !== "undefined" ? window : globalThis);
