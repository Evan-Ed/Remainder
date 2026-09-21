// 生命之塔的几何约定 —— Tower / Environment / CameraRig / 放映时间轴共用
// 塔身:每年一层,每层 52 格绕成一圈,层与层之间扭一点角度,形成螺旋晶格

export const WEEKS_PER_YEAR = 52;

export const RADIUS = 12.5;
export const FLOOR_H = 1.45;
export const CUBE = 0.85;
export const CUBE_DEPTH = 0.6;
export const TWIST = 0.1;

export function yearsOf(totalWeeks: number) {
  return Math.ceil(totalWeeks / WEEKS_PER_YEAR);
}

/** 塔身竖直中点在世界坐标里的偏移(塔整体以原点为中心) */
export function centerYOf(totalWeeks: number) {
  return ((yearsOf(totalWeeks) - 1) * FLOOR_H) / 2;
}

/** 第 week 周所在层的世界 Y */
export function yOfWeek(week: number, totalWeeks: number) {
  return Math.floor(week / WEEKS_PER_YEAR) * FLOOR_H - centerYOf(totalWeeks);
}

/** 第 week 周在环上的角度 */
export function thetaOfWeek(week: number) {
  return (week % WEEKS_PER_YEAR) * ((Math.PI * 2) / WEEKS_PER_YEAR) + Math.floor(week / WEEKS_PER_YEAR) * TWIST;
}

export function towerHeightOf(totalWeeks: number) {
  return (yearsOf(totalWeeks) - 1) * FLOOR_H;
}

/** 整数哈希 → [0,1),用于给每个方块一个稳定的随机种子(不依赖 Math.random,截图可复现) */
export function hash01(n: number) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}
