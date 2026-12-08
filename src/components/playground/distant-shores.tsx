import { useFrame, useLoader } from "@react-three/fiber";
import { useRef } from "react";
import { BackSide, type Mesh, MathUtils, RepeatWrapping, SRGBColorSpace, TextureLoader } from "three";

const SHORE_RADIUS = 145;
const SHORE_HEIGHT = SHORE_RADIUS * Math.tan(MathUtils.degToRad(8.6));

export function DistantShores() {
  const shore = useRef<Mesh>(null);
  const texture = useLoader(TextureLoader, "/playground/lake-woodlands.webp");

  useFrame(({ camera }) => {
    // Keep the shore stationary on the horizon for both the main and reflected views.
    shore.current?.position.set(camera.position.x, SHORE_HEIGHT / 2 - 0.12, camera.position.z);
  });

  return (
    <mesh ref={shore} name="Distant shores" scale={[1, 1, -1]}>
      {/* The texture starts at north (-Z) and wraps clockwise through east (+X). */}
      <cylinderGeometry args={[SHORE_RADIUS, SHORE_RADIUS, SHORE_HEIGHT, 160, 1, true]} />
      <meshBasicMaterial
        map={texture}
        map-colorSpace={SRGBColorSpace}
        map-wrapS={RepeatWrapping}
        side={BackSide}
        transparent
        depthWrite={false}
        toneMapped={false}
        fog={false}
      />
    </mesh>
  );
}
