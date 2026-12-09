import {
  BufferGeometry, Color, CylinderGeometry, DoubleSide, Group, InstancedMesh,
  Matrix4, MeshStandardMaterial, Object3D, Vector3,
} from "three";

export type Point = [number, number, number];

// Keep repeated architectural details in one draw call per geometry.
export function sceneryInstances() {
  const rod = new CylinderGeometry(1, 1, 1, 7);
  const stamps = new Map<BufferGeometry, { matrix: Matrix4; color: Color }[]>();
  const transform = new Object3D();
  function stamp(geometry: BufferGeometry, color: string) {
    transform.updateMatrix();
    if (!stamps.has(geometry)) stamps.set(geometry, []);
    stamps.get(geometry)!.push({ matrix: transform.matrix.clone(), color: new Color(color) });
  }
  function place(geometry: BufferGeometry, pos: Point, scale: Point, color: string, yaw = 0, pitch = 0, roll = 0) {
    transform.position.set(...pos);
    transform.rotation.set(pitch, yaw, roll, "YXZ");
    transform.scale.set(...scale);
    stamp(geometry, color);
  }
  const up = new Vector3(0, 1, 0);
  const direction = new Vector3();
  function beam(from: Point, to: Point, radius: number, color = "#513b32", geometry: BufferGeometry = rod) {
    direction.set(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
    transform.scale.set(radius, direction.length(), radius);
    transform.position.set(from[0] + direction.x / 2, from[1] + direction.y / 2, from[2] + direction.z / 2);
    transform.quaternion.setFromUnitVectors(up, direction.normalize());
    stamp(geometry, color);
  }

  function finish(doubleSided: BufferGeometry[], luminous: BufferGeometry[]) {
    const model = new Group();
    const matte = new MeshStandardMaterial({ roughness: 0.93 });
    const twoSided = new MeshStandardMaterial({ roughness: 1, side: DoubleSide });
    const glow = new MeshStandardMaterial({ emissive: "#ffae4e", emissiveIntensity: 0.82 });
    for (const [geometry, instances] of stamps) {
      let material = matte;
      if (doubleSided.includes(geometry)) material = twoSided;
      if (luminous.includes(geometry)) material = glow;
      const mesh = new InstancedMesh(geometry, material, instances.length);
      instances.forEach(({ matrix, color }, i) => {
        mesh.setMatrixAt(i, matrix);
        mesh.setColorAt(i, color);
      });
      model.add(mesh);
    }
    const geometries = [...stamps.keys()];
    return {
      model,
      dispose() {
        for (const mesh of model.children) (mesh as InstancedMesh).dispose();
        for (const geometry of geometries) geometry.dispose();
        matte.dispose();
        twoSided.dispose();
        glow.dispose();
      },
    };
  }
  return { place, beam, finish };
}
