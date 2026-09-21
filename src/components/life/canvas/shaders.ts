// 生命之塔的自定义材质 —— 让"时间"发生在 GPU 上
//
// 每个方块只有两个自有属性:
//   aWeek  第几周(0 起)
//   aRand  [0,1) 的稳定随机种子,让呼吸/闪烁不同步
// 位置与朝向仍然由 instanceMatrix 给(射线拾取也依赖它),但颜色、呼吸、
// 时间流动波、悬停高亮全在着色器里算,CPU 每帧只更新几个 uniform。

import * as THREE from 'three';
import type { Color } from 'three';

export const towerVertexShader = /* glsl */ `
attribute float aWeek;
attribute float aRand;

uniform float uHover;

varying float vWeek;
varying float vRand;
varying float vHover;
varying vec3  vWorld;
varying vec3  vNormalW;
varying vec2  vUv;
varying vec3  vCenter;
varying vec3  vLocal;

void main() {
  // 被悬停的方块原地放大(射线拾取仍按原尺寸,不影响命中)
  float hoverK = 1.0 - step(0.5, abs(aWeek - uHover));
  vHover = hoverK;

  vec4 localPos = vec4(position * (1.0 + hoverK * 0.6), 1.0);
  vec4 wp = modelMatrix * instanceMatrix * localPos;

  vLocal   = position;
  vUv      = uv;
  vWorld   = wp.xyz;
  vCenter  = vec3(instanceMatrix[3]);
  vNormalW = mat3(instanceMatrix) * normal;
  vWeek    = aWeek;
  vRand    = aRand;

  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

export const towerFragmentShader = /* glsl */ `
uniform float uTime;
uniform float uNowWeek;     // 已点亮的周数(放映模式下会逐格生长)
uniform float uHover;
uniform float uPulseY;      // 时间流动波当前所在的世界 Y
uniform float uPulseAmp;
uniform float uLeadLen;     // 揭示前沿的柔和长度,0 = 关闭
uniform vec3  uColorOld;
uniform vec3  uColorRecent;
uniform vec3  uColorNow;
uniform vec3  uColorFuture;
uniform vec3  uGlow;

varying float vWeek;
varying float vRand;
varying float vHover;
varying vec3  vWorld;
varying vec3  vNormalW;
varying vec2  vUv;
varying vec3  vCenter;
varying vec3  vLocal;

float hash11(float n) {
  return fract(sin(n * 127.1) * 43758.5453123);
}

void main() {
  float nowW  = uNowWeek;
  float lived = step(vWeek, nowW);
  float t     = clamp(vWeek / max(nowW, 1.0), 0.0, 1.0);

  // ---- 底色:已过的部分从暗余烬烧到近白,未到的极暗 ----
  vec3 emberCol = mix(uColorOld, uColorRecent, pow(t, 1.35));
  vec3 col = mix(uColorFuture, emberCol, lived);

  // 塔是自己发光的,不是被照亮的:越靠近当下烧得越旺
  col += uColorRecent * lived * (0.05 + 0.70 * pow(t, 3.0));
  col += uGlow * lived * pow(t, 6.0) * 0.6;

  // 当下那一格:白热
  float isNow = 1.0 - step(0.5, abs(vWeek - (nowW - 1.0)));
  col = mix(col, uColorNow * 1.35, isNow);

  // ---- 呼吸:已过段像余烬一样起伏,越靠近当下越明显 ----
  float breath = 0.5 + 0.5 * sin(uTime * 1.35 - vWeek * 0.055 + vRand * 6.2831);
  col *= 1.0 + breath * (0.10 + 0.30 * pow(t, 3.0)) * lived;

  // ---- 燃烧前沿:靠近当下的那几十周在闪 ----
  float nearBurn = exp(-pow((nowW - vWeek) / 26.0, 2.0)) * lived;
  float flick = 0.74 + 0.26 * hash11(floor(uTime * 5.0) + vWeek * 7.13 + vRand * 40.0);
  col *= mix(1.0, flick, nearBurn * 0.6);

  // ---- 时间流速:一道波沿塔身向上走 ----
  float band = exp(-pow((vWorld.y - uPulseY) / 5.5, 2.0)) * uPulseAmp;
  col += uGlow * band * 0.55;                        // 已过的部分被波照得更亮
  col += uGlow * band * (1.0 - lived) * 0.35;        // 没到的部分被短暂预告

  // ---- 揭示前沿:放映时"正在生成"的一段半亮 ----
  // uLeadLen 为 0(静止状态)时这一项必须严格关掉:指数会溢出成 inf,inf × 0 = NaN,
  // 而 NaN 会被 bloom 的模糊扩散到整帧,已点亮的塔身会整块变黑。所以先夹住指数再乘门控。
  float lead = max(uLeadLen, 0.001);
  float ahead = (1.0 - lived) * exp(-clamp((vWeek - nowW) / lead, -80.0, 80.0)) * step(0.001, uLeadLen);
  col += uColorRecent * ahead * 0.9;

  // ---- 圆柱面明暗:只做轻微调制,别把发光压暗 ----
  float theta = atan(vCenter.z, vCenter.x);
  col *= 0.87 + 0.20 * cos(theta - 1.1);

  // ---- 伪光照:主光只负责让方块有面差,不负责亮度 ----
  vec3 N = normalize(vNormalW);
  vec3 L = normalize(vec3(0.45, 0.72, 0.53));
  vec3 V = normalize(cameraPosition - vWorld);
  col *= 0.84 + 0.30 * max(dot(N, L), 0.0);
  col += vec3(1.0, 0.86, 0.68) * pow(1.0 - max(dot(N, V), 0.0), 2.6) * 0.28 * lived;

  // ---- 每个方块面上的发光边框:晶格感的来源 ----
  vec2 f = abs(vUv * 2.0 - 1.0);
  float edge = smoothstep(0.66, 1.0, max(f.x, f.y));
  col += uGlow * edge * (0.05 + 0.55 * lived);

  // ---- 远处淡出(替掉场景雾,免得和自定义材质打架) ----
  // 全景机位离塔约 220,起点放在 170 以外才不会把首屏压暗
  float d = length(cameraPosition - vWorld);
  col *= clamp(1.0 - (d - 170.0) / 400.0, 0.28, 1.0);

  // ---- 悬停:直接烧成白 ----
  col = mix(col, vec3(1.7), vHover * 0.95);

  gl_FragColor = vec4(col, 1.0);
}
`;

export interface TowerUniforms {
  uTime: { value: number };
  uNowWeek: { value: number };
  uHover: { value: number };
  uPulseY: { value: number };
  uPulseAmp: { value: number };
  uLeadLen: { value: number };
  uColorOld: { value: Color };
  uColorRecent: { value: Color };
  uColorNow: { value: Color };
  uColorFuture: { value: Color };
  uGlow: { value: Color };
  [key: string]: { value: unknown };
}

export function createTowerUniforms(): TowerUniforms {
  return {
    uTime: { value: 0 },
    uNowWeek: { value: 0 },
    uHover: { value: -1 },
    uPulseY: { value: 1e5 },
    uPulseAmp: { value: 1 },
    uLeadLen: { value: 0 },
    // THREE.Color 会把 sRGB 十六进制转换到线性工作空间,和后期链路一致
    uColorOld: { value: new THREE.Color('#6e2a08') },
    uColorRecent: { value: new THREE.Color('#ff9a3d') },
    uColorNow: { value: new THREE.Color('#fff4e2') },
    uColorFuture: { value: new THREE.Color('#141008') },
    uGlow: { value: new THREE.Color('#ffb066') },
  };
}
