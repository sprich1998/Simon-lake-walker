import { useLoader } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import { EquirectangularReflectionMapping, SRGBColorSpace, TextureLoader } from "three";

export function DuskSky() {
  const source = useLoader(TextureLoader, "/playground/dusk-sky.webp");
  const panorama = useMemo(() => {
    const sky = source.clone();
    sky.mapping = EquirectangularReflectionMapping;
    sky.colorSpace = SRGBColorSpace;
    sky.needsUpdate = true;
    return sky;
  }, [source]);

  useEffect(() => () => panorama.dispose(), [panorama]);
  return <primitive object={panorama} attach="background" />;
}
