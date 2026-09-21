// 塔体:4420 个方块一次 draw call,材质颜色全部由着色器计算

import { useCallback, useLayoutEffect, useMemo, useRef } from 'react';
import type { RefObject } from 'react';
import * as THREE from 'three';
import { CUBE, CUBE_DEPTH, FLOOR_H, RADIUS, TWIST, WEEKS_PER_YEAR, centerYOf, hash01 } from './layout';
import { towerFragmentShader, towerVertexShader, type TowerUniforms } from './shaders';

interface TowerProps {
  totalWeeks: number;
  uniforms: TowerUniforms;
  onHover: (info: { index: number; x: number; y: number } | null) => void;
  onSelect: (index: number) => void;
}

export function Tower({ totalWeeks, uniforms, onHover, onSelect }: TowerProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const centerY = centerYOf(totalWeeks);

  // 每个方块的稳定随机种子(不随重渲染变化,截图可复现)
  const randArr = useMemo(() => {
    const arr = new Float32Array(totalWeeks);
    for (let i = 0; i < totalWeeks; i++) arr[i] = hash01(i * 1.37);
    return arr;
  }, [totalWeeks]);

  const weekArr = useMemo(() => {
    const arr = new Float32Array(totalWeeks);
    for (let i = 0; i < totalWeeks; i++) arr[i] = i;
    return arr;
  }, [totalWeeks]);

  // 方块的世界位姿。着色器从 instanceMatrix 里读圆心与朝向,所以这里必须写对。
  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    for (let i = 0; i < totalWeeks; i++) {
      const year = Math.floor(i / WEEKS_PER_YEAR);
      const week = i % WEEKS_PER_YEAR;
      const theta = week * ((Math.PI * 2) / WEEKS_PER_YEAR) + year * TWIST;
      dummy.position.set(RADIUS * Math.cos(theta), year * FLOOR_H - centerY, RADIUS * Math.sin(theta));
      dummy.rotation.set(0, -theta, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [totalWeeks, centerY, dummy]);

  const handleMove = useCallback(
    (e: any) => {
      if (typeof e.instanceId !== 'number') return;
      e.stopPropagation();
      uniforms.uHover.value = e.instanceId;
      onHover({ index: e.instanceId, x: e.nativeEvent.clientX, y: e.nativeEvent.clientY });
    },
    [onHover, uniforms]
  );

  const clearHover = useCallback(() => {
    uniforms.uHover.value = -1;
    onHover(null);
  }, [onHover, uniforms]);

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined!, undefined!, totalWeeks]}
      onPointerMove={handleMove}
      onPointerOut={clearHover}
      onClick={(e: any) => {
        if (typeof e.instanceId === 'number') onSelect(e.instanceId);
      }}
    >
      <boxGeometry args={[CUBE, CUBE * 0.92, CUBE_DEPTH]}>
        <instancedBufferAttribute attach="attributes-aWeek" args={[weekArr, 1]} />
        <instancedBufferAttribute attach="attributes-aRand" args={[randArr, 1]} />
      </boxGeometry>
      <shaderMaterial
        vertexShader={towerVertexShader}
        fragmentShader={towerFragmentShader}
        uniforms={uniforms}
        toneMapped={false}
      />
    </instancedMesh>
  );
}

/** 悬停参考,供上层在拖拽时屏蔽 tooltip */
export type TowerHandle = RefObject<THREE.InstancedMesh>;
