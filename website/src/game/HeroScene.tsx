// HeroScene — the home-page 3D teaser: a glowing shield grid over a block city.
// FOSS stack: three.js + @react-three/fiber + @react-three/drei (MIT licensed).
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

function Building({ x, z, h, color }: { x: number; z: number; h: number; color: string }) {
  return (
    <mesh position={[x, h / 2, z]}>
      <boxGeometry args={[0.7, h, 0.7]} />
      <meshStandardMaterial color={color} roughness={0.6} />
    </mesh>
  );
}

function ShieldDome() {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.y = clock.elapsedTime * 0.15;
  });
  return (
    <mesh ref={ref} position={[0, 1.1, 0]}>
      <sphereGeometry args={[2.3, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2.4]} />
      <meshStandardMaterial color="#1284ba" transparent opacity={0.18} side={THREE.DoubleSide} />
    </mesh>
  );
}

function Ring() {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) {
      const t = clock.elapsedTime;
      ref.current.scale.setScalar(1 + 0.25 * Math.sin(t * 1.4));
    }
  });
  const pings = useMemo(() => [0, 2.1, 4.2], []);
  return (
    <group ref={ref}>
      {pings.map((a) => (
        <mesh key={a} position={[Math.cos(a) * 3.2, 0.4, Math.sin(a) * 3.2]}>
          <sphereGeometry args={[0.09, 12, 12]} />
          <meshStandardMaterial color="#ff862f" emissive="#ff862f" emissiveIntensity={2} />
        </mesh>
      ))}
    </group>
  );
}

export default function HeroScene() {
  const buildings = useMemo(() => {
    const out: Array<{ x: number; z: number; h: number; color: string }> = [];
    for (let gx = -2; gx <= 2; gx += 1) {
      for (let gz = -2; gz <= 2; gz += 1) {
        const d = Math.hypot(gx, gz);
        out.push({
          x: gx * 1.05,
          z: gz * 1.05,
          h: 0.6 + Math.max(0, 2.2 - d * 0.55),
          color: d < 1.4 ? "#15857a" : "#31424c",
        });
      }
    }
    return out;
  }, []);
  return (
    <>
      <ambientLight intensity={0.7} />
      <pointLight position={[4, 6, 4]} intensity={60} color="#e8f2f8" />
      <pointLight position={[-5, 3, -4]} intensity={30} color="#ff862f" />
      {buildings.map((b, i) => (
        <Building key={i} {...b} />
      ))}
      <ShieldDome />
      <Ring />
      <gridHelper args={[12, 12, "#1d3a4a", "#14262f"]} position={[0, 0, 0]} />
    </>
  );
}
