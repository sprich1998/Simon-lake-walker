import {
  BufferGeometry, CatmullRomCurve3, Float32BufferAttribute,
  Group, Mesh, MeshStandardMaterial, OctahedronGeometry, SphereGeometry, SRGBColorSpace, type Texture, TubeGeometry, Vector3,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { armorPoint, makeFaceMask, makeHead, makeHood, makePauldron, makeScarf, makeTunicFront } from "./traveler-details";
import { makeTravelCloak } from "./traveler-cloak";

type Point = [number, number, number];
// Height, half-width, half-depth, and forward/backward offset.
type Section = [number, number, number, number?];

function tailored(sections: Section[], segments = 24) {
  const positions: number[] = [];
  const indices: number[] = [];
  for (const [j, [y, width, depth, z = 0]] of sections.entries()) {
    for (let i = 0; i < segments; i++) {
      const angle = i * Math.PI * 2 / segments;
      positions.push(width * Math.sin(angle), y, z + depth * Math.cos(angle));
      if (j === 0) continue;
      const a = (j - 1) * segments + i;
      const b = (j - 1) * segments + (i + 1) % segments;
      indices.push(a, b, a + segments, b, b + segments, a + segments);
    }
  }
  const top = (sections.length - 1) * segments;
  for (let i = 1; i < segments - 1; i++) {
    indices.push(0, i + 1, i, top, top + i, top + i + 1);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export function makeTraveler(textures: Texture[]) {
  const [portrait, mantle, linen, tunic, steel, hood] = textures.map(source => {
    const map = source.clone();
    map.colorSpace = SRGBColorSpace;
    map.anisotropy = 4;
    map.needsUpdate = true;
    return map;
  });
  const body = new Group();
  const upper = new Group();
  upper.pivot = new Vector3(0, .89, 0);
  body.add(upper);
  const materials = new Map<string, MeshStandardMaterial>();
  const sphere = new SphereGeometry(1, 20, 14);

  function material(color: string) {
    let value = materials.get(color);
    if (!value) {
      value = new MeshStandardMaterial({ color, roughness: 0.82 });
      materials.set(color, value);
    }
    return value;
  }
  function piece(parent: Group, geometry: BufferGeometry, color: string, pos: Point = [0, 0, 0]) {
    const mesh = new Mesh(geometry, material(color));
    mesh.position.set(...pos);
    parent.add(mesh);
    return mesh;
  }
  function oval(parent: Group, pos: Point, scale: Point, color: string) {
    const mesh = piece(parent, sphere, color, pos);
    mesh.scale.set(...scale);
    return mesh;
  }
  function seam(parent: Group, points: Point[], radius: number, color: string) {
    const curve = new CatmullRomCurve3(points.map(p => new Vector3(...p)));
    return piece(parent, new TubeGeometry(curve, 16, radius, 5, false), color);
  }

  const legs = [-1, 1].map(side => {
    const leg = new Group();
    leg.position.set(side * 0.102, 0.89, side * 0.015);
    body.add(leg);
    const knee = new Group();
    const ankle = new Group();
    knee.pivot = new Vector3(0, -.41, 0);
    ankle.pivot = new Vector3(0, -.75, 0);
    leg.add(knee);
    knee.add(ankle);
    const trousers = tailored([
      [-.44,.080,.087],
      [-.405,.087,.098],[-.367,.108,.122],[-.308,.118,.127],[-.17,.103,.118],[.035,.089,.091],
    ]);
    const pleats = trousers.getAttribute("position");
    for (let i=0; i<pleats.count; i++) {
      const angle = Math.atan2(pleats.getX(i),pleats.getZ(i));
      const y = pleats.getY(i);
      const crease = 1 + .052*Math.cos(7*angle+8*y) + .028*Math.sin(3*angle-17*y);
      pleats.setXYZ(i,pleats.getX(i)*crease,y+.012*Math.sin(3*angle+7*y),pleats.getZ(i)*crease);
    }
    trousers.computeVertexNormals();
    piece(leg,trousers,"#434048");
    oval(knee, [0,-.41,0], [.091,.075,.095], "#434048");
    piece(knee, tailored([
      [-.535,.057,.062],[-.509,.083,.089],[-.487,.075,.082],[-.441,.097,.104],[-.407,.088,.096],
    ]), "#434048");
    piece(knee, tailored([
      [-.711,.048,.054],[-.65,.052,.057],[-.58,.063,.064],[-.514,.066,.066],
    ]), "#d0beb0");
    // Two fine cords cross over the wrapped linen rather than floating bands.
    for (const twist of [-1, 1]) {
      const turns: Point[] = [];
      for (let i=0; i<=32; i++) {
        const t=i/32, a=twist*(4*Math.PI*t+.4);
        turns.push([(.05+.018*t)*Math.sin(a),-.71+.197*t,(.055+.013*t)*Math.cos(a)]);
      }
      const cord = new CatmullRomCurve3(turns.map(p=>new Vector3(...p)));
      piece(knee,new TubeGeometry(cord,52,.0035,5,false),"#836951");
    }
    piece(ankle, tailored([
      [-.888,.062,.114,-.031],[-.868,.071,.128,-.035],[-.841,.071,.127,-.033],
      [-.81,.065,.104,-.024],[-.776,.049,.069],[-.706,.052,.058],[-.677,.06,.064],
    ]), "#483a36");
    piece(ankle,tailored([[-.889,.062,.118,-.033],[-.872,.071,.129,-.035]]),"#312c2e");
    seam(ankle,[[-.041,-.69,-.043],[0,-.656,-.060],[.042,-.69,-.043]],.006,"#b48c58");
    const tongue = piece(ankle, tailored([[-.044,.022,.007],[-.028,.035,.012],[.011,.032,.008],[.04,.004,.004]],8),
      "#826c51",[0,-.703,-.057]);
    tongue.rotation.x = -.08;
    seam(ankle,[[0,-.676,-.065],[-.014,-.697,-.069],[0,-.724,-.073],[.014,-.697,-.069],[0,-.676,-.065]],
      .0032,"#dfb87a");
    for (const y of [-.775,-.799,-.82]) {
      seam(ankle,[[-.029,y+.01,-.064],[0,y,-.082],[.029,y+.01,-.064]],.0038,"#ad8b61");
    }
    oval(ankle,[side*.055,-.716,-.006],[.013,.021,.009],"#c79a61");
    return { hip: leg, knee, ankle };
  });

  piece(upper, tailored([
    [.69,.155,.116],[.83,.174,.123],[1.06,.128,.103],[1.23,.162,.115],
    [1.35,.221,.115],[1.42,.18,.092],[1.46,.09,.075],
  ]), "#3e3938");
  piece(upper, tailored([[.94,.161,.119],[.99,.157,.117]]), "#654832");
  upper.add(makeTunicFront(tunic));
  const diamond = piece(upper, new OctahedronGeometry(0.016, 0), "#f0d7a2", [0, 1.22, -0.155]);
  diamond.scale.set(0.7, 1.15, 0.35);
  diamond.material.emissive.set("#c4923e");
  diamond.material.emissiveIntensity = 0.7;
  diamond.material.metalness = 0.4;
  const buckle = piece(upper, tailored([[-.025,.034,.009],[0,.05,.012],[.025,.034,.009]]),
    "#c9a16a",[.008,.969,-.153]);
  buckle.rotation.z = -.08;
  oval(upper,[.008,.969,-.164],[.022,.014,.006],"#4d3932");
  for (const side of [-1,1]) {
    const pouch=piece(upper,tailored([[-.062,.045,.029],[-.050,.056,.034],[.032,.057,.03],[.048,.051,.026]]),
      "#604a3e",[side*.141,.931,-.071]);
    pouch.rotation.y = -side*.5;
    oval(upper,[side*.156,.946,-.10],[.01,.01,.008],"#b08b55");
  }
  seam(upper,[[-.111,1.36,-.104],[-.068,1.279,-.119],[0,1.189,-.12],[.07,1.291,-.113],[.105,1.36,-.099]],
    .005,"#937449");
  piece(upper,tailored([[-.041,.002,.003],[0,.023,.016],[.039,.005,.003]],6),
    "#eaca8d",[0,1.176,-.126]);
  const arms = [-1, 1].map(side => {
    const shoulder = new Group();
    shoulder.position.set(side * .202, 1.35, -.008);
    shoulder.rotation.z = side * .13;
    const elbow = new Group();
    elbow.position.y = -.245;
    elbow.rotation.x = .21;
    upper.add(shoulder);
    shoulder.add(elbow);
    piece(shoulder, tailored([
      [-.26,.059,.062],[-.17,.069,.07],[-.055,.078,.082],[0,.066,.063],
    ]), "#37333a");
    oval(elbow, [0,0,0], [.060,.061,.064], "#37333a");
    piece(elbow, tailored([
      [-.235,.048,.05],[-.205,.055,.055],[-.145,.049,.057],[0,.061,.066],
    ]), "#37333a");
    oval(elbow,[0,-.264,0],[.045,.071,.047],"#604b40");
    oval(elbow,[-side*.017,-.257,-.035],[.022,.043,.021],"#6f5546");
    return { shoulder, elbow };
  });

  const lining = makeTravelCloak(linen, "linen");
  const cloak = makeTravelCloak(mantle, "wool");
  upper.add(lining, cloak);

  const yoke = piece(upper, tailored([
    [1.384,.242,.173],[1.398,.241,.169],[1.410,.231,.162],
    [1.434,.19,.148],[1.466,.153,.138],
  ], 48), "#54484a");
  const yokePoints = yoke.geometry.getAttribute("position");
  for (let i = 0; i < yokePoints.count; i++) {
    const a = 2 * Math.PI * (i % 48) / 48;
    const layer = Math.floor(i / 48);
    const drape = (.025 * Math.cos(2*a+.5) + .031 * Math.sin(a)) * (1 - layer/4);
    yokePoints.setY(i, yokePoints.getY(i) - drape);
  }
  yoke.geometry.computeVertexNormals();
  seam(upper,[[.144,1.44,.068],[.175,1.396,.107],[.201,1.36,.119]],.009,"#b18b5d");

  piece(upper, tailored([[1.43,.074,.071],[1.58,.069,.071]]), "#ae846c");
  upper.add(makeScarf(linen), makeHead(portrait), ...makeFaceMask(), makePauldron(steel), ...makeHood(hood));
  for (const t of [.82, .975]) {
    const rim = Array.from({length: 49}, (_,i) => armorPoint(i*Math.PI/24,t));
    piece(upper, new TubeGeometry(new CatmullRomCurve3(rim),64,t>.9?.007:.003,6,false),"#bf955d");
  }
  for (const a of [.04,.68,1.34,2.0,2.66,3.08]) {
    const p = armorPoint(a,.86);
    oval(upper,p.toArray(),[.008,.008,.008],"#e4bd7b");
  }
  // Leaf-shaped leather tabs and a bronze bell hang from the shoulder clasp.
  for (let i=0; i<5; i++) {
    const leaf = piece(upper,tailored([[-.050,.002,.002],[-.015,.019,.008],[.018,.016,.008],[.039,.004,.003]],8),
      i%2 ? "#766849" : "#62593e",[.247+.019*i,1.36-.017*i,.102-.029*i]);
    leaf.rotation.z = .14*i-.21;
  }
  seam(upper,[[.245,1.375,-.077],[.259,1.319,-.107],[.252,1.275,-.12]],.0036,"#bea06c");
  piece(upper,tailored([[-.032,.024,.024],[-.025,.025,.025],[.003,.016,.016],[.02,.009,.009]],12),
    "#b29466",[.252,1.26,-.12]);

  // Batch the static pieces of each articulated part by material. Both the
  // main camera and the lake's reflection camera draw the dressed traveler.
  function batch(part: Group) {
    const batches = new Map<MeshStandardMaterial, BufferGeometry[]>();
    for (const mesh of [...part.children]) {
      if (!(mesh instanceof Mesh) || mesh === cloak || mesh === lining) continue;
      mesh.updateMatrix();
      const baked = mesh.geometry.clone().applyMatrix4(mesh.matrix);
      const group = batches.get(mesh.material) ?? [];
      group.push(baked);
      batches.set(mesh.material, group);
      part.remove(mesh);
      if (mesh.geometry !== sphere) mesh.geometry.dispose();
    }
    for (const [mat, geometries] of batches) {
      // Sculpted sections have no UVs; their materials use solid colors.
      if (!mat.map) for (const g of geometries) g.deleteAttribute("uv");
      const geometry = mergeGeometries(geometries)!;
      part.add(new Mesh(geometry, mat));
      geometries.forEach(g => g.dispose());
    }
  }
  batch(upper);
  for (const { hip, knee, ankle } of legs) [hip, knee, ankle].forEach(batch);
  for (const { shoulder, elbow } of arms) [shoulder, elbow].forEach(batch);
  sphere.dispose();

  function dispose() {
    for (const map of [portrait, mantle, linen, tunic, steel, hood]) map.dispose();
    body.traverse(object => {
      if (object instanceof Mesh) {
        object.geometry.dispose();
        object.material.dispose();
      }
    });
  }
  return { body, upper, cloak, lining, legs, arms, dispose };
}
