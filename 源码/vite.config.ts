import legacy from '@vitejs/plugin-legacy';
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';

// 版权横幅：即使产物被整包拷走，也能证明来源，便于维权取证。
const COPYRIGHT_BANNER =
  '/*! 开局一座祠，家族全靠我 | 版权所有 © 2026 | 未经授权禁止抓取、反编译、二次分发 */';

/**
 * CG / 场景插画 / 背景底图在运行时一律走 JPEG（见 src/compat.ts 的 assetUrl），
 * 因此产物里不需要再带同名的 WebP 副本。这里在构建收尾时删掉它们，
 * 省下约 6.6 MB 重复体积；同时校验 JPEG 确实存在，避免删成缺图。
 */
function dropDuplicateOpaqueWebp() {
  const opaqueDirs = ['cg', 'backgrounds', 'scenes'];

  function walk(dir: string): string[] {
    const result: string[] = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) result.push(...walk(full));
      else result.push(full);
    }
    return result;
  }

  return {
    name: 'drop-duplicate-opaque-webp',
    apply: 'build' as const,
    closeBundle() {
      const outDir = path.resolve('dist', 'assets');
      let removed = 0;
      let removedBytes = 0;
      for (const dir of opaqueDirs) {
        const full = path.join(outDir, dir);
        if (!fs.existsSync(full)) continue;
        for (const webpPath of walk(full)) {
          if (!webpPath.toLowerCase().endsWith('.webp')) continue;
          const jpgPath = webpPath.replace(/\.webp$/i, '.jpg');
          if (!fs.existsSync(jpgPath)) {
            // JPEG 缺失说明回退图没生成，宁可留着 WebP 也不能让产物缺图。
            continue;
          }
          removedBytes += fs.statSync(webpPath).size;
          fs.rmSync(webpPath, { force: true });
          removed += 1;
        }
      }
      if (removed > 0) {
        console.log(`[build] 移除 ${removed} 个重复 WebP 副本，节省 ${(removedBytes / 1048576).toFixed(2)} MB`);
      }
    },
  };
}

export default defineConfig({
  // 相对路径：作品包被平台挂在任意子路径下也能取到 assets / lamps，不被根路径写死
  base: './',
  plugins: [
    legacy({
      // 覆盖仍在使用的旧 Android WebView 运行时。
      // 现代浏览器继续走原生 ESM，只有不支持 ESM 的容器才下载 legacy 包。
      targets: ['chrome >= 49', 'android >= 5', 'safari >= 10.1'],
      modernPolyfills: false,
    }),
    dropDuplicateOpaqueWebp(),
  ],
  // 产物加固：不留调试断点、不保留 console 噪音、不保留注释（版权横幅除外）
  esbuild: {
    legalComments: 'none',
    drop: ['debugger'],
    pure: ['console.log', 'console.debug', 'console.info'],
  },
  build: {
    // Keep the emitted syntax executable by older WebView runtimes.
    target: 'es2018',
    // 关键：绝不产出 sourcemap。一旦带上 .map，产物等价于原始 TypeScript 源码。
    sourcemap: false,
    minify: 'esbuild',
    cssMinify: true,
    reportCompressedSize: false,
    rollupOptions: {
      output: {
        banner: COPYRIGHT_BANNER,
      },
    },
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
    watch: {
      // 本地验收会把 Chrome 的 user-data-dir 和截图放在工程内的 .task-tmp / .qa，
      // 这两个目录里全是高频写入的锁文件（Cookies 等）。Vite 默认监听整个工程根，
      // 一旦 watch 到被 Chrome 独占的文件就直接 EBUSY 崩掉 dev server（实测）。
      ignored: ['**/.task-tmp/**', '**/.qa/**', '**/package-dist/**'],
    },
  },
});
