import { useFrame, useThree } from "@react-three/fiber";
import { type RefObject, useEffect, useMemo, useRef } from "react";
import { PlaneGeometry, ShaderMaterial, Vector3 } from "three";
import { Reflector } from "three/addons/objects/Reflector.js";

import type { Footfall } from "./run-animation";
const RIPPLE_COUNT = 8;
const RIPPLE_SECONDS = 2;

const lakeShader = {
  name: "LakeSurface",
  uniforms: {
    // The reflector supplies its color, mirrored scene texture and projection.
    color: { value: null },
    tDiffuse: { value: null },
    textureMatrix: { value: null },
    time: { value: 0 },
    steps: {
      value: Array.from({ length: RIPPLE_COUNT }, () => new Vector3(0, 0, -RIPPLE_SECONDS)),
    },
  },
  vertexShader: /* glsl */ `
    uniform mat4 textureMatrix;
    varying vec4 mirrorCoord;
    varying vec3 lakePoint;

    void main() {
      lakePoint = (modelMatrix * vec4(position, 1.0)).xyz;
      mirrorCoord = textureMatrix * vec4(position, 1.0);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform vec3 color;
    uniform float time;
    uniform vec3 steps[${RIPPLE_COUNT}];
    varying vec4 mirrorCoord;
    varying vec3 lakePoint;

    // Each train has a different heading and wavelength. Fade it out once
    // a screen pixel spans a crest, so the far shore stays free of shimmer.
    float windWave(vec2 point, vec2 wave, float speed, float phase) {
      float angle = dot(point, wave);
      float visible = 1.0 - smoothstep(0.5, 2.6, fwidth(angle));
      return sin(angle + phase - time * speed) * visible;
    }

    void main() {
      vec2 p = lakePoint.xz;
      float gust = 0.48 + 0.28 * sin(dot(p, vec2(0.57, -0.29)) - time * 0.37)
                        + 0.18 * sin(dot(p, vec2(0.24, 0.83)) - time * 0.52);
      float bend = sin(dot(p, vec2(0.91, 0.36)) - time * 0.43);
      vec2 breeze = gust * (
        vec2(0.28, 0.96) * 0.022 * windWave(p, vec2(3.2, 11.0), 2.5, bend) +
        vec2(-0.15, 0.99) * 0.012 * windWave(p, vec2(-3.1, 20.5), 3.6, 1.6 * bend) +
        vec2(0.71, 0.70) * 0.008 * windWave(p, vec2(19.4, 19.1), 4.2, -bend)
      );
      vec2 slope = vec2(0.0);
      for (int i = 0; i < ${RIPPLE_COUNT}; ++i) {
        float age = time - steps[i].z;
        if (age < 0.0 || age >= ${RIPPLE_SECONDS.toFixed(1)}) continue;
        vec2 offset = lakePoint.xz - steps[i].xy;
        float radius = length(offset);
        float front = radius - 1.1 * age;
        float envelope = exp(-42.0 * front * front)
          * (1.0 - smoothstep(0.2, ${RIPPLE_SECONDS.toFixed(1)}, age));
        slope += offset / max(radius, 0.001) * sin(34.0 * front) * envelope;
      }

      vec3 screenWind = mat3(viewMatrix) * vec3(breeze.x, 0.0, breeze.y);
      vec2 screenStep = (viewMatrix * vec4(slope.x, 0.0, slope.y, 0.0)).xy;
      vec2 uv = mirrorCoord.xy / mirrorCoord.w;
      uv += vec2(screenWind.x, screenWind.z) * 0.34 + 0.043 * screenStep / mirrorCoord.w;
      // A gently tilted surface spreads fine reflections. Leave some sharp detail
      // in the middle sample so distant lanterns still read against the shore.
      float roughness = clamp(gust + 0.45 * length(slope), 0.0, 1.0);
      vec2 spread = vec2(0.4, 1.6) * roughness / vec2(textureSize(tDiffuse, 0));
      vec3 reflected = texture2D(tDiffuse, clamp(uv, 0.0, 1.0)).rgb * 0.5
                     + texture2D(tDiffuse, clamp(uv - spread, 0.0, 1.0)).rgb * 0.25
                     + texture2D(tDiffuse, clamp(uv + spread, 0.0, 1.0)).rgb * 0.25;

      vec2 tilt = breeze + 0.045 * slope;
      vec3 normal = normalize(vec3(-tilt.x, 1.0, -tilt.y));
      float incidence = clamp(dot(normalize(cameraPosition - lakePoint), normal), 0.0, 1.0);
      // Schlick Fresnel for air to water. Compress the extremes for dusk:
      // the shore stays luminous and the nearby traveler retains a faint outline.
      float fresnel = 0.02 + 0.98 * pow(1.0 - incidence, 5.0);
      float reflectance = mix(0.06, 0.79, fresnel);
      vec3 surface = mix(color, reflected, reflectance);
      // Keep fine wind highlights visible even where the sky is nearly uniform.
      surface *= 1.0 + 2.4 * dot(breeze, vec2(-0.38, 0.93));
      surface += 0.028 * dot(slope, vec2(-0.7, 0.7));
      gl_FragColor = vec4(max(surface, 0.0), 1.0);
      #include <colorspace_fragment>
    }
  `,
};

export function Lake({ footfall }: { footfall: RefObject<Footfall> }) {
  const surface = useRef<Reflector>(null);
  const size = useThree((state) => state.size);
  // Cover the camera's 180 m far plane without clipping enormous triangles
  // across the shallow foundations around the lake.
  const lake = useMemo(() => new Reflector(new PlaneGeometry(400, 400, 8, 8), {
    shader: lakeShader,
    color: "#203344",
    multisample: 0,
  }), []);
  const lastContact = useRef(0);

  useEffect(() => {
    const scale = Math.min(1, 1024 / Math.max(size.width, size.height, 1));
    lake.getRenderTarget().setSize(
      Math.max(1, Math.round(size.width * scale)),
      Math.max(1, Math.round(size.height * scale)),
    );
  }, [lake, size.width, size.height]);

  useEffect(() => () => {
    lake.dispose();
    lake.geometry.dispose();
  }, [lake]);

  useFrame(({ clock, camera }) => {
    if (!surface.current) return;
    surface.current.position.set(camera.position.x, 0, camera.position.z);
    const { uniforms } = surface.current.material as ShaderMaterial;
    uniforms.time.value = clock.elapsedTime;
    const { count, x, z } = footfall.current;
    if (count > 0 && count !== lastContact.current) {
      uniforms.steps.value[(count - 1) % RIPPLE_COUNT].set(x, z, clock.elapsedTime);
      lastContact.current = count;
    }
  });

  return <primitive ref={surface} object={lake} rotation-x={-Math.PI / 2} name="Lake" />;
}
