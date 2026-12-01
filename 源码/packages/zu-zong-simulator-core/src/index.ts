import PhaserRuntime from 'phaser';

/** Bundled Phaser runtime. Consumers do not need to install Phaser separately. */
export const Phaser: any = PhaserRuntime;

export interface H5GameOptions {
  parent?: string | HTMLElement;
  width?: number;
  height?: number;
  backgroundColor?: string;
  scene?: unknown | unknown[];
  transparent?: boolean;
  antialias?: boolean;
}

export interface H5GameHandle {
  readonly canvas: HTMLCanvasElement | null;
  readonly scale: { refresh: () => void };
  destroy: (removeCanvas?: boolean, noReturn?: boolean) => void;
}

/** Create a Phaser game using the runtime bundled in this package. */
export function createH5Game(options: H5GameOptions = {}): H5GameHandle {
  const width = options.width ?? 430;
  const height = options.height ?? 860;
  const game = new PhaserRuntime.Game({
    type: PhaserRuntime.AUTO,
    parent: options.parent,
    backgroundColor: options.backgroundColor ?? '#111918',
    width,
    height,
    transparent: options.transparent ?? false,
    scale: {
      mode: PhaserRuntime.Scale.FIT,
      autoCenter: PhaserRuntime.Scale.CENTER_BOTH,
      width,
      height,
    },
    render: {
      antialias: options.antialias ?? true,
      pixelArt: false,
      roundPixels: true,
    },
    scene: options.scene,
  } as never);

  const refresh = (): void => {
    game.scale.refresh();
  };
  window.addEventListener('resize', refresh);

  return {
    get canvas() {
      return game.canvas;
    },
    scale: { refresh },
    destroy: (removeCanvas = true, noReturn = false) => {
      window.removeEventListener('resize', refresh);
      game.destroy(removeCanvas, noReturn);
    },
  };
}
