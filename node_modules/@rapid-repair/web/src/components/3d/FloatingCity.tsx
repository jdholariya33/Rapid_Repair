import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshWobbleMaterial } from '@react-three/drei';
import * as THREE from 'three';

function Building({ position, height, color }: {
  position: [number, number, number];
  height: number;
  color: string;
}) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (ref.current) {
      ref.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.5 + position[0]) * 0.05;
    }
  });
  return (
    <mesh ref={ref} position={position} castShadow>
      <boxGeometry args={[0.4, height, 0.4]} />
      <meshStandardMaterial color={color} metalness={0.6} roughness={0.3} />
    </mesh>
  );
}

function WorkerDot({ position }: { position: [number, number, number] }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (ref.current) {
      ref.current.position.x = position[0] + Math.sin(state.clock.elapsedTime * 0.8 + position[2]) * 0.3;
      ref.current.position.z = position[2] + Math.cos(state.clock.elapsedTime * 0.6 + position[0]) * 0.3;
      const scale = 1 + Math.sin(state.clock.elapsedTime * 2) * 0.2;
      ref.current.scale.setScalar(scale);
    }
  });
  return (
    <mesh ref={ref} position={position}>
      <sphereGeometry args={[0.08, 16, 16]} />
      <meshStandardMaterial color="#6366f1" emissive="#4f46e5" emissiveIntensity={2} />
    </mesh>
  );
}

function PulseRing({ position }: { position: [number, number, number] }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (ref.current) {
      const t = (state.clock.elapsedTime % 2) / 2;
      ref.current.scale.setScalar(t * 3);
      (ref.current.material as THREE.MeshBasicMaterial).opacity = 1 - t;
    }
  });
  return (
    <mesh ref={ref} position={position} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.1, 0.15, 32]} />
      <meshBasicMaterial color="#6366f1" transparent opacity={0.8} side={THREE.DoubleSide} />
    </mesh>
  );
}

export default function FloatingCity() {
  const buildings = useMemo(() => {
    const b = [];
    for (let x = -3; x <= 3; x += 0.8) {
      for (let z = -3; z <= 3; z += 0.8) {
        const h = 0.2 + Math.random() * 1.2;
        const colors = ['#3730a3', '#4338ca', '#312e81', '#5b21b6', '#2563eb'];
        b.push({ position: [x, h / 2 - 0.5, z] as [number,number,number], height: h, color: colors[Math.floor(Math.random() * colors.length)] });
      }
    }
    return b;
  }, []);

  const workerDots = useMemo(() => [
    [-1, 0.5, -1], [0.5, 0.5, 1.2], [1.8, 0.5, -0.5], [-2, 0.5, 0.8], [0, 0.5, 2],
  ] as [number,number,number][], []);

  return (
    <group rotation={[0.3, 0.5, 0]}>
      {/* Ground plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]} receiveShadow>
        <planeGeometry args={[12, 12]} />
        <meshStandardMaterial color="#12122a" metalness={0.3} roughness={0.7} />
      </mesh>

      {/* Grid lines */}
      <gridHelper args={[12, 20, '#4338ca', '#2a2a6a']} position={[0, -0.49, 0]} />

      {/* Buildings */}
      {buildings.map((b, i) => (
        <Building key={i} position={b.position} height={b.height} color={b.color} />
      ))}

      {/* Worker dots */}
      {workerDots.map((pos, i) => (
        <WorkerDot key={i} position={pos} />
      ))}

      {/* Pulse rings under worker dots */}
      {workerDots.map((pos, i) => (
        <PulseRing key={`ring-${i}`} position={[pos[0], -0.48, pos[2]]} />
      ))}

      {/* Central home pin */}
      <mesh position={[0, 0.3, 0]}>
        <coneGeometry args={[0.12, 0.4, 8]} />
        <MeshWobbleMaterial color="#f59e0b" emissive="#d97706" emissiveIntensity={1} factor={0.3} speed={2} />
      </mesh>
    </group>
  );
}
