import { Canvas } from '@react-three/fiber';
import { Float, MeshDistortMaterial } from '@react-three/drei';

export default function Hero3D() {
  return (
    <Canvas camera={{ position: [0, 0, 6], fov: 50 }} dpr={[1, 1.5]}>
      <ambientLight intensity={0.9} />
      <directionalLight position={[3, 4, 5]} intensity={2} />

      {/* Floating distorted purple 3D shape */}
      <Float speed={2} rotationIntensity={1.2} floatIntensity={2}>
        <mesh>
          <icosahedronGeometry args={[1.5, 1]} />
          <MeshDistortMaterial
            color='#8b5cf6'
            distort={0.45}
            speed={2}
            roughness={0.2}
            metalness={0.4}
          />
        </mesh>
      </Float>

      {/* Floating pink sphere */}
      <Float speed={3} floatIntensity={3} position={[2.4, 1.4, -1]}>
        <mesh>
          <sphereGeometry args={[0.55, 32, 32]} />
          <MeshDistortMaterial color='#d946ef' distort={0.3} speed={3} />
        </mesh>
      </Float>

      {/* Floating cyan ring */}
      <Float
        speed={2.5}
        rotationIntensity={2}
        floatIntensity={2}
        position={[-2.4, -1.3, -0.5]}
      >
        <mesh>
          <torusGeometry args={[0.6, 0.22, 24, 48]} />
          <meshStandardMaterial
            color='#22d3ee'
            metalness={0.5}
            roughness={0.25}
          />
        </mesh>
      </Float>
    </Canvas>
  );
}
