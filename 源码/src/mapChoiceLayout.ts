/**
 * 地图遭遇「选项 + 底部折返」的纯排版计算。
 *
 * 单独抽出来是为了能直接跑数值测试：遭遇在矮画布上最怕两件事，
 * 一是最后一条说明压住折返按钮，二是折返按钮被挤出画布。
 */

export interface MapChoiceLayout {
  /** 选项按钮高度 */
  buttonHeight: number;
  /** 说明文字相对按钮中心的缩进 */
  detailGap: number;
  /** 每一项占用的纵向步进 */
  steps: number[];
  /** 折返按钮中心 y */
  retreatY: number;
  retreatHeight: number;
  /** 选项区允许触及的最低边界 */
  contentLimit: number;
}

/** 折返按钮高度 */
const RETREAT_HEIGHT = 40;
/** 折返按钮中心距画布底边，留出按下的回弹空间 */
const RETREAT_BOTTOM_INSET = 42;
/** 选项区与折返按钮之间的最小空隙 */
const RETREAT_GAP = 6;

export function layoutMapChoices(
  startY: number,
  detailHeights: number[],
  designHeight: number,
): MapChoiceLayout {
  const retreatY = designHeight - RETREAT_BOTTOM_INSET;
  const contentLimit = retreatY - RETREAT_HEIGHT / 2 - RETREAT_GAP;
  // 每项步进 = 说明缩进 + 说明高度 + 4 像素间隙 + 下方按钮半高；
  // 正常排版保留 112 的步进，紧凑排版保留 106，视觉上仍是两次点击能分开的距离。
  const build = (buttonHeight: number, detailGap: number) => {
    const steps = detailHeights.map((height) => Math.max(
      buttonHeight + 58,
      detailGap + height + 4 + buttonHeight / 2,
    ));
    return { buttonHeight, detailGap, steps, total: steps.reduce((sum, step) => sum + step, 0) };
  };
  let layout = build(54, 34);
  if (startY + layout.total > contentLimit) layout = build(48, 30);
  let steps = layout.steps;
  // 极端窄屏（或以后塞进更长的文案）仍放不下时，按剩余空间平均分配；
  // 但每项至少保留「说明不被下一枚按钮压住」的高度。
  // 这种情况最后一条说明可能压到折返按钮下方，折返按钮始终最后绘制，
  // 因此仍然可见可点——宁可遮住文字，也不能让玩家失去唯一出口。
  if (startY + layout.total > contentLimit) {
    const evenStep = Math.max(0, (contentLimit - startY) / Math.max(1, detailHeights.length));
    steps = detailHeights.map((height) => Math.max(
      evenStep,
      layout.detailGap + height + 4 + layout.buttonHeight / 2,
    ));
  }
  return {
    buttonHeight: layout.buttonHeight,
    detailGap: layout.detailGap,
    steps,
    retreatY,
    retreatHeight: RETREAT_HEIGHT,
    contentLimit,
  };
}
