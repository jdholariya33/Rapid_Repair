import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Torus, Sphere, Box, MeshDistortMaterial, MeshWobbleMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { Suspense } from 'react';

// Spinning outer ring
function SpinningTorus({ radius, tube, color, speed, axis }: {
  radius: number; tube: number; color: string; speed: number; axis: 'x' | 'y' | 'z';
}) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime * speed;
    if (axis === 'x') ref.current.rotation.x = t;
    if (axis === 'y') ref.current.rotation.y = t;
    if (axis === 'z') ref.current.rotation.z = t;
  });
  return (
    <Torus ref={ref} args={[radius, tube, 32, 100]}>
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.6}
        metalness={0.9} roughness={0.1} wireframe={false} transparent opacity={0.7} />
    </Torus>
  );
}

// Central glowing orb
function CoreOrb() {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (!ref.current) return;
    ref.current.rotation.y = state.clock.elapsedTime * 0.3;
    ref.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.5) * 0.2;
  });
  return (
    <Sphere ref={ref} args={[0.6, 64, 64]}>
      <MeshDistortMaterial
        color="#6366f1"
        emissive="#4f46e5"
        emissiveIntensity={1.2}
        distort={0.4}
        speed={2}
        metalness={0.8}
        roughness={0.1}
      />
    </Sphere>
  );
}

// Orbiting cubes
function OrbitingCube({ angle, distance, size, color, speed }: {
  angle: number; distance: number; size: number; color: string; speed: number;
}) {
  const ref = useRef<THREE.Mesh>(null);
  const groupRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!groupRef.current || !ref.current) return;
    groupRef.current.rotation.y = state.clock.elapsedTime * speed + angle;
    ref.current.rotation.x = state.clock.elapsedTime * 1.5;
    ref.current.rotation.z = state.clock.elapsedTime * 0.8;
  });
  return (
    <group ref={groupRef}>
      <Box ref={ref} args={[size, size, size]} position={[distance, 0, 0]}>
        <MeshWobbleMaterial color={color} emissive={color} emissiveIntensity={0.5}
          metalness={0.7} roughness={0.2} factor={0.3} speed={1} />
      </Box>
    </group>
  );
}

// Floating particles
function Particles() {
  const ref = useRef<THREE.Points>(null);
  const positions = new Float32Array(120 * 3);
  for (let i = 0; i < 120; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 8;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 8;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 8;
  }
  useFrame((state) => {
    if (ref.current) ref.current.rotation.y = state.clock.elapsedTime * 0.04;
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.04} color="#818cf8" transparent opacity={0.8} />
    </points>
  );
}

function Scene() {
  const groupRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.2) * 0.3;
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Core */}
      <CoreOrb />

      {/* Rings at different tilts */}
      <SpinningTorus radius={1.4} tube={0.02} color="#6366f1" speed={0.4} axis="y" />
      <SpinningTorus radius={1.8} tube={0.015} color="#818cf8" speed={-0.3} axis="x" />
      <SpinningTorus radius={2.2} tube={0.01} color="#4f46e5" speed={0.2} axis="z" />

      {/* Orbiting cubes */}
      <OrbitingCube angle={0} distance={2.8} size={0.18} color="#6366f1" speed={0.5} />
      <OrbitingCube angle={Math.PI * 0.6} distance={2.4} size={0.12} color="#a78bfa" speed={-0.4} />
      <OrbitingCube angle={Math.PI * 1.2} distance={3.0} size={0.1} color="#818cf8" speed={0.6} />
      <OrbitingCube angle={Math.PI * 1.8} distance={2.6} size={0.15} color="#c4b5fd" speed={-0.35} />

      <Particles />
    </group>
  );
}

export default function LoginScene() {
  return (
    <Canvas camera={{ position: [0, 0, 6], fov: 45 }} gl={{ antialias: true, alpha: true }}>
      <Suspense fallback={null}>
        <ambientLight intensity={0.2} />
        <pointLight position={[3, 3, 3]} color="#6366f1" intensity={4} />
        <pointLight position={[-3, -3, -3]} color="#818cf8" intensity={2} />
        <pointLight position={[0, 4, 0]} color="#ffffff" intensity={1} />
        <Scene />
      </Suspense>
    </Canvas>
  );
}
