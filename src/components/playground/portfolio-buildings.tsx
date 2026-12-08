import { useEffect, useMemo } from "react";
import { CanvasTexture, Shape, SRGBColorSpace } from "three";

function Block({ position, size, color }: {
  position: [number, number, number];
  size: [number, number, number];
  color: string;
}) {
  return (
    <mesh position={position}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
}

function Nameplate({ name, z }: { name: string; z: number }) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 112;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#263431";
    ctx.fillRect(0, 0, 512, 112);
    ctx.strokeStyle = "#ba986b";
    ctx.lineWidth = 3;
    ctx.strokeRect(7, 7, 498, 98);
    ctx.fillStyle = "#fff0cb";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "60px Georgia, serif";
    ctx.fillText(name, 256, 58);
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace;
    return map;
  }, [name]);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <mesh position={[0, 2.54, z]}>
      <planeGeometry args={[2.4, 0.525]} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  );
}

function Pavilion({ name, x, z, yaw, width, roofColor }: {
  name: string; x: number; z: number; yaw: number; width: number; roofColor: string;
}) {
  const depth = 4;
  const front = depth / 2;
  // Extrude the gable along the facade, including the overhanging eaves.
  const gable = useMemo(() => new Shape()
    .moveTo(-2.5, 0).lineTo(-2.5, 0.14).lineTo(0, 1.22)
    .lineTo(2.5, 0.14).lineTo(2.5, 0).closePath(), []);
  const windowWidth = width / 2 - 1.25;
  return (
    <group name={name} position={[x, 0, z]} rotation-y={yaw}>
      <Block position={[0, 0.12, 0]} size={[width + 0.8, 0.28, depth + 1.1]} color="#797774" />
      <Block position={[0, 1.62, 0]} size={[width, 2.74, depth]} color="#ddcdb2" />
      <Block position={[0, 1.25, front]} size={[1.12, 2, 0.12]} color="#443a34" />
      {[-1, 1].map((side) => (
        <group key={side} position={[side * (0.72 + windowWidth / 2), 1.48, front]}>
          <Block position={[0, 0, 0]} size={[windowWidth, 1.25, 0.12]} color="#56483d" />
          <mesh position-z={0.07}>
            <planeGeometry args={[windowWidth - 0.16, 1.09]} />
            <meshStandardMaterial color="#e5c18d" emissive="#f7b55f" emissiveIntensity={0.48} />
          </mesh>
          <Block position={[0, 0, 0.08]} size={[0.07, 1.12, 0.04]} color="#56483d" />
        </group>
      ))}
      <Nameplate name={name} z={front + 0.02} />
      <mesh position={[-width / 2 - 0.4, 2.97, 0]} rotation-y={Math.PI / 2}>
        <extrudeGeometry args={[gable, { depth: width + 0.8, bevelEnabled: false }]} />
        <meshStandardMaterial color={roofColor} flatShading />
      </mesh>
    </group>
  );
}

export function PortfolioBuildings() {
  return (
    <group name="Portfolio buildings">
      <Pavilion name="Career" x={-9} z={-8} yaw={Math.PI / 2} width={4.4} roofColor="#485d60" />
      <Pavilion name="Projects" x={10} z={0} yaw={-Math.PI / 2} width={9.2} roofColor="#424f5c" />
      <Pavilion name="About Me" x={-9} z={9} yaw={Math.PI / 2} width={4.4} roofColor="#885b49" />
    </group>
  );
}
