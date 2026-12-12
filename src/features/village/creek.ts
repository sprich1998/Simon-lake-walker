import * as T from "three";
import {
  projectionGLSL,
  creekEdges,
  groundHeight,
  bridgeZ,
  bridgeWidth,
  atDepth,
} from "./layout";
import { Instances, Masonry, repeatUV } from "./geometry";

export function creek(m: Masonry, props: Instances, scene: T.Scene) {
  const positions: number[] = [],
    uvs: number[] = [],
    indices: number[] = [];
  for (let i = 0; i < creekEdges.length; i++) {
    const [a, b] = creekEdges[i];
    for (let j = 0; j < 2; j++) {
      const p = j ? b : a;
      positions.push(p.x, p.y + 0.026, p.z);
      uvs.push(j, i);
    }
    if (i > 0) {
      const k = i * 2;
      indices.push(k - 2, k - 1, k, k - 1, k + 1, k);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  const water = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: {
      time: { value: 0 },
      valley: { value: m.maps.valley },
      art: { value: m.maps.village },
    },
    vertexShader: `varying vec3 world;varying vec2 st;void main(){world=position;st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 world;varying vec2 st;uniform sampler2D valley,art;uniform float time;
    ${projectionGLSL}
    void main(){
      vec3 uvq=villageProjection(world);vec2 original=uvq.xy/uvq.z;
      vec3 viewRay=normalize(cameraPosition-world);
      float wave=sin(58.*world.z+6.*sin(3.*world.x)-time*2.3);
      vec3 normal=normalize(vec3(.037*sin(world.x*44.+time),1.,.052*wave));
      vec3 reflection=reflect(-viewRay,normal);
      vec2 env=vec2(atan(reflection.z,reflection.x)*.15915+.5,asin(reflection.y)*.31831+.5);
      vec3 reflected=texture2D(valley,env).rgb;
      vec3 pool=mix(vec3(.031,.051,.067),reflected,.23+.48*pow(1.-max(0.,viewRay.y),3.));
      float match=smoothstep(.55,.97,dot(normalize(vec3(0.,3.,0.)-world),viewRay));
      vec3 paint=texture2D(art,original+normal.xz*.002).rgb;
      gl_FragColor=vec4(mix(pool,paint,match*.86)+.06*pow(.5+.5*wave,12.),1.);
      #include <colorspace_fragment>
    }`,
  });
  scene.add(new T.Mesh(geo, water));

  // A low timber footbridge connects the workshop side of the creek.
  const [a, b] = creekEdges[7];
  const left = a.x - 0.22,
    right = b.x + 0.22;
  for (let i = 0; i <= 10; i++) {
    const t = i / 10,
      x = T.MathUtils.lerp(left, right, t);
    const y = groundHeight(x, bridgeZ) + 0.055 + 0.09 * Math.sin(t * Math.PI);
    props.shape(
      props.box,
      m.wood,
      x,
      y,
      bridgeZ,
      (right - left) / 10 - 0.006,
      0.063,
      bridgeWidth,
      0xb5a58c,
    );
    if (i % 5 === 0)
      for (const sign of [-1, 1]) {
        const z = bridgeZ + sign * bridgeWidth * 0.49;
        props.shape(
          props.box,
          m.wood,
          x,
          y + 0.16,
          z,
          0.052,
          0.42,
          0.052,
          0xbeaa90,
        );
      }
  }
  for (const side of [-1, 1]) {
    const z = bridgeZ + side * bridgeWidth * 0.49;
    for (let i = 0; i < 2; i++) {
      const x0 = T.MathUtils.lerp(left, right, i / 2),
        x1 = T.MathUtils.lerp(left, right, (i + 1) / 2);
      props.beam(
        new T.Vector3(x0, groundHeight(x0, z) + 0.39 + (i ? 0.09 : 0), z),
        new T.Vector3(x1, groundHeight(x1, z) + 0.39 + (i ? 0 : 0.09), z),
        0.017,
        m.wood,
        0xe0c9a8,
      );
    }
  }

  // The ribbon of falling water follows the outer cliff. Its base fades into
  // spray, and a second, shorter fall descends beside the upper stairs.
  const falls = new T.ShaderMaterial({
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
    uniforms: { time: water.uniforms.time },
    vertexShader: `varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 st;uniform float time;void main(){float strand=sin(st.x*82.+sin(st.y*12.+time*2.))*sin(st.x*131.-st.y*3.+time*1.4);
    float edge=smoothstep(0.,.14,st.x)*smoothstep(0.,.14,1.-st.x);
    float alpha=(.2+.65*pow(.5+.5*strand,2.))*edge*smoothstep(0.,.16,st.y);
    gl_FragColor=vec4(.66,.78,.96,alpha);
    #include <colorspace_fragment>
    }`,
  });
  for (const [x0, y0, x1, y1, d] of [
    [1157, 204, 1200, 295, 43],
    [1136, 361, 1181, 442, 26],
    [479, 448, 498, 473, 9.9],
  ]) {
    m.quad(
      atDepth([x0, y1], d - 0.16),
      atDepth([x1, y1], d - 0.16),
      atDepth([x1 + 4, y0], d),
      atDepth([x0 + 4, y0], d),
      falls,
      repeatUV(),
    );
  }
  return (t: number) => {
    water.uniforms.time.value = t;
  };
}
