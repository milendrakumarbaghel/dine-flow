import { Canvas } from "@react-three/fiber";
import { Float, Html } from "@react-three/drei";
function Dish() {
  return (
    <group position={[-1.15, -0.35, 0]} rotation={[0.25, 0, -0.28]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[1.45, 1.3, 0.15, 48]} />
        <meshStandardMaterial color="#f5efe3" roughness={0.28} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.13, 0]}>
        <cylinderGeometry args={[1.16, 1.16, 0.025, 48]} />
        <meshStandardMaterial color="#e9e1d3" />
      </mesh>
      {[
        [-0.55, 0.28, 0.1],
        [0.38, 0.28, 0.36],
        [0.08, 0.29, -0.47],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]} scale={[0.42, 0.22, 0.32]}>
          <sphereGeometry args={[1, 16, 12]} />
          <meshStandardMaterial
            color={i === 1 ? "#d97848" : "#b95d3d"}
            roughness={0.7}
          />
        </mesh>
      ))}
      {[
        [-0.15, 0.4, 0.2],
        [0.6, 0.4, -0.25],
      ].map(([x, y, z], i) => (
        <mesh
          key={i}
          position={[x, y, z]}
          rotation={[0, 0, i ? -0.8 : 0.6]}
          scale={[0.52, 0.055, 0.2]}
        >
          <sphereGeometry args={[1, 12, 8]} />
          <meshStandardMaterial color="#4f8355" />
        </mesh>
      ))}
    </group>
  );
}
function Phone() {
  return (
    <Float speed={1.3} rotationIntensity={0.06} floatIntensity={0.16}>
      <group position={[1.1, 0.22, 0.65]} rotation={[0, -0.3, 0.15]}>
        <mesh>
          <boxGeometry args={[1.35, 2.55, 0.13]} />
          <meshStandardMaterial color="#192821" roughness={0.45} />
        </mesh>
        <mesh position={[0, 0, 0.072]}>
          <planeGeometry args={[1.2, 2.39]} />
          <meshBasicMaterial color="#fbfaf6" />
        </mesh>
        <Html
          transform
          position={[0, 0, 0.08]}
          distanceFactor={1.65}
          style={{ pointerEvents: "none" }}
        >
          <div
            style={{
              width: 145,
              height: 276,
              padding: "18px 12px",
              background: "#fbfaf6",
              fontFamily: "Manrope,sans-serif",
              borderRadius: 8,
              color: "#1d2924",
            }}
          >
            <small style={{ fontSize: 8, letterSpacing: 2, color: "#718b74" }}>
              THE MENU
            </small>
            <strong
              style={{
                display: "block",
                fontSize: 16,
                lineHeight: 1.1,
                marginTop: 12,
              }}
            >
              Good food,
              <br />
              great moments.
            </strong>
            <div
              style={{
                height: 95,
                marginTop: 14,
                borderRadius: 8,
                background:
                  "radial-gradient(circle,#c96843 0 24%,#5d8b5f 25% 34%,#f3e9d7 35% 64%,#e9e3d5 65%)",
              }}
            />
            <div
              style={{
                fontSize: 9,
                marginTop: 12,
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <b>Signature bowl</b>
              <b>₹349</b>
            </div>
          </div>
        </Html>
      </group>
    </Float>
  );
}
function Stand() {
  return (
    <group position={[2.3, -1.35, -0.6]} rotation={[0, -0.35, 0]}>
      <mesh>
        <boxGeometry args={[0.8, 1.1, 0.12]} />
        <meshStandardMaterial color="#f5ede2" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0, 0.07]}>
        <planeGeometry args={[0.57, 0.57]} />
        <meshBasicMaterial color="#fff" />
      </mesh>
      <Html transform position={[0, 0, 0.079]} distanceFactor={2}>
        <div
          style={{
            width: 42,
            height: 42,
            background:
              "repeating-conic-gradient(#1d2924 0% 25%, #fff 0% 50%) 0/10px 10px",
            pointerEvents: "none",
          }}
        />
      </Html>
    </group>
  );
}
export default function HeroScene() {
  return (
    <Canvas
      camera={{ position: [0, 1.3, 7], fov: 40 }}
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: true }}
      fallback={null}
    >
      <ambientLight intensity={1.2} />
      <hemisphereLight args={["#fff6e8", "#718b74", 2]} />
      <directionalLight position={[-3, 5, 5]} intensity={2.5} />
      <Dish />
      <Phone />
      <Stand />
    </Canvas>
  );
}
