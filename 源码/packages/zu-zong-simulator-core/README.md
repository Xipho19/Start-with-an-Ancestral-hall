# zu-zong-simulator-core

Standalone H5 game development runtime for the workspace. It bundles Phaser into the generated ESM/CommonJS files, so consumer game projects do not need to install Phaser separately.

Build from the workspace root:

```bash
pnpm build:engine
```

The local tarball is generated at:

```text
packages/zu-zong-simulator-core/artifacts/zu-zong-simulator-core-0.1.0.tgz
```

Install it in another Vite + TypeScript game project:

```bash
pnpm add "../祖宗模拟器/packages/zu-zong-simulator-core/artifacts/zu-zong-simulator-core-0.1.0.tgz"
```

Usage:

```ts
import { createH5Game, Phaser } from 'zu-zong-simulator-core';

class MainScene extends Phaser.Scene {
  create() {
    this.add.text(20, 20, 'My H5 Game');
  }
}

createH5Game({ parent: 'game', scene: [MainScene] });
```

This package does not contain the current game's scenes, data, assets, or application entry point.
