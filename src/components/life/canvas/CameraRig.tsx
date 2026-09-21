// 镜头:分镜表 + 两条样条。滚动进度被映射成"第几格分镜"的连续值,
// 每一章有自己的构图;放映模式用同一条样条,按剧本推进。

import { useCallback, useEffect, useMemo, useRef } from 'react';
import type { MutableRefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { centerYOf, towerHeightOf } from './layout';
import { samplePlayback, type PlaybackState, type PlaybackTimeline } from './playback';

/** 八格分镜:0 = 首屏全景,1..7 = 七个章节的构图(塔局部坐标) */
export const SHOTS: Array<{ pos: [number, number, number]; look: [number, number, number]; fov: number }> = [
  { pos: [52, 24, 214], look: [0, 0, 0], fov: 42 },     // 0 全景:整塔入画,留出上下气口
  { pos: [62, -2, 88], look: [0, -6, 0], fov: 44 },    // 1 档案:斜四分之三
  { pos: [34, -16, 58], look: [0, -18, 0], fov: 48 },  // 2 身体:贴近燃烧段
  { pos: [22, -38, 66], look: [0, 24, 0], fov: 45 },   // 3 剩余:自下仰望未点亮的部分
  { pos: [0, 6, 196], look: [0, 0, 0], fov: 38 },      // 4 时间分配:正面对称
  { pos: [58, -54, 78], look: [0, 14, 0], fov: 44 },   // 5 人生阶段:低角度长焦
  { pos: [-54, -8, 74], look: [0, -14, 0], fov: 42 },  // 6 亲友:暖调近景
  { pos: [18, 76, 172], look: [0, 24, 0], fov: 41 },   // 7 还来得及:自塔顶俯瞰
];

const PLAYBACK_SHOTS = SHOTS.length - 1;
const INTRO_SECONDS = 3.6;

function easeInOutCubic(x: number) {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export interface OrbitState {
  azimuth: number;
  vel: number;
}

export function CameraRig({
  livedWeeks,
  totalWeeks,
  orbit,
  playback,
  timeline,
  onShotChange,
}: {
  livedWeeks: number;
  totalWeeks: number;
  orbit: MutableRefObject<OrbitState>;
  playback: MutableRefObject<PlaybackState>;
  timeline: PlaybackTimeline;
  onShotChange?: (shot: number) => void;
}) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;

  const posCurve = useMemo(
    () => new THREE.CatmullRomCurve3(SHOTS.map((s) => new THREE.Vector3(...s.pos)), false, 'catmullrom', 0.4),
    []
  );
  const lookCurve = useMemo(
    () => new THREE.CatmullRomCurve3(SHOTS.map((s) => new THREE.Vector3(...s.look)), false, 'catmullrom', 0.4),
    []
  );

  // ---- 把章节的真实文档位置量出来,作为分镜的锚点 ----
  const stops = useRef<number[]>([]);
  const measure = useCallback(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('[data-shot]'));
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const list: Array<{ shot: number; scroll: number }> = [];
    els.forEach((el, i) => {
      const rect = el.getBoundingClientRect();
      const center = rect.top + window.scrollY + rect.height / 2;
      list.push({
        shot: Number(el.dataset.shot ?? i + 1),
        scroll: Math.min(maxScroll, Math.max(0, center - window.innerHeight / 2)),
      });
    });
    list.sort((a, b) => a.shot - b.shot);
    stops.current = [0, ...list.filter((x) => x.shot >= 1).map((x) => x.scroll)];
  }, []);

  useEffect(() => {
    measure();
    const timers = [400, 1200, 2600].map((ms) => window.setTimeout(measure, ms));
    window.addEventListener('resize', measure);
    let ro: ResizeObserver | undefined;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => measure());
      ro.observe(document.body);
    }
    return () => {
      timers.forEach(window.clearTimeout);
      window.removeEventListener('resize', measure);
      ro?.disconnect();
    };
  }, [measure]);

  const scrollShot = useRef(0);
  useEffect(() => {
    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const s = Math.min(max, Math.max(0, window.scrollY));
      const arr = stops.current;
      if (arr.length < 2) {
        scrollShot.current = (s / max) * PLAYBACK_SHOTS;
        return;
      }
      let out = arr.length - 1;
      for (let k = 1; k < arr.length; k++) {
        if (s <= arr[k]) {
          const span = Math.max(1, arr[k] - arr[k - 1]);
          out = k - 1 + Math.min(1, Math.max(0, (s - arr[k - 1]) / span));
          break;
        }
      }
      scrollShot.current = out;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const pointer = useRef({ x: 0, y: 0 });
  const parallax = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  const smoothShot = useRef(0);
  const drift = useRef(0);
  const intro = useRef(0);
  const reportedShot = useRef(-1);

  const cur = useMemo(() => new THREE.Vector3(), []);
  const look = useMemo(() => new THREE.Vector3(), []);
  const driftQ = useMemo(() => new THREE.Quaternion(), []);
  const axisY = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const blendedLook = useMemo(() => new THREE.Vector3(), []);
  const targetPos = useMemo(() => new THREE.Vector3(), []);

  const introStart = useMemo(() => {
    const y = livedWeeks > 0 ? (Math.floor(livedWeeks / 52) * 1.45) - centerYOf(totalWeeks) : -centerYOf(totalWeeks);
    return { pos: new THREE.Vector3(15, y - 17, 27), look: new THREE.Vector3(0, y - 23, 0) };
  }, [livedWeeks, totalWeeks]);

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 1 / 30);
    const playing = playback.current.active;
    // 开场进度用真实流逝时间:软件渲染下帧率很低,按帧累加会拖成几十秒
    if (intro.current < 1) {
      const since = clock.getElapsedTime();
      intro.current = Math.min(1, since / INTRO_SECONDS);
    }

    // ---- 目标分镜 ----
    const target = playing
      ? samplePlayback(timeline, playback.current.t).shot
      : scrollShot.current;
    smoothShot.current = THREE.MathUtils.damp(smoothShot.current, target, playing ? 2.4 : 3.2, dt);
    const st = THREE.MathUtils.clamp(smoothShot.current, 0, PLAYBACK_SHOTS);

    // ---- 环绕:空闲自转 + 拖拽惯性 ----
    drift.current += dt * (playing ? 0.055 : 0.03);
    if (!playing) {
      orbit.current.azimuth += orbit.current.vel;
      orbit.current.vel *= 0.94;
      if (Math.abs(orbit.current.vel) < 1e-4) orbit.current.vel = 0;
    }

    posCurve.getPoint(st / PLAYBACK_SHOTS, cur);
    lookCurve.getPoint(st / PLAYBACK_SHOTS, look);

    driftQ.setFromAxisAngle(axisY, drift.current + orbit.current.azimuth);
    cur.applyQuaternion(driftQ);
    look.applyQuaternion(driftQ);

    // ---- 鼠标视差(阻尼,放映时减半) ----
    const pk = playing ? 0.45 : 1;
    parallax.current.x = THREE.MathUtils.damp(parallax.current.x, pointer.current.x * 5 * pk, 2.4, dt);
    parallax.current.y = THREE.MathUtils.damp(parallax.current.y, pointer.current.y * -3 * pk, 2.4, dt);
    cur.x += parallax.current.x;
    cur.y += parallax.current.y;

    // ---- fov 跟随分镜 ----
    const i0 = Math.floor(st);
    const i1 = Math.min(PLAYBACK_SHOTS, i0 + 1);
    const fov = SHOTS[i0].fov + (SHOTS[i1].fov - SHOTS[i0].fov) * (st - i0);
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }

    // ---- 开场:从燃烧段内部的一团火里拉升出来 ----
    let targetX: number;
    let targetY: number;
    let targetZ: number;
    if (intro.current < 1) {
      const k = easeInOutCubic(intro.current);
      targetPos.lerpVectors(introStart.pos, cur, k);
      blendedLook.lerpVectors(introStart.look, look, k);
      targetX = targetPos.x;
      targetY = targetPos.y;
      targetZ = targetPos.z;
      look.copy(blendedLook);
    } else {
      targetX = cur.x;
      targetY = cur.y;
      targetZ = cur.z;
    }

    // ---- 到位(帧率无关的阻尼) ----
    const lambda = intro.current < 1 ? 6.5 : playing ? 3.4 : 4.2;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, targetX, lambda, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, targetY, lambda, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, targetZ, lambda, dt);
    camera.lookAt(look);

    const roundedShot = Math.round(st);
    if (stops.current.length > 1 && roundedShot !== reportedShot.current) {
      reportedShot.current = roundedShot;
      onShotChange?.(roundedShot);
    }
  });

  return null;
}
