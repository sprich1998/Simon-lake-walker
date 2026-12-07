import {
  BackSide, BufferGeometry, CatmullRomCurve3, DoubleSide, Float32BufferAttribute, Mesh,
  MeshStandardMaterial, type Texture, TubeGeometry, Vector3,
} from "three";

// Sample a swept surface with its own UV seam, keeping the artwork on the
// same side of the garment when viewed from either camera.
function surface(columns: number, rows: number, point: (u: number, t: number) => Vector3) {
  const positions: number[] = [];
  const uv: number[] = [];
  const indices: number[] = [];
  for (let j = 0; j <= rows; j++) {
    for (let i = 0; i <= columns; i++) {
      const u = i/columns, t = j/rows;
      const p = point(u,t);
      positions.push(p.x,p.y,p.z);
      uv.push(u,1-t);
      if (i && j) {
        const n = j*(columns+1)+i;
        indices.push(n-columns-2,n-1,n-columns-1, n-columns-1,n-1,n);
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions,3));
  geometry.setAttribute("uv",new Float32BufferAttribute(uv,2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

const headWidths = [.006,.078,.121,.148,.151,.147,.139,.124,.100,.062,.045];
const headDepths = [.007,.083,.128,.146,.15,.144,.138,.128,.109,.074,.06];

function headRadius(profile: number[], t: number) {
  const row = Math.min(profile.length-2, Math.floor(10*t));
  return profile[row] + (profile[row+1]-profile[row])*(10*t-row);
}

function facePoint(angle: number, level: number) {
  const width = headRadius(headWidths, level);
  const depth = headRadius(headDepths, level);
  const x = width * Math.sin(angle);
  const facing = Math.max(0, -Math.cos(angle));
  const bridge = .011 * Math.exp(-((x/.027)**2) - ((level-.595)/.13)**2);
  const tip = .012 * Math.exp(-((x/.024)**2) - ((level-.681)/.055)**2);
  const wings = .004 * Math.exp(-(((Math.abs(x)-.020)/.011)**2) - ((level-.69)/.04)**2);
  const nose = facing * (bridge + tip + wings);
  const jaw = .038 * Math.exp(-((level-.89)**2)/.012) * facing**2;
  return new Vector3(x, 1.875-.336*level, depth*Math.cos(angle)-nose-jaw);
}

export function makeHead(portrait: Texture) {
  const head = surface(80,50,(u,t) => facePoint(2*Math.PI*u, t));
  return new Mesh(head,new MeshStandardMaterial({map:portrait,emissiveMap:portrait,emissive:"#ffffff",emissiveIntensity:.28,roughness:.95}));
}

// Cut two curved panels on the bias. The raised bridge takes the tension
// across the mouth; the lower hem tucks under the chin and up the jaw.
function maskPoint(u: number, t: number, lift = 0) {
  const angle = (u - .5) * 3.96;
  const front = Math.max(0, Math.cos(angle));
  const cheek = Math.sin(angle);
  const top = .625 - .080 * front**6 - .048 * cheek**4;
  const bottom = .77 + .255 * front**1.25;
  const level = top + (bottom - top) * t;
  const fittedLevel = Math.min(1, level);
  const width = headRadius(headWidths, fittedLevel) + .007;
  const depth = headRadius(headDepths, fittedLevel);
  const chin = .038 * Math.exp(-((level-.89)**2)/.012);
  // Span the hollows below the nose with one continuous cloth silhouette.
  const panelDepth = .174 - .040*t - .039*t**3;
  const ridge = .007 * Math.exp(-((angle/.25)**2)) * Math.sin(Math.PI*t);
  const z = Math.max(depth + .009 + chin*front, panelDepth) + ridge;
  const panel = new Vector3(-width * cheek, 1.875 - .336 * level, -z * Math.cos(angle));
  const fit = facePoint(Math.PI + angle, fittedLevel);
  fit.x -= .002 * cheek;
  fit.z -= .002 * Math.cos(angle);
  fit.y = panel.y;

  // Return the hem to the skin at the bridge and under the jaw. The cloth
  // between the hems has room to span the lips and soften the side profile.
  const fullness = Math.min(1, t / .23, (1-t) / .14);
  fit.lerp(panel, fullness * fullness * (3 - 2 * fullness));
  fit.x -= lift * cheek;
  fit.z -= lift * Math.cos(angle);
  return fit;
}

export function makeFaceMask() {
  const cloth = new Mesh(surface(72,32,maskPoint), new MeshStandardMaterial({
    color: "#454148", roughness: .96, side: DoubleSide,
  }));
  const edging = new MeshStandardMaterial({color: "#514b50", roughness: .92});
  const gold = new MeshStandardMaterial({color: "#bf975b", metalness: .28, roughness: .66});

  function piping(points: Vector3[], radius: number, material: MeshStandardMaterial) {
    const curve = new CatmullRomCurve3(points);
    return new Mesh(new TubeGeometry(curve, points.length * 2, radius, 5, false), material);
  }

  const upperHem = Array.from({length: 49}, (_,i) => maskPoint(i/48, .012, .0007));
  const centerSeam = Array.from({length: 21}, (_,i) => maskPoint(.5, i/20, .0005));

  // Four tapered stitches form the small embroidered star on one cheek.
  const star = [[.701,.20],[.710,.33],[.743,.385],[.711,.403],
    [.698,.55],[.691,.416],[.659,.37],[.689,.35],[.701,.20]];
  const motif = star.map(([u,t]) => maskPoint(1-u,t,.0018));
  return [cloth, piping(upperHem,.0016,edging), piping(centerSeam,.0008,edging),
    piping(motif,.0012,gold)];
}

// The lower edge arches over the eyebrows, then falls beside the jaw and
// closes behind the neck. All three layers share this cut, including the binding.
function hoodPoint(u: number, t: number, inset = 0) {
  const angle = 2 * Math.PI * u;
  const fromBrow = Math.abs(angle - Math.PI);
  const arch = Math.min(1, fromBrow / 1.91);
  const edge = 1.819 - .28 * arch**1.40 - .040 * Math.max(0, Math.cos(angle));
  const crown = 1.942;
  const y = crown + (edge - crown) * t;
  const drop = (crown - y) / .44;
  const width = .218 * Math.sin(Math.min(1, drop/.80)**.72 * Math.PI/2);
  const front = Math.max(0, -Math.cos(angle));
  const back = Math.max(0, Math.cos(angle));
  const gathers = .01 * Math.cos(6*angle+.9*t) * Math.sin(Math.PI*drop)
    + .011 * Math.cos(19*drop+.6*Math.cos(2*angle)) * back * drop;
  const tuck = .022 * Math.max(0, (drop - .74) / .26)**2;
  const radius = width + gathers - tuck - inset * Math.min(1,t*12);
  return new Vector3(
    radius * Math.sin(angle) + .012 * (1-t)**2,
    y - inset*.4,
    (radius + front*.068*t) * Math.cos(angle) + .033*(1-drop) + .036*back*drop,
  );
}

export function makeHood(cloth: Texture) {
  const outside = new Mesh(surface(96,40,hoodPoint), new MeshStandardMaterial({
    map: cloth, roughness: .96,
  }));
  const lining = new Mesh(surface(96,40,(u,t)=>hoodPoint(u,t,.004)), new MeshStandardMaterial({
    color: "#403941", side: BackSide, roughness: 1,
  }));
  const welt = Array.from({length: 121}, (_,i)=>hoodPoint(i/120,1));
  const binding = new Mesh(
    new TubeGeometry(new CatmullRomCurve3(welt), 100, .0026, 6, false),
    new MeshStandardMaterial({color: "#bb935b", roughness: .8}),
  );
  return [outside, lining, binding];
}

export function makeScarf(linen: Texture) {
  const geometry = surface(88,32,(u,t)=>{
    const a=2*Math.PI*u;
    const slant=.048*Math.sin(a+.48)-.019*Math.cos(2*a);
    const winding=t*2.1+.38*Math.sin(a+.5)+.085*Math.cos(3*a);
    const pleat=.008*Math.cos(winding*2*Math.PI);
    const rolledEdge=.043*Math.exp(-t*t/.0016);
    const fullness=.027*Math.sin(Math.PI*t)+pleat-rolledEdge;
    return new Vector3(
      (.129+.094*t+fullness)*Math.sin(a),
      1.566-.174*t+slant*t+.012*Math.cos(a-.6),
      (.12+.048*t+fullness)*Math.cos(a),
    );
  });
  return new Mesh(geometry,new MeshStandardMaterial({
    map:linen,emissiveMap:linen,emissive:"#ffffff",emissiveIntensity:.13,roughness:.98,side:DoubleSide,
  }));
}

// The right pauldron curves over the shoulder and flares down the outside
// of the arm. Its rim and engraving follow that same curved surface.
export function armorPoint(a: number,t: number) {
  const outside=(1+Math.sin(a))/2;
  const spread=Math.sin(t*1.50);
  return new Vector3(
    .204+(.089+.035*outside)*spread*Math.sin(a)+.023*t,
    1.491-.097*t*t-.11*outside*t*t+.012*Math.cos(2*a)*t,
    .141*spread*Math.cos(a),
  );
}

export function makePauldron(steel: Texture) {
  const geometry=surface(56,18,(u,t)=>armorPoint(2*Math.PI*u,t));
  return new Mesh(geometry,new MeshStandardMaterial({
    map:steel,metalness:.22,roughness:.55,side:DoubleSide,
  }));
}

export function makeTunicFront(map: Texture) {
  const geometry = surface(32,20,(u,t)=>{
    const cross=(u-.5)*2;
    const width=.124+.038*Math.cos(t*2*Math.PI);
    return new Vector3(
      width*cross,
      1.36-t*(.59+.06*(1-Math.abs(cross))+.016*Math.sin(7*cross)),
      -.129+.046*cross*cross-.016*t*t-.008*Math.cos(cross*7)*t,
    );
  });
  return new Mesh(geometry,new MeshStandardMaterial({map,roughness:.93,side:DoubleSide}));
}
