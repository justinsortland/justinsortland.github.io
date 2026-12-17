'use client';

import { useLayoutEffect, useMemo, useRef } from 'react';
import {
  AdditiveBlending,
  BackSide,
  BoxGeometry,
  BufferAttribute,
  CanvasTexture,
  Color,
  type InstancedMesh,
  NormalBlending,
  Object3D,
} from 'three';
import { buildCampus, type Block, type Decal } from './campusBlocks';

const scratch = new Object3D();
const color = new Color();

/** Unit cube whose lower vertices are darker: a free stand-in for ambient occlusion */
function shadedBox(): BoxGeometry {
  const g = new BoxGeometry(1, 1, 1);
  const pos = g.getAttribute('position');
  const colors = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) colors.fill(pos.getY(i) > 0 ? 1 : 0.74, i * 3, i * 3 + 3);
  g.setAttribute('color', new BufferAttribute(colors, 3));
  return g;
}

/** Soft radial falloff shared by light pools and contact shadows */
function softDisc(): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.35, 'rgba(255,255,255,0.55)');
    g.addColorStop(0.7, 'rgba(255,255,255,0.14)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  }
  return new CanvasTexture(c);
}

function placeBlocks(mesh: InstancedMesh, blocks: Block[]) {
  blocks.forEach(({ p, s, c, rotY = 0 }, i) => {
    scratch.position.set(...p);
    scratch.rotation.set(0, rotY, 0);
    scratch.scale.set(...s);
    scratch.updateMatrix();
    mesh.setMatrixAt(i, scratch.matrix);
    mesh.setColorAt(i, color.set(c));
  });
}

function placeDecals(mesh: InstancedMesh, decals: Decal[], y: number) {
  decals.forEach(({ x, z, w, d, c }, i) => {
    scratch.position.set(x, y, z);
    scratch.rotation.set(-Math.PI / 2, 0, 0);
    scratch.scale.set(w, d, 1);
    scratch.updateMatrix();
    mesh.setMatrixAt(i, scratch.matrix);
    mesh.setColorAt(i, color.set(c));
  });
}

/** Every static object on the campus, in four instanced draw calls */
export function Campus() {
  const blocks = useMemo(buildCampus, []);
  const box = useMemo(shadedBox, []);
  const disc = useMemo(softDisc, []);
  const lit = useRef<InstancedMesh>(null);
  const glow = useRef<InstancedMesh>(null);
  const light = useRef<InstancedMesh>(null);
  const shade = useRef<InstancedMesh>(null);

  useLayoutEffect(() => {
    if (lit.current) placeBlocks(lit.current, blocks.lit);
    if (glow.current) placeBlocks(glow.current, blocks.glow);
    if (shade.current) placeDecals(shade.current, blocks.shade, 0.06);
    if (light.current) placeDecals(light.current, blocks.light, 0.08);
  }, [blocks]);

  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[260, 260]} />
        <meshLambertMaterial color="#4a6557" />
      </mesh>

      <instancedMesh ref={lit} args={[box, undefined, blocks.lit.length]} castShadow receiveShadow frustumCulled={false}>
        <meshLambertMaterial vertexColors />
      </instancedMesh>

      <instancedMesh ref={glow} args={[undefined, undefined, blocks.glow.length]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial />
      </instancedMesh>

      <instancedMesh ref={shade} args={[undefined, undefined, blocks.shade.length]} frustumCulled={false} renderOrder={1}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={disc} transparent opacity={0.5} depthWrite={false} blending={NormalBlending} />
      </instancedMesh>

      <instancedMesh ref={light} args={[undefined, undefined, blocks.light.length]} frustumCulled={false} renderOrder={2}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={disc} transparent depthWrite={false} blending={AdditiveBlending} fog={false} />
      </instancedMesh>
    </>
  );
}

/** Soft shadow that follows the character; the shadow map itself is static */
export function CharacterShadow() {
  const disc = useMemo(softDisc, []);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.1, 0.07, 0.05]} renderOrder={1}>
      <planeGeometry args={[2.1, 1.9]} />
      <meshBasicMaterial map={disc} color="#000000" transparent opacity={0.75} depthWrite={false} />
    </mesh>
  );
}

const SKY_VERTEX = `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SKY_FRAGMENT = `
  varying vec3 vDir;
  uniform vec3 zenith;
  uniform vec3 middle;
  uniform vec3 horizon;
  uniform vec3 afterglow;
  void main() {
    float h = max(vDir.y, 0.0);
    vec3 c = mix(horizon, middle, smoothstep(0.0, 0.22, h));
    c = mix(c, zenith, smoothstep(0.16, 0.62, h));
    // The last of the sunset sits low behind the tower
    float west = smoothstep(-0.2, 0.95, dot(normalize(vDir.xz), normalize(vec2(-0.55, -0.83))));
    c = mix(c, afterglow, west * 0.5 * (1.0 - smoothstep(0.0, 0.26, h)));
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
  }
`;

export const HORIZON = '#4d5f8c';

/** Blue-hour gradient dome */
export function Sky() {
  const uniforms = useMemo(
    () => ({
      zenith: { value: new Color('#121c3a') },
      middle: { value: new Color('#2b3d6b') },
      horizon: { value: new Color(HORIZON) },
      afterglow: { value: new Color('#c98f86') },
    }),
    [],
  );
  return (
    <mesh renderOrder={-1} frustumCulled={false}>
      <sphereGeometry args={[105, 24, 16]} />
      <shaderMaterial
        vertexShader={SKY_VERTEX}
        fragmentShader={SKY_FRAGMENT}
        uniforms={uniforms}
        side={BackSide}
        depthWrite={false}
        fog={false}
      />
    </mesh>
  );
}
