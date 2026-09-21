// 展馆环境:镜面地板 / 每十年一道环 / 当下信标 / 体积光柱 / 浮尘
// 全部围绕塔的几何约定摆放,不参与交互

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sparkles, MeshReflectorMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { FLOOR_H, RADIUS, TWIST, WEEKS_PER_YEAR, centerYOf, towerHeightOf, yearsOf } from './layout';

/** 光柱用的软边渐变贴图:横向两边淡出,纵向从光源往下衰减 */
function useShaftTexture() {
  return useMemo(() => {
    const w = 64;
    const h = 256;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d')!;
    const img = ctx.createImageData(w, h);
    for (let y = 0; y < h; y++) {
      const v = 1 - y / (h - 1); // 1 = 顶部(光源)
      for (let x = 0; x < w; x++) {
        const u = x / (w - 1);
        const uSoft = Math.sin(u * Math.PI); // 两边淡出
        const a = Math.pow(v, 2.1) * Math.pow(uSoft, 2.4);
        const i = (y * w + x) * 4;
        img.data[i] = 255;
        img.data[i + 1] = 226;
        img.data[i + 2] = 185;
        img.data[i + 3] = Math.round(a * 255);
      }
    }
    ctx.putImageData(img, 0, 0);
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, []);
}

function LightShafts({ totalWeeks }: { totalWeeks: number }) {
  const tex = useShaftTexture();
  const groupRef = useRef<THREE.Group>(null);
  const height = towerHeightOf(totalWeeks) + 56;

  const shafts = useMemo(() => {
    const list = [];
    const count = 5;
    for (let i = 0; i < count; i++) {
      const theta = (i / count) * Math.PI * 2 + 0.6;
      const dist = 34 + (i % 3) * 8; // 站在塔外,只做背景光,不切过塔身
      list.push({
        position: [dist * Math.cos(theta), 0, dist * Math.sin(theta)] as [number, number, number],
        tilt: [0.04 * ((i % 3) - 1), 0, 0.05 * ((i % 2) - 1)] as [number, number, number],
        radiusTop: 1.4 + (i % 3) * 0.5,
        radiusBottom: 4.2 + (i % 3) * 1.4,
        opacity: 0.022 + (i % 2) * 0.011,
        speed: 0.35 + i * 0.11,
      });
    }
    return list;
  }, []);

  useFrame(({ clock }) => {
    const group = groupRef.current;
    if (!group) return;
    group.children.forEach((child, i) => {
      const mat = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
      if (mat) mat.opacity = shafts[i].opacity * (0.72 + 0.28 * Math.sin(clock.elapsedTime * shafts[i].speed + i));
    });
  });

  return (
    <group ref={groupRef} position={[0, -centerYOf(totalWeeks), 0]}>
      {shafts.map((s, i) => (
        <mesh key={i} position={[s.position[0], height / 2 - 14, s.position[2]]} rotation={s.tilt}>
          <cylinderGeometry args={[s.radiusTop, s.radiusBottom, height, 28, 1, true]} />
          <meshBasicMaterial
            map={tex}
            transparent
            opacity={s.opacity}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}

/** 地板上那滩光:径向渐变,不能是实心圆盘,否则会切出一圈硬边 */
function usePoolTexture() {
  return useMemo(() => {
    const s = 256;
    const canvas = document.createElement('canvas');
    canvas.width = s;
    canvas.height = s;
    const ctx = canvas.getContext('2d')!;
    const img = ctx.createImageData(s, s);
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const dx = x / (s - 1) - 0.5;
        const dy = y / (s - 1) - 0.5;
        const d = Math.min(1, Math.sqrt(dx * dx + dy * dy) / 0.5); // 0 圆心,1 边缘
        const a = Math.pow(1 - d, 2.2);
        const i = (y * s + x) * 4;
        // 着色器材质不做色彩空间转换,这里直接写线性值,合成器最后会编成 sRGB
        img.data[i] = 255;
        img.data[i + 1] = 95;
        img.data[i + 2] = 30;
        img.data[i + 3] = Math.round(a * 255);
      }
    }
    ctx.putImageData(img, 0, 0);
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, []);
}

function NowBeacon({
  revealWeek,
  totalWeeks,
}: {
  /** 揭示前沿(第几周),就是塔上 uNowWeek 的那个值 */
  revealWeek: { value: number };
  totalWeeks: number;
}) {
  const ringRef = useRef<THREE.Mesh>(null);
  const beaconRef = useRef<THREE.Mesh>(null);
  const poolRef = useRef<THREE.Mesh>(null);
  const lightRef = useRef<THREE.PointLight>(null);
  const centerY = centerYOf(totalWeeks);
  const poolTex = usePoolTexture();

  const place = (week: number) => {
    const idx = Math.max(0, Math.floor(week) - 1);
    const yr = Math.floor(idx / WEEKS_PER_YEAR);
    const w = idx % WEEKS_PER_YEAR;
    return { y: yr * FLOOR_H - centerY, theta: w * ((Math.PI * 2) / WEEKS_PER_YEAR) + yr * TWIST };
  };

  const first = place(revealWeek.value);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;

    // 信标跟着揭示前沿爬:放映时它从塔底一路升上去,而不是钉死在"现实中的这一周"
    const { y, theta } = place(revealWeek.value);
    if (ringRef.current) ringRef.current.position.y = y;
    if (beaconRef.current) {
      beaconRef.current.position.set((RADIUS + 1.2) * Math.cos(theta), y + 0.4, (RADIUS + 1.2) * Math.sin(theta));
      beaconRef.current.scale.setScalar(1 + 0.18 * Math.sin(t * 3.1));
    }
    if (lightRef.current) {
      lightRef.current.position.set((RADIUS + 2.2) * Math.cos(theta), y + 1.2, (RADIUS + 2.2) * Math.sin(theta));
    }

    const ringMat = ringRef.current?.material as THREE.MeshBasicMaterial | undefined;
    if (ringMat) ringMat.opacity = 0.30 + 0.34 * (0.6 + 0.4 * Math.sin(t * 2.4));
    const bm = beaconRef.current?.material as THREE.MeshBasicMaterial | undefined;
    if (bm) bm.opacity = 0.75 + 0.25 * Math.sin(t * 3.1);
    const pm = poolRef.current?.material as THREE.MeshBasicMaterial | undefined;
    if (pm) pm.opacity = 0.44 + 0.09 * Math.sin(t * 2.0);
  });

  return (
    <group>
      {/* 当下那一年:一道亮环 */}
      <mesh ref={ringRef} position={[0, first.y, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[RADIUS + 0.3, 0.055, 12, 128]} />
        <meshBasicMaterial color="#ffdcb4" transparent opacity={0.6} toneMapped={false} />
      </mesh>

      {/* 当下那一周外侧的浮标 */}
      <mesh
        ref={beaconRef}
        position={[(RADIUS + 1.2) * Math.cos(first.theta), first.y + 0.4, (RADIUS + 1.2) * Math.sin(first.theta)]}
      >
        <sphereGeometry args={[0.32, 24, 24]} />
        <meshBasicMaterial color="#ffe9cf" transparent opacity={0.9} toneMapped={false} />
      </mesh>
      <pointLight
        ref={lightRef}
        position={[(RADIUS + 2.2) * Math.cos(first.theta), first.y + 1.2, (RADIUS + 2.2) * Math.sin(first.theta)]}
        intensity={52}
        distance={30}
        decay={2}
        color="#ffb066"
      />

      {/* 地板上的一滩光 */}
      <mesh ref={poolRef} position={[0, -centerY - 2.32, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[RADIUS * 7.2, RADIUS * 7.2]} />
        <meshBasicMaterial
          map={poolTex}
          transparent
          opacity={0.48}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

/** 每十年一道细环,给塔一个可读的刻度 */
function DecadeRings({ totalWeeks }: { totalWeeks: number }) {
  const years = yearsOf(totalWeeks);
  const centerY = centerYOf(totalWeeks);
  const decades = [];
  for (let d = 10; d < years; d += 10) decades.push(d);
  return (
    <group>
      {decades.map((d) => (
        <mesh key={d} position={[0, d * FLOOR_H - centerY, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[RADIUS + 0.16, 0.018, 8, 128]} />
          <meshBasicMaterial color="#8a6a3f" transparent opacity={0.5} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

/** 地板边缘的径向溶解:中间不透明,往外渐隐。
 *  地板如果留着一圈硬边,就会在暗场里切出一条地平线,所以让它自己化掉。 */
function useFloorDissolveTexture() {
  return useMemo(() => {
    const s = 512;
    const canvas = document.createElement('canvas');
    canvas.width = s;
    canvas.height = s;
    const ctx = canvas.getContext('2d')!;
    const img = ctx.createImageData(s, s);
    const inner = 0.2; // 半径 104 以内保持实心
    const outer = 0.42; // 半径 218 处完全透明,早于地板 260 的边界
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const dx = x / (s - 1) - 0.5;
        const dy = y / (s - 1) - 0.5;
        const d = Math.sqrt(dx * dx + dy * dy);
        let t = (d - inner) / (outer - inner);
        t = Math.min(1, Math.max(0, t));
        const a = 1 - t * t * (3 - 2 * t);
        const i = (y * s + x) * 4;
        const v = Math.round(a * 255);
        img.data[i] = v;
        img.data[i + 1] = v;
        img.data[i + 2] = v;
        img.data[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, []);
}

/** 一面很大的镜子地板:靠径向渐隐把远处吃掉,避免出现生硬的边界 */
function ReflectiveFloor({ totalWeeks }: { totalWeeks: number }) {
  const centerY = centerYOf(totalWeeks);
  const dissolve = useFloorDissolveTexture();
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -centerY - 2.4, 0]}>
      <planeGeometry args={[520, 520]} />
      <MeshReflectorMaterial
        alphaMap={dissolve}
        transparent
        blur={[300, 90]}
        resolution={1024}
        mixBlur={0.55}
        mixStrength={9}
        roughness={0.52}
        depthScale={1.05}
        minDepthThreshold={0.4}
        maxDepthThreshold={1.5}
        color="#1a1309"
        metalness={0.6}
        mirror={0.85}
      />
    </mesh>
  );
}

export function TowerEnvironment({
  revealWeek,
  totalWeeks,
}: {
  revealWeek: { value: number };
  totalWeeks: number;
}) {
  const centerY = centerYOf(totalWeeks);
  const height = towerHeightOf(totalWeeks);
  return (
    <group>
      <LightShafts totalWeeks={totalWeeks} />
      <NowBeacon revealWeek={revealWeek} totalWeeks={totalWeeks} />
      <DecadeRings totalWeeks={totalWeeks} />
      <ReflectiveFloor totalWeeks={totalWeeks} />
      {/* 塔内浮动的火星,两层不同尺度做出纵深 */}
      <Sparkles
        count={140}
        scale={[30, height + 24, 30]}
        position={[0, 0, 0]}
        size={3.2}
        speed={0.28}
        color="#ffb066"
        opacity={0.55}
      />
      <Sparkles count={90} scale={[16, height, 16]} size={1.6} speed={0.5} color="#ffe0bd" opacity={0.75} />
      <ambientLight intensity={0.28} />
      <directionalLight position={[20, 34, 14]} intensity={1.05} color="#ffe2c6" />
      <pointLight position={[-32, -centerY + 10, 26]} intensity={60} distance={90} decay={2} color="#e85d15" />
    </group>
  );
}
