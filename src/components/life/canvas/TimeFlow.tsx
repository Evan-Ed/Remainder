// 时间在这台机器上流动的方式:呼吸、燃烧前沿的闪烁、沿塔上升的时间波、
// 以及放映模式下"逐格生长"的揭示。
// 每帧只改几个 uniform,塔的 4420 个方块在 GPU 上各自反应。

import { useRef } from 'react';
import type { MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { centerYOf, towerHeightOf } from './layout';
import { samplePlayback, type PlaybackState, type PlaybackTimeline } from './playback';
import type { TowerUniforms } from './shaders';

const AMBIENT_PERIOD = 12.5; // 常规时间波:走一趟 + 停一会儿
const AMBIENT_TRAVEL = 7.8;
const WAVE_PERIOD = 2.6; // 放映里的未来波:连续几趟

function easeInOut(x: number) {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export function TimeFlow({
  livedWeeks,
  totalWeeks,
  uniforms,
  playback,
  timeline,
}: {
  livedWeeks: number;
  totalWeeks: number;
  uniforms: TowerUniforms;
  playback: MutableRefObject<PlaybackState>;
  timeline: PlaybackTimeline;
}) {
  const centerY = centerYOf(totalWeeks);
  const bottomY = -centerY - 1.5;
  const topY = centerY + 1.5;
  const nowWeek = useRef(livedWeeks);
  const glow = useRef(uniforms.uGlow.value.clone());

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 1 / 30);
    const t = clock.elapsedTime;
    const playing = playback.current.active;
    const sample = playing ? samplePlayback(timeline, playback.current.t) : null;

    // ---- 点亮到第几周 ----
    const targetWeek = sample ? sample.reveal : livedWeeks;
    nowWeek.current = THREE.MathUtils.damp(nowWeek.current, targetWeek, 9, dt);
    uniforms.uNowWeek.value = nowWeek.current;

    // ---- 揭示前沿:放映时正在"长出来"的那一段半亮 ----
    const targetLead = sample ? sample.lead ?? 0 : 0;
    uniforms.uLeadLen.value = THREE.MathUtils.damp(uniforms.uLeadLen.value, targetLead, 6, dt);

    // ---- 时间波 ----
    const wave = sample?.wave ?? 0;
    if (wave > 0.01) {
      const phase = (t % WAVE_PERIOD) / WAVE_PERIOD;
      uniforms.uPulseY.value = THREE.MathUtils.lerp(bottomY, topY, easeInOut(phase));
      uniforms.uPulseAmp.value = THREE.MathUtils.damp(uniforms.uPulseAmp.value, wave * 1.9, 8, dt);
    } else {
      const phase = t % AMBIENT_PERIOD;
      if (phase < AMBIENT_TRAVEL) {
        uniforms.uPulseY.value = THREE.MathUtils.lerp(bottomY, topY, easeInOut(phase / AMBIENT_TRAVEL));
        uniforms.uPulseAmp.value = THREE.MathUtils.damp(uniforms.uPulseAmp.value, 1, 6, dt);
      } else {
        uniforms.uPulseY.value = 1e5;
        uniforms.uPulseAmp.value = THREE.MathUtils.damp(uniforms.uPulseAmp.value, 0.25, 3, dt);
      }
    }

    // ---- 时间本身 ----
    uniforms.uTime.value = t;

    // ---- 波来的时候整体更暖一点 ----
    const warmth = 1 + uniforms.uPulseAmp.value * 0.12;
    uniforms.uGlow.value
      .copy(glow.current)
      .multiplyScalar(THREE.MathUtils.clamp(warmth, 0.9, 1.6));
  });

  return null;
}
