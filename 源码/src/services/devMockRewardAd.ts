// 仅开发环境的模拟激励广告：本机自测时顶替真实广告位。
// 由场景在 import.meta.env.DEV 分支里动态载入，生产构建不会打包这个文件。
import type Phaser from 'phaser';
import { PLACEMENT_LABEL } from './rewardAd';
import type { RewardPlacement } from './rewardAd';

export interface DevMockAdHost {
  add: Phaser.GameObjects.GameObjectFactory;
  tweens: Phaser.Tweens.TweenManager;
  text(x: number, y: number, content: string, size: number, color?: number, weight?: string): Phaser.GameObjects.Text;
  button(x: number, y: number, label: string, onClick: () => void, color?: number, width?: number, height?: number): Phaser.GameObjects.Container;
  mount(obj: Phaser.GameObjects.GameObject): void;
  colors: { bg: number; panelRaised: number; amber: number; ink: number; line: number; jade: number };
}

export function runDevMockRewardAd(host: DevMockAdHost, placement: RewardPlacement): Promise<boolean> {
  const C = host.colors;
  return new Promise((resolve) => {
    const overlay = host.add.container(0, 0).setDepth(60);
    let settled = false;
    const finish = (rewarded: boolean): void => {
      if (settled) return;
      settled = true;
      overlay.destroy(true);
      resolve(rewarded);
    };
    overlay.add(host.add.rectangle(215, 430, 430, 860, C.bg, 0.94));
    overlay.add(host.add.rectangle(215, 420, 320, 240, C.panelRaised, 0.96)
      .setStrokeStyle(1.5, C.amber, 0.7));
    overlay.add(host.text(215, 320, '激励广告 · 开发模拟', 18, C.amber, '700').setOrigin(0.5));
    overlay.add(host.text(215, 352, PLACEMENT_LABEL[placement], 14, C.ink).setOrigin(0.5));
    overlay.add(host.add.rectangle(215, 400, 240, 6, C.line, 0.8));
    const barFill = host.add.rectangle(95, 400, 0, 6, C.jade, 0.95).setOrigin(0, 0.5);
    overlay.add(barFill);
    const claim = host.button(215, 486, '领取奖励', () => finish(true), C.jade, 180, 44);
    claim.setAlpha(0);
    overlay.add(claim);
    overlay.add(host.button(372, 312, '关闭', () => finish(false), C.panelRaised, 60, 32));
    host.tweens.add({
      targets: barFill,
      width: 240,
      duration: 1500,
      ease: 'linear',
      onComplete: () => { claim.setAlpha(1); },
    });
    host.mount(overlay);
  });
}
