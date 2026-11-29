import { useEffect, useMemo, useRef } from "react";
import type { MutableRefObject, ReactNode } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { Theme } from "../../../../shared/theme/ThemeProvider";

/**
 * Floating education objects (book, graduation cap, pencil) orbiting a
 * "knowledge crystal", with drifting particles. Built only from three.js
 * primitives — no model files, no extra assets — so it stays light.
 * Reacts to the mouse across the whole window (not just the canvas).
 */

type Vec3 = [number, number, number];
type PointerRef = MutableRefObject<{ x: number; y: number }>;

export interface HeroSceneProps {
  theme: Theme;
  variant: "login" | "register";
  reducedMotion: boolean;
}

const C = {
  indigo: "#5b4bea",
  violet: "#8b5cf6",
  blue: "#3b82f6",
  cyan: "#22d3ee",
  cream: "#f5f3ff",
  navy: "#1e1b4b",
  amber: "#fbbf24",
  pink: "#f9a8d4",
};

/** Small deterministic PRNG so particle layout is stable between renders. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ------------------------------ Motion helpers ----------------------------- */

function Rig({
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
    const k = 1 - Math.pow(0.001, dt); // frame-rate independent easing
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, pointer.current.x * 0.4, k);
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, pointer.current.y * 0.22, k);
    g.position.x = THREE.MathUtils.lerp(g.position.x, pointer.current.x * 0.3, k);
  });
  return <group ref={group}>{children}</group>;
}

function Floaty({
  position,
  speed = 1,
  amp = 0.14,
  phase = 0,
  spin = 0,
  reduced,
  children,
}: {
  position: Vec3;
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
    // Glide to the new x/z when the layout mirrors (login <-> register).
    const k = 1 - Math.pow(0.02, dt);
    g.position.x = THREE.MathUtils.lerp(g.position.x, position[0], k);
    g.position.z = THREE.MathUtils.lerp(g.position.z, position[2], k);
    const t = clock.elapsedTime * speed + phase;
    g.position.y = position[1] + Math.sin(t) * amp;
    g.rotation.z = Math.sin(t * 0.6) * 0.08;
    if (spin) g.rotation.y += dt * spin;
  });
  return (
    <group ref={ref} position={position}>
      {children}
    </group>
  );
}

/* --------------------------------- Objects --------------------------------- */

function Crystal({ reduced }: { reduced: boolean }) {
  const spinner = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (reduced) return;
    if (spinner.current) {
      spinner.current.rotation.y += dt * 0.35;
      spinner.current.rotation.x += dt * 0.12;
    }
    if (ring.current) ring.current.rotation.z += dt * 0.25;
  });

  return (
    <group>
      <group ref={spinner}>
        <mesh>
          <icosahedronGeometry args={[1.05, 0]} />
          <meshStandardMaterial
            color={C.violet}
            metalness={0.35}
            roughness={0.18}
            flatShading
            emissive={C.indigo}
            emissiveIntensity={0.35}
          />
        </mesh>
        <mesh scale={1.3}>
          <icosahedronGeometry args={[1.05, 1]} />
          <meshBasicMaterial color={C.cyan} wireframe transparent opacity={0.22} />
        </mesh>
      </group>

      {/* orbit ring with a small satellite */}
      <group ref={ring} rotation={[1.15, 0.3, 0]}>
        <mesh>
          <torusGeometry args={[1.95, 0.012, 12, 160]} />
          <meshBasicMaterial color={C.cyan} transparent opacity={0.55} />
        </mesh>
        <mesh position={[1.95, 0, 0]}>
          <sphereGeometry args={[0.075, 16, 16]} />
          <meshBasicMaterial color={C.cyan} />
        </mesh>
      </group>
    </group>
  );
}

function Book() {
  return (
    <group rotation={[0.5, -0.6, 0.25]}>
      {/* covers */}
      <mesh position={[0, -0.1, 0]}>
        <boxGeometry args={[1.5, 0.05, 1.1]} />
        <meshStandardMaterial color={C.indigo} roughness={0.45} metalness={0.1} />
      </mesh>
      <mesh position={[0, 0.1, 0]}>
        <boxGeometry args={[1.5, 0.05, 1.1]} />
        <meshStandardMaterial color={C.indigo} roughness={0.45} metalness={0.1} />
      </mesh>
      {/* spine */}
      <mesh position={[-0.72, 0, 0]}>
        <boxGeometry args={[0.06, 0.25, 1.1]} />
        <meshStandardMaterial color={C.navy} roughness={0.5} />
      </mesh>
      {/* pages */}
      <mesh position={[0.03, 0, 0]}>
        <boxGeometry args={[1.4, 0.15, 1.02]} />
        <meshStandardMaterial color={C.cream} roughness={0.8} />
      </mesh>
      {/* bookmark ribbon */}
      <mesh position={[0.2, 0.125, 0.62]}>
        <boxGeometry args={[0.07, 0.01, 0.3]} />
        <meshStandardMaterial color={C.cyan} roughness={0.4} />
      </mesh>
    </group>
  );
}

function GradCap() {
  return (
    <group rotation={[0.35, 0.4, -0.2]}>
      {/* mortarboard */}
      <mesh position={[0, 0.12, 0]} rotation={[0, Math.PI / 4, 0]}>
        <boxGeometry args={[1.5, 0.06, 1.5]} />
        <meshStandardMaterial color={C.navy} roughness={0.5} metalness={0.15} />
      </mesh>
      {/* cap body */}
      <mesh position={[0, -0.1, 0]}>
        <cylinderGeometry args={[0.42, 0.5, 0.34, 32]} />
        <meshStandardMaterial color={C.navy} roughness={0.55} />
      </mesh>
      {/* button */}
      <mesh position={[0, 0.17, 0]}>
        <sphereGeometry args={[0.065, 16, 16]} />
        <meshStandardMaterial color={C.cyan} emissive={C.cyan} emissiveIntensity={0.5} />
      </mesh>
      {/* tassel */}
      <mesh position={[0.5, 0.17, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.012, 0.012, 1.0, 8]} />
        <meshStandardMaterial color={C.cyan} />
      </mesh>
      <mesh position={[1.0, -0.1, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.55, 8]} />
        <meshStandardMaterial color={C.cyan} />
      </mesh>
      <mesh position={[1.0, -0.4, 0]}>
        <sphereGeometry args={[0.07, 16, 16]} />
        <meshStandardMaterial color={C.cyan} emissive={C.cyan} emissiveIntensity={0.4} />
      </mesh>
    </group>
  );
}

function Pencil() {
  return (
    <group rotation={[0, 0, Math.PI / 2.8]}>
      <mesh>
        <cylinderGeometry args={[0.08, 0.08, 1.2, 6]} />
        <meshStandardMaterial color={C.amber} roughness={0.5} />
      </mesh>
      <mesh position={[0, -0.72, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.08, 0.25, 6]} />
        <meshStandardMaterial color={C.cream} roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.65, 0]}>
        <cylinderGeometry args={[0.085, 0.085, 0.12, 6]} />
        <meshStandardMaterial color={C.pink} roughness={0.7} />
      </mesh>
    </group>
  );
}

function Node({ color, size = 0.16 }: { color: string; size?: number }) {
  return (
    <mesh>
      <octahedronGeometry args={[size, 0]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.35}
        flatShading
        roughness={0.3}
      />
    </mesh>
  );
}

function Particles({ theme, reduced }: { theme: Theme; reduced: boolean }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const rand = mulberry32(42);
    const n = 180;
    const a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const r = 2.7 + rand() * 3.3;
      const th = rand() * Math.PI * 2;
      const ph = Math.acos(2 * rand() - 1);
      a[i * 3] = r * Math.sin(ph) * Math.cos(th);
      a[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th) * 0.8;
      a[i * 3 + 2] = r * Math.cos(ph) - 1;
    }
    return a;
  }, []);

  useFrame((_, dt) => {
    if (!ref.current || reduced) return;
    ref.current.rotation.y += dt * 0.025;
    ref.current.rotation.x += dt * 0.008;
  });

  const dark = theme === "dark";
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.045}
        color={dark ? "#c4b5fd" : "#6d5be8"}
        transparent
        opacity={dark ? 0.75 : 0.55}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

/* ---------------------------------- Scene ---------------------------------- */

function Scene({
  theme,
  variant,
  reduced,
  pointer,
}: {
  theme: Theme;
  variant: "login" | "register";
  reduced: boolean;
  pointer: PointerRef;
}) {
  const dark = theme === "dark";
  // Register mirrors the layout so the two pages feel related but not identical.
  const s = variant === "register" ? -1 : 1;

  return (
    <>
      <ambientLight intensity={dark ? 0.6 : 1.0} />
      <directionalLight position={[4, 6, 5]} intensity={dark ? 2.2 : 2.0} />
      <pointLight position={[-5, -2, 4]} intensity={dark ? 60 : 30} color={C.blue} />
      <pointLight position={[5, 3, -2]} intensity={dark ? 50 : 25} color={C.violet} />

      <Rig pointer={pointer} reduced={reduced}>
        <group position={[0, 0.55, 0]}>
          <Floaty position={[0, 0, 0]} speed={0.8} amp={0.12} reduced={reduced}>
            <Crystal reduced={reduced} />
          </Floaty>

          <Floaty position={[-2.2 * s, -1.0, 0.4]} speed={0.9} phase={1.2} reduced={reduced}>
            <Book />
          </Floaty>

          <Floaty position={[2.1 * s, 1.35, 0.2]} speed={0.7} phase={2.4} amp={0.18} reduced={reduced}>
            <GradCap />
          </Floaty>

          <Floaty position={[2.2 * s, -1.35, 0.6]} speed={1.1} phase={0.4} amp={0.1} reduced={reduced}>
            <Pencil />
          </Floaty>

          <Floaty position={[-1.5 * s, 1.7, -0.5]} speed={1.3} phase={3.1} spin={0.6} reduced={reduced}>
            <Node color={C.cyan} />
          </Floaty>
          <Floaty position={[0.9 * s, -2.0, -0.2]} speed={1.0} phase={4.2} spin={-0.5} reduced={reduced}>
            <Node color={C.violet} size={0.2} />
          </Floaty>
          <Floaty position={[-2.9 * s, 0.4, -0.8]} speed={1.2} phase={5.0} spin={0.4} reduced={reduced}>
            <Node color={C.blue} size={0.13} />
          </Floaty>
        </group>
      </Rig>

      <Particles theme={theme} reduced={reduced} />
    </>
  );
}

export default function HeroScene({ theme, variant, reducedMotion }: HeroSceneProps) {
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
    <Canvas
      dpr={[1, 1.75]}
      frameloop={reducedMotion ? "demand" : "always"}
      camera={{ position: [0, 0, 7.2], fov: 40 }}
      gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
      style={{ position: "absolute", inset: 0 }}
    >
      <Scene theme={theme} variant={variant} reduced={reducedMotion} pointer={pointer} />
    </Canvas>
  );
}
