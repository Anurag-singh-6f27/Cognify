import { useEffect, useRef, useMemo } from "react";
import type { MutableRefObject, ReactNode } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

type PointerRef = MutableRefObject<{ x: number; y: number }>;

export interface HeroSceneProps {
  reducedMotion?: boolean;
  /** True while the hero is scrolled out of view: stops the render loop entirely. */
  paused?: boolean;
}

const C = {
  indigo: "#6366f1",
  violet: "#8b5cf6",
  purple: "#a855f7",
  cyan: "#06b6d4",
  blue: "#3b82f6",
  softBg: "#e0e7ff",
  wireframe: "#c7d2fe",
};

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function SceneRig({
  pointer,
  reduced,
  children,
}: {
  pointer: PointerRef;
  reduced: boolean;
  children: ReactNode;
}) {
  const group = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    const g = group.current;
    if (!g || reduced) return;
    const k = 1 - Math.pow(0.06, dt); // slow follow: the scene eases toward the cursor
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, pointer.current.x * 0.14, k);
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, pointer.current.y * 0.08, k);
    g.position.x = THREE.MathUtils.lerp(g.position.x, pointer.current.x * 0.1, k);
  });
  return <group ref={group}>{children}</group>;
}

function FloatGroup({
  position,
  speed = 1,
  amp = 0.12,
  phase = 0,
  spin = 0,
  reduced,
  children,
}: {
  position: [number, number, number];
  speed?: number;
  amp?: number;
  phase?: number;
  spin?: number;
  reduced: boolean;
  children: ReactNode;
}) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }, dt) => {
    const g = ref.current;
    if (!g || reduced) return;
    const t = clock.elapsedTime * speed * 0.55 + phase; // 0.55: slower, calmer drift
    g.position.y = position[1] + Math.sin(t) * amp;
    g.rotation.z = Math.sin(t * 0.5) * 0.06;
    if (spin) {
      g.rotation.y += dt * spin * 0.35;
    }
  });
  return (
    <group ref={ref} position={position}>
      {children}
    </group>
  );
}

/* Abstract Minimalist Torus Knot */
function KnowledgeKnot({ reduced }: { reduced: boolean }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((_, dt) => {
    if (reduced || !ref.current) return;
    ref.current.rotation.x += dt * 0.06;
    ref.current.rotation.y += dt * 0.09;
  });

  return (
    <mesh ref={ref}>
      <torusKnotGeometry args={[0.9, 0.24, 96, 24, 2, 3]} />
      <meshStandardMaterial
        color={C.indigo}
        emissive={C.purple}
        emissiveIntensity={0.25}
        roughness={0.2}
        metalness={0.3}
      />
    </mesh>
  );
}

/* Floating Wireframe Geometries */
function FloatingGem({ color, size = 0.4 }: { color: string; size?: number }) {
  return (
    <mesh>
      <octahedronGeometry args={[size, 0]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.2}
        roughness={0.15}
        metalness={0.4}
      />
    </mesh>
  );
}

function WireframeRing({ radius = 1.6 }: { radius?: number }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((_, dt) => {
    if (!ref.current) return;
    ref.current.rotation.z += dt * 0.05;
    ref.current.rotation.x += dt * 0.025;
  });

  return (
    <mesh ref={ref} rotation={[1, 0.4, 0]}>
      <torusGeometry args={[radius, 0.02, 16, 100]} />
      <meshBasicMaterial color={C.wireframe} transparent opacity={0.65} />
    </mesh>
  );
}

/* Light Dust / Learning Sparks */
function SubtleParticles({ reduced }: { reduced: boolean }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const rand = mulberry32(101);
    const count = 90;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 2.0 + rand() * 3.5;
      const th = rand() * Math.PI * 2;
      const ph = Math.acos(2 * rand() - 1);
      arr[i * 3] = r * Math.sin(ph) * Math.cos(th);
      arr[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th) * 0.8;
      arr[i * 3 + 2] = r * Math.cos(ph) - 0.5;
    }
    return arr;
  }, []);

  useFrame((_, dt) => {
    if (!ref.current || reduced) return;
    ref.current.rotation.y += dt * 0.008;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.04}
        color={C.indigo}
        transparent
        opacity={0.4}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

function MainScene({
  pointer,
  reduced,
}: {
  pointer: PointerRef;
  reduced: boolean;
}) {
  return (
    <>
      <ambientLight intensity={1.2} />
      <directionalLight position={[5, 8, 5]} intensity={2.2} color="#ffffff" />
      <pointLight position={[-4, -3, 3]} intensity={18} color={C.cyan} />
      <pointLight position={[4, 3, 2]} intensity={25} color={C.violet} />

      <SceneRig pointer={pointer} reduced={reduced}>
        <FloatGroup position={[0, 0, 0]} speed={0.9} amp={0.15} spin={0.15} reduced={reduced}>
          <KnowledgeKnot reduced={reduced} />
          <WireframeRing radius={1.7} />
        </FloatGroup>

        <FloatGroup position={[-1.9, 1.2, 0.4]} speed={1.2} phase={1.5} spin={0.4} amp={0.18} reduced={reduced}>
          <FloatingGem color={C.purple} size={0.32} />
        </FloatGroup>

        <FloatGroup position={[1.8, -1.2, 0.2]} speed={1.0} phase={2.8} spin={-0.3} amp={0.14} reduced={reduced}>
          <FloatingGem color={C.cyan} size={0.28} />
        </FloatGroup>

        <FloatGroup position={[1.9, 1.4, -0.6]} speed={0.8} phase={0.5} spin={0.2} amp={0.12} reduced={reduced}>
          <FloatingGem color={C.indigo} size={0.22} />
        </FloatGroup>
      </SceneRig>

      <SubtleParticles reduced={reduced} />
    </>
  );
}

export default function HeroScene({ reducedMotion = false, paused = false }: HeroSceneProps) {
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (reducedMotion) return;
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reducedMotion]);

  return (
    <div className="w-full h-full relative pointer-events-none select-none">
      <Canvas
        dpr={[1, 1.5]}
        frameloop={paused ? "never" : reducedMotion ? "demand" : "always"}
        camera={{ position: [0, 0, 6], fov: 42 }}
        gl={{ alpha: true, antialias: true }}
        style={{ position: "absolute", inset: 0 }}
      >
        <MainScene pointer={pointer} reduced={reducedMotion} />
      </Canvas>
    </div>
  );
}

