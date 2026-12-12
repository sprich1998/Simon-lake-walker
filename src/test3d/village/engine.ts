import * as T from "three";
import { makeTravelCloak } from "@/components/playground/traveler-cloak";
import { makeTraveler } from "@/components/playground/traveler";
import { atmosphere } from "./atmosphere";
import { buildVillage } from "./buildings";
import { controller, type Controls } from "./controller";
import { Instances, Masonry, type Maps } from "./geometry";
import { landscape } from "./landscape";
import { creek } from "./creek";
import { fieldOfView } from "./layout";

const mapNames = [
  "village",
  "garden",
  "canopy",
  "cliff",
  "slate",
  "flagstone",
  "woodwork",
  "meadow",
  "valley",
  "oak",
  "fern",
  "flowers",
  "wisteria",
  "granite",
  "bark",
  "canvas",
  "timber",
] as const;
const clothing = [
  "hooded-face",
  "mantle",
  "woven-linen",
  "tunic",
  "shoulder-steel",
  "hood",
];

export function startVillage(
  canvas: HTMLCanvasElement,
  onReady: (controls: Controls) => void,
  onMode: (free: boolean) => void,
  onError: () => void,
) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.55));
  renderer.outputColorSpace = T.SRGBColorSpace;
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(fieldOfView, 1, 0.055, 180);
  const textures = new Set<T.Texture>(),
    loader = new T.TextureLoader();
  let closed = false,
    cleanControls: (() => void) | undefined,
    cleanRig: (() => void) | undefined;
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (w && h) {
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  const contextLost = (event: Event) => {
    event.preventDefault();
    if (!closed) {
      renderer.setAnimationLoop(null);
      onError();
    }
  };
  canvas.addEventListener("webglcontextlost", contextLost);
  async function texture(path: string) {
    const t = await loader.loadAsync(path);
    if (closed) {
      t.dispose();
      throw new Error("Village closed");
    }
    textures.add(t);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = Math.min(6, renderer.capabilities.getMaxAnisotropy());
    return t;
  }
  async function load() {
    const [world, clothes] = await Promise.all([
      Promise.all(mapNames.map((k) => texture("/village/" + k + ".webp"))),
      Promise.all(clothing.map((k) => texture("/traveler/" + k + ".webp"))),
    ]);
    if (closed) return;
    const maps = Object.fromEntries(
      mapNames.map((k, i) => [k, world[i]]),
    ) as Maps;
    for (const t of [
      maps.slate,
      maps.woodwork,
      maps.flagstone,
      maps.meadow,
      maps.granite,
      maps.bark,
      maps.timber,
      maps.canvas,
    ]) {
      t.wrapS = t.wrapT = T.RepeatWrapping;
    }
    maps.valley.mapping = T.EquirectangularReflectionMapping;
    scene.background = maps.valley;
    scene.environment = maps.valley;
    scene.environmentIntensity = 0.42;
    scene.backgroundRotation.y = 2.3;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFShadowMap;
    scene.add(new T.HemisphereLight(0xffe6d9, 0x8c7775, 1.63));
    const sun = new T.DirectionalLight(0xffcd91, 2.1);
    sun.position.set(-14, 22, 3);
    sun.target.position.set(0, 0, -12);
    scene.add(sun, sun.target);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, {
      left: -22,
      right: 22,
      top: 22,
      bottom: -22,
      near: 0.5,
      far: 80,
    });
    sun.shadow.normalBias = 0.032;
    sun.shadow.bias = -0.0002;
    const rim = new T.DirectionalLight(0xaaaef9, 1.18);
    rim.position.set(4, 7, -9);
    scene.add(rim);
    const mason = new Masonry(maps),
      instances = new Instances();
    buildVillage(mason, instances);
    landscape(mason, instances, scene);
    const flow = creek(mason, instances, scene);
    const animate = atmosphere(mason, instances, scene);
    mason.build(scene);
    instances.build(scene);
    const rig = makeTraveler(clothes);
    cleanRig = rig.dispose;
    // A second, ankle-length panel hangs under the embroidered shoulder cape.
    const train = makeTravelCloak(rig.cloak.material.map!, "wool", true);
    train.scale.set(0.95, 0.986, 0.94);
    train.position.y = 0.012;
    train.material.color.set(0xb2a1a1);
    train.morphTargetInfluences = rig.cloak.morphTargetInfluences;
    rig.upper.add(train);
    rig.lining.material.color.set(0x514049);
    rig.upper.traverse((obj) => {
      if (
        obj instanceof T.Mesh &&
        obj.material instanceof T.MeshStandardMaterial &&
        obj.material.map?.source === rig.lining.material.map?.source
      ) {
        obj.material.color.set(0x66565b);
        obj.material.emissiveIntensity = 0.02;
      }
    });
    rig.body.traverse((obj) => {
      if (obj instanceof T.Mesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });

    const actor = new T.Group();
    actor.add(rig.body);
    actor.scale.setScalar(1.04);
    scene.add(actor);
    // A soft contact shadow anchors both feet to the steps and paving.
    const shadowMaterial = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {},
      vertexShader: `varying vec2 st;void main(){st=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 st;void main(){float r=dot(st,st)*4.;gl_FragColor=vec4(.065,.037,.072,.35*pow(max(0.,1.-r),2.));}`,
    });
    const shadow = new T.Mesh(new T.PlaneGeometry(0.91, 0.64), shadowMaterial);
    shadow.rotation.x = -Math.PI / 2;
    scene.add(shadow);
    const drive = controller(
      canvas,
      camera,
      rig,
      actor,
      mason.solids,
      mason.floors,
      onMode,
    );
    cleanControls = drive.dispose;
    let prev = 0,
      elapsed = 0;
    const lastShadow = new T.Vector3(Infinity, 0, 0);
    sun.shadow.autoUpdate = false;
    sun.shadow.needsUpdate = true;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    renderer.setAnimationLoop((now: number) => {
      if (closed || document.hidden) {
        prev = 0;
        return;
      }
      const dt = prev ? Math.min(0.05, (now - prev) * 0.001) : 0;
      prev = now;
      elapsed += dt;
      drive.tick(dt);
      if (lastShadow.distanceToSquared(actor.position) > 0.012) {
        sun.shadow.needsUpdate = true;
        lastShadow.copy(actor.position);
      }
      shadow.position.copy(actor.position);
      shadow.position.y += 0.026;
      shadow.rotation.z = actor.rotation.y;
      flow(reduced ? 0 : elapsed);
      animate(reduced ? 0 : elapsed, camera, canvas.height);
      renderer.render(scene, camera);
    });
    // Warm shaders and paint before removing the illustrated loading frame.
    drive.tick(0);
    animate(0, camera, canvas.height);
    renderer.render(scene, camera);
    onReady(drive.control);
  }
  load().catch(() => {
    if (!closed) onError();
  });
  return () => {
    closed = true;
    observer.disconnect();
    canvas.removeEventListener("webglcontextlost", contextLost);
    renderer.setAnimationLoop(null);
    cleanControls?.();
    cleanRig?.();
    const geometries = new Set<T.BufferGeometry>(),
      materials = new Set<T.Material>();
    scene.traverse((obj) => {
      if (obj instanceof T.Mesh || obj instanceof T.Points) {
        geometries.add(obj.geometry);
        for (const mat of Array.isArray(obj.material)
          ? obj.material
          : [obj.material])
          materials.add(mat);
        if (obj instanceof T.InstancedMesh) obj.dispose();
      }
    });
    for (const g of geometries) g.dispose();
    for (const mat of materials) mat.dispose();
    for (const tex of textures) tex.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  };
}
