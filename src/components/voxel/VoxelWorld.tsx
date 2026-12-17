'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { type Group, PCFSoftShadowMap, type PerspectiveCamera, Vector3 } from 'three';
import { BuildingLabels, type BuildingLabelsHandle } from './BuildingLabels';
import { Campus, CharacterShadow, HORIZON, Sky } from './CampusScene';
import { BUILDINGS, isColliding, WORLD_BOUNDS, type BuildingConfig } from './campus';
import { usePlayerControls } from './usePlayerControls';
import { VoxelAvatar } from './VoxelAvatar';

export type NearBuilding = BuildingConfig | null;

// ─── Camera ───────────────────────────────────────────────────────────────────

interface View {
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
}

/** Opening shots, composed for each canvas shape with the Counterparty tower as the subject */
const OPENING: Record<'desktop' | 'compact' | 'wide', View> = {
  desktop: { position: [-7, 7.6, 19.6], target: [-1.5, 3.5, -10], fov: 55 },
  compact: { position: [-7, 7.8, 19.6], target: [-2, 2.9, -10], fov: 54 },
  wide: { position: [-7, 7.6, 19.6], target: [-1.4, 3.5, -10], fov: 47.5 },
};

/** Half-width of the view, as a tangent, that keeps the tower and SPACtivity both in frame */
const MIN_HALF_WIDTH = 0.665;

function openingView(width: number, height: number): View {
  const aspect = width / height;
  const view = aspect > 1.6 ? OPENING.wide : width < 480 ? OPENING.compact : OPENING.desktop;
  // Squarer canvases need a taller field of view to show the same width
  const needed = (2 * Math.atan(MIN_HALF_WIDTH / aspect) * 180) / Math.PI;
  return { ...view, fov: Math.max(view.fov, needed) };
}

const FOLLOW_OFFSET = new Vector3(0, 8.6, 15);
const FOLLOW_FOV = 54;
/** Same feel as the original 8%-per-frame easing at 60 fps, but independent of frame rate */
const EASE = 5;

const SPEED = 8;
const START = new Vector3(0, 0, 5);

// ─── Inner scene ──────────────────────────────────────────────────────────────

interface SceneContentProps {
  canvas: RefObject<HTMLCanvasElement>;
  labels: RefObject<BuildingLabelsHandle>;
  onNearBuilding: (b: NearBuilding) => void;
  onBuildingClick: (b: BuildingConfig) => void;
  nearId: string | null;
  panelOpen: boolean;
}

/** Renders on demand: frames are only drawn while something is moving. */
function SceneContent({ canvas, labels, onNearBuilding, onBuildingClick, nearId, panelOpen }: SceneContentProps) {
  const playerPos = useRef(START.clone());
  const isMovingRef = useRef(false);
  const avatarGroup = useRef<Group>(null);
  const currentNear = useRef<BuildingConfig | null>(null);
  const hasMoved = useRef(false);
  const wasIdle = useRef(true);
  const settleFrames = useRef(0);
  const look = useRef(new Vector3());
  const wantPos = useRef(new Vector3());
  const wantLook = useRef(new Vector3());

  // Ref copy of panelOpen so useFrame reads it without stale closures
  const panelOpenRef = useRef(panelOpen);
  panelOpenRef.current = panelOpen;

  const { gl, size, invalidate } = useThree();
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const keys = usePlayerControls(canvas, invalidate);

  // Nothing that casts a shadow moves, so the shadow map is rendered once
  useLayoutEffect(() => {
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = true;
    const refresh = () => {
      gl.shadowMap.needsUpdate = true;
      invalidate();
    };
    const el = gl.domElement;
    el.addEventListener('webglcontextrestored', refresh);
    return () => el.removeEventListener('webglcontextrestored', refresh);
  }, [gl, invalidate]);

  // Hold the opening shot, and recompose it on resize, until the visitor moves
  useLayoutEffect(() => {
    if (hasMoved.current) return;
    const view = openingView(size.width, size.height);
    camera.position.set(...view.position);
    look.current.set(...view.target);
    camera.fov = view.fov;
    camera.updateProjectionMatrix();
    camera.lookAt(look.current);
    invalidate();
  }, [camera, size, invalidate]);

  // Labels change size with proximity, so place them again after React renders
  useEffect(() => invalidate(), [nearId, panelOpen, invalidate]);

  useFrame((state, rawDelta) => {
    // The first frame after a pause reports the whole pause as its delta
    const delta = wasIdle.current ? 1 / 60 : Math.min(rawDelta, 0.1);
    const pos = playerPos.current;
    const k = keys.current;
    let dx = 0;
    let dz = 0;

    // Movement (frozen while panel is open)
    if (!panelOpenRef.current) {
      if (k.w || k.ArrowUp) dz -= 1;
      if (k.s || k.ArrowDown) dz += 1;
      if (k.a || k.ArrowLeft) dx -= 1;
      if (k.d || k.ArrowRight) dx += 1;
    }

    const moving = dx !== 0 || dz !== 0;
    isMovingRef.current = moving;

    if (moving) {
      hasMoved.current = true;
      const len = Math.hypot(dx, dz);
      const nx = Math.max(WORLD_BOUNDS.minX, Math.min(WORLD_BOUNDS.maxX, pos.x + (dx / len) * SPEED * delta));
      const nz = Math.max(WORLD_BOUNDS.minZ, Math.min(WORLD_BOUNDS.maxZ, pos.z + (dz / len) * SPEED * delta));

      // Separate X/Z collision for wall-sliding
      if (!isColliding(nx, pos.z)) pos.x = nx;
      if (!isColliding(pos.x, nz)) pos.z = nz;
    }

    if (avatarGroup.current) {
      avatarGroup.current.position.copy(pos);
      if (moving) avatarGroup.current.rotation.y = Math.atan2(dx, dz);
    }

    // Proximity detection
    let nearest: NearBuilding = null;
    let minDist = Infinity;
    for (const b of BUILDINGS) {
      const d = Math.hypot(pos.x - b.position[0], pos.z - b.position[2]);
      if (d < b.proximityRadius && d < minDist) {
        minDist = d;
        nearest = b;
      }
    }
    if (nearest !== currentNear.current) {
      currentNear.current = nearest;
      onNearBuilding(nearest);
    }

    // Camera follow, easing the aim toward a building as the character reaches it
    let cameraMoving = false;
    if (hasMoved.current) {
      wantPos.current.copy(pos).add(FOLLOW_OFFSET);
      wantLook.current.set(pos.x, 2.6, pos.z - 3);
      if (nearest) {
        const [bx, , bz] = nearest.position;
        const tall = Math.min(nearest.floorCount, 9);
        wantPos.current.z += tall * 0.5;
        wantLook.current.x += (bx - pos.x) * 0.35;
        wantLook.current.z += (Math.min(bz, pos.z) - pos.z) * 0.2;
        wantLook.current.y += tall * 0.36;
      }
      const t = 1 - Math.exp(-EASE * delta);
      camera.position.lerp(wantPos.current, t);
      look.current.lerp(wantLook.current, t);
      if (Math.abs(camera.fov - FOLLOW_FOV) > 0.01) {
        camera.fov += (FOLLOW_FOV - camera.fov) * t;
        camera.updateProjectionMatrix();
      }
      camera.lookAt(look.current);
      cameraMoving =
        camera.position.distanceToSquared(wantPos.current) > 1e-4 || look.current.distanceToSquared(wantLook.current) > 1e-4;
    }

    camera.updateMatrixWorld();
    labels.current?.update(camera, state.size.width, state.size.height, pos);

    // Keep drawing until the camera and the walk cycle have come to rest
    settleFrames.current = moving || cameraMoving ? 30 : settleFrames.current - 1;
    wasIdle.current = settleFrames.current <= 0;
    if (!wasIdle.current) state.invalidate();
  });

  return (
    <>
      <Sky />
      <fog attach="fog" args={[HORIZON, 42, 120]} />

      <hemisphereLight args={['#9db4f0', '#4a4a68', 2.1]} />
      {/* Cool key light from the front right, casting the one static shadow map */}
      <directionalLight
        position={[26, 34, 24]}
        intensity={1.9}
        color="#cfdcff"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-44}
        shadow-camera-right={44}
        shadow-camera-top={44}
        shadow-camera-bottom={-44}
        shadow-camera-near={1}
        shadow-camera-far={110}
        shadow-bias={-0.0006}
        shadow-normalBias={0.04}
      />
      {/* Low afterglow from the west warms the opposite faces */}
      <directionalLight position={[-30, 12, 6]} intensity={1.1} color="#ffb08a" />

      <Campus />

      {/* Invisible hit areas make each whole building clickable */}
      {BUILDINGS.map((b) => (
        <mesh
          key={b.id}
          visible={false}
          position={[b.position[0], b.floorCount / 2 + 0.5, b.position[2]]}
          onClick={(e) => {
            e.stopPropagation();
            onBuildingClick(b);
          }}
          onPointerOver={() => {
            gl.domElement.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            gl.domElement.style.cursor = '';
          }}
        >
          <boxGeometry args={[b.width + 1, b.floorCount + 1, b.depth + 1]} />
        </mesh>
      ))}

      <group ref={avatarGroup} position={START} rotation-y={Math.PI}>
        <VoxelAvatar isMovingRef={isMovingRef} />
        <CharacterShadow />
      </group>
    </>
  );
}

// ─── Public export ─────────────────────────────────────────────────────────────

interface VoxelWorldProps {
  onNearBuilding?: (b: NearBuilding) => void;
  onBuildingClick?: (b: BuildingConfig) => void;
  panelOpen?: boolean;
  /** GPU reset, driver crash, or browser reclaiming the context. */
  onContextLost?: () => void;
  onContextRestored?: () => void;
}

export default function VoxelWorld({
  onNearBuilding,
  onBuildingClick,
  panelOpen = false,
  onContextLost,
  onContextRestored,
}: VoxelWorldProps) {
  const [nearId, setNearId] = useState<string | null>(null);
  const labels = useRef<BuildingLabelsHandle>(null);

  const handleNear = useCallback(
    (b: NearBuilding) => {
      setNearId(b?.id ?? null);
      onNearBuilding?.(b);
    },
    [onNearBuilding],
  );
  const handleClick = useCallback((b: BuildingConfig) => onBuildingClick?.(b), [onBuildingClick]);

  // Context loss happens outside React's render cycle, so no error boundary
  // sees it. three.js already calls preventDefault() (opting into restore)
  // and re-initialises on 'webglcontextrestored'; we only report the state.
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lostRef = useRef(onContextLost);
  const restoredRef = useRef(onContextRestored);
  lostRef.current = onContextLost;
  restoredRef.current = onContextRestored;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const lost = () => lostRef.current?.();
    const restored = () => restoredRef.current?.();
    canvas.addEventListener('webglcontextlost', lost);
    canvas.addEventListener('webglcontextrestored', restored);
    return () => {
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.removeEventListener('webglcontextrestored', restored);
    };
  }, []);

  return (
    <>
      <Canvas
        ref={canvasRef}
        flat
        frameloop="demand"
        shadows={{ type: PCFSoftShadowMap }}
        camera={{ position: OPENING.desktop.position, fov: OPENING.desktop.fov, near: 0.5, far: 160 }}
        gl={{ antialias: true }}
        dpr={[1, 1.5]}
        style={{ display: 'block', width: '100%', height: '100%' }}
      >
        <SceneContent
          canvas={canvasRef}
          labels={labels}
          onNearBuilding={handleNear}
          onBuildingClick={handleClick}
          nearId={nearId}
          panelOpen={panelOpen}
        />
      </Canvas>
      <BuildingLabels ref={labels} nearId={nearId} hidden={panelOpen} onSelect={handleClick} />
    </>
  );
}
