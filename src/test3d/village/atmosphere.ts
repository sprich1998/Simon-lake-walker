import * as T from "three";
import { atDepth, groundPoint, type Pixel } from "./layout";
import { Instances, Masonry } from "./geometry";
import { randomSource } from "./landscape";

export function atmosphere(m: Masonry, parts: Instances, scene: T.Scene) {
  const rand = randomSource(7641);
  const v = (x: number, y: number, z: number) => new T.Vector3(x, y, z);
  const sparks: T.Vector3[] = [],
    glowPositions: T.Vector3[] = [];
  function lantern(base: T.Vector3, h: number, s: number) {
    const { x, y, z } = base,
      head = y + h;
    parts.shape(
      parts.box,
      m.stone,
      x,
      y + h * 0.35,
      z,
      s * 0.85,
      h * 0.7,
      s * 0.85,
      0xc4b7a3,
    );
    parts.shape(
      parts.box,
      parts.metal,
      x,
      head - s * 0.59,
      z,
      s * 1.15,
      s * 0.18,
      s * 1.15,
      0x573d29,
    );
    parts.shape(
      parts.box,
      parts.light,
      x,
      head,
      z,
      s * 0.73,
      s * 1.12,
      s * 0.73,
      0xffe4a1,
    );
    parts.shape(
      parts.cone,
      parts.metal,
      x,
      head + s * 0.77,
      z,
      s * 0.9,
      s * 0.6,
      s * 0.9,
      0x8c6039,
      0,
      Math.PI / 4,
    );
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        parts.shape(
          parts.box,
          parts.metal,
          x + a * s * 0.42,
          head,
          z + b * s * 0.42,
          s * 0.085,
          s * 1.23,
          s * 0.085,
          0x674425,
        );
    parts.shape(
      parts.ball,
      parts.metal,
      x,
      head + s * 1.15,
      z,
      s * 0.09,
      s * 0.17,
      s * 0.09,
      0xdaac67,
    );
    glowPositions.push(v(x, head, z));
  }
  for (const uv of [
    [884, 640],
    [636, 528],
    [556, 435],
    [500, 381],
    [701, 382],
    [1090, 501],
    [379, 532],
    [140, 568],
    [65, 514],
    [787, 355],
  ] as Pixel[]) {
    const p = groundPoint(uv);
    lantern(p, Math.max(0.32, -p.z * 0.064), Math.max(0.095, -p.z * 0.018));
  }
  for (const uv of [
    [292, 263],
    [465, 250],
    [783, 256],
    [645, 115],
    [554, 341],
    [1027, 419],
    [734, 468],
    [1111, 304],
    [593, 699],
    [1181, 729],
    [814, 665],
    [642, 718],
  ] as Pixel[]) {
    const p = uv[1] > 360 ? groundPoint(uv) : atDepth(uv, 19);
    glowPositions.push(p);
  }

  // A seated cat has a full profile when the camera leaves the riverbank.
  const cat = groundPoint([531, 631]),
    fur = 0xe8d5bb;
  parts.shape(
    parts.stone,
    m.stone,
    cat.x,
    cat.y + 0.075,
    cat.z,
    0.29,
    0.16,
    0.26,
    0xbdaf9c,
    0.08,
    0.6,
  );
  const py = cat.y + 0.155;
  parts.shape(
    parts.ball,
    parts.paint,
    cat.x,
    py + 0.145,
    cat.z,
    0.1,
    0.18,
    0.119,
    fur,
    -0.19,
  );
  parts.shape(
    parts.ball,
    parts.paint,
    cat.x,
    py + 0.306,
    cat.z - 0.055,
    0.088,
    0.085,
    0.084,
    0xf1dcc4,
  );
  for (const side of [-1, 1]) {
    parts.shape(
      parts.cone,
      parts.paint,
      cat.x + side * 0.052,
      py + 0.386,
      cat.z - 0.054,
      0.045,
      0.086,
      0.041,
      fur,
      0.09,
      0,
      -side * 0.16,
    );
    parts.shape(
      parts.ball,
      parts.paint,
      cat.x + side * 0.041,
      py + 0.311,
      cat.z - 0.124,
      0.014,
      0.014,
      0.008,
      0x6a7256,
    );
    parts.shape(
      parts.ball,
      parts.paint,
      cat.x + side * 0.055,
      py + 0.032,
      cat.z - 0.065,
      0.037,
      0.031,
      0.076,
      fur,
    );
  }
  const tail = new T.CatmullRomCurve3([
    v(cat.x + 0.06, py + 0.09, cat.z + 0.08),
    v(cat.x + 0.15, py + 0.027, cat.z + 0.12),
    v(cat.x + 0.04, py + 0.012, cat.z + 0.2),
    v(cat.x - 0.074, py - 0.055, cat.z + 0.19),
  ]);
  for (let i = 0; i < 10; i++)
    parts.beam(
      tail.getPoint(i / 10),
      tail.getPoint((i + 1) / 10),
      0.022,
      parts.paint,
      fur,
    );

  const camp = groundPoint([1007, 636]);
  for (let i = 0; i < 10; i++) {
    const a = i * 0.628;
    parts.shape(
      parts.stone,
      m.stone,
      camp.x + Math.cos(a) * 0.37,
      camp.y + 0.06,
      camp.z + Math.sin(a) * 0.32,
      0.11,
      0.09,
      0.09,
      0xc0afa2,
      rand(),
      rand(),
    );
    if (i % 2 === 0)
      parts.beam(
        camp.clone().add(v(0.28 * Math.cos(a), 0.06, 0.26 * Math.sin(a))),
        camp.clone().add(v(-0.08 * Math.cos(a), 0.22, -0.08 * Math.sin(a))),
        0.052,
        m.wood,
        0x8a7160,
      );
  }
  const fireMaterial = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
    uniforms: { time: { value: 0 } },
    vertexShader: `varying vec2 uvv;void main(){uvv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 uvv;uniform float time;
    void main(){float y=uvv.y;float x=(uvv.x-.5)*2.+.14*sin(10.*y-time*3.7)*y+.075*sin(24.*y+time*5.);
    float flame=(1.-y)*(.72+.13*sin(time*5.+y*12.)+.11*sin(y*22.-time*8.))-abs(x);
    float alpha=smoothstep(-.035,.13,flame)*smoothstep(.0,.12,y);
    gl_FragColor=vec4(mix(vec3(1.,.28,.024),vec3(1.,.96,.50),smoothstep(.06,.5,flame)),alpha);
    #include <colorspace_fragment>
    }`,
  });
  const fire = new T.Mesh(new T.PlaneGeometry(0.74, 0.77), fireMaterial);
  fire.position.copy(camp).y += 0.42;
  scene.add(fire);
  for (let i = 0; i < 34; i++)
    sparks.push(
      camp
        .clone()
        .add(v((rand() - 0.5) * 0.45, rand() * 1.3, (rand() - 0.5) * 0.44)),
    );

  const center = atDepth([579, 299], 17.5);
  const orrery = new T.Group();
  orrery.position.copy(center);
  scene.add(orrery);
  const gold = new T.MeshBasicMaterial({ color: 0xffdc88 });
  for (let i = 0; i < 3; i++) {
    const band = new T.Mesh(
      new T.TorusGeometry(0.78 + i * 0.09, 0.015, 7, 90),
      gold,
    );
    band.rotation.set(0.44 + i * 0.68, 0.25 + i * 0.41, 0.2 + i * 0.57);
    orrery.add(band);
  }
  glowPositions.push(center);

  for (let i = 0; i < 175; i++)
    sparks.push(v((rand() - 0.5) * 24, 0.25 + rand() * 3, -4 - rand() * 19));
  const sparkGeo = new T.BufferGeometry();
  sparkGeo.setAttribute(
    "position",
    new T.Float32BufferAttribute(
      sparks.flatMap((p) => p.toArray()),
      3,
    ),
  );
  const motes = new T.ShaderMaterial({
    uniforms: { time: { value: 0 }, scale: { value: 500 } },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `uniform float time,scale;varying float pulse;
    void main(){vec3 p=position;float seed=dot(p,vec3(2.1,19.4,.89));p.x+=.09*sin(time*.47+seed);p.y+=.09*sin(time*.66+seed);
    pulse=.18+.82*pow(.5+.5*sin(seed+time*1.2),2.);vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
    gl_PointSize=clamp(scale*.034/max(.2,-mv.z),1.4,10.);}`,
    fragmentShader: `varying float pulse;void main(){float r=length(gl_PointCoord-.5)*2.;float a=max(0.,1.-r);
    gl_FragColor=vec4(1.,.68,.19,a*a*pulse);
    #include <colorspace_fragment>
    }`,
  });
  scene.add(new T.Points(sparkGeo, motes));
  const glowGeo = new T.BufferGeometry();
  glowGeo.setAttribute(
    "position",
    new T.Float32BufferAttribute(
      glowPositions.flatMap((p) => p.toArray()),
      3,
    ),
  );
  const halo = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: { scale: { value: 500 } },
    vertexShader: `uniform float scale;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);mv.z+=.16;gl_Position=projectionMatrix*mv;gl_PointSize=clamp(scale*.65/max(.1,-mv.z),4.,90.);}`,
    fragmentShader: `void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(1.,.45,.08,.44*pow(max(0.,1.-r),3.));
    #include <colorspace_fragment>
    }`,
  });
  scene.add(new T.Points(glowGeo, halo));

  return (time: number, camera: T.Camera, height: number) => {
    fire.quaternion.copy(camera.quaternion);
    fireMaterial.uniforms.time.value = time;
    orrery.rotation.y = time * 0.12;
    motes.uniforms.time.value = time;
    halo.uniforms.scale.value = height;
    motes.uniforms.scale.value = height;
  };
}
