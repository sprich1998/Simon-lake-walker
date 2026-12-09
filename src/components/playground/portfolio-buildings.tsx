import { useEffect, useMemo } from "react";
import { CanvasTexture, SRGBColorSpace } from "three";
import { AboutGarden } from "./about-garden";
import { makeCareerVillage } from "./career-village";
import { ProjectsYard } from "./projects-yard";

function Nameplate({ name, z, y = 2.54 }: { name: string; z: number; y?: number }) {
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
    <mesh position={[0, y, z]}>
      <planeGeometry args={[2.4, 0.525]} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  );
}

function CareerVillage() {
  const village = useMemo(() => makeCareerVillage(), []);
  useEffect(() => () => village.dispose(), [village]);
  return (
    <group name="Career treehouse village" position={[-23, 0, -26]} rotation-y={0.72}>
      <primitive object={village.model} />
      <Nameplate name="Career" z={5.02} />
    </group>
  );
}

export function PortfolioBuildings() {
  return (
    <group name="Portfolio buildings">
      <CareerVillage />
      <ProjectsYard>
        <Nameplate name="Projects" y={3.42} z={-1.115} />
      </ProjectsYard>
      <AboutGarden>
        <Nameplate name="About Me" y={1.52} z={5.79} />
      </AboutGarden>
    </group>
  );
}
