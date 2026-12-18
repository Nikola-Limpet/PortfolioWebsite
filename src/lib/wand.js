import {
  CatmullRomCurve3,
  CylinderGeometry,
  Group,
  Mesh,
  OctahedronGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector3,
} from "three";

// An astronomer's wand. Two brass rings hold a floating crystal at the focus.
export function createWand(grip, brass, finish, distant) {
  const walnut = finish([0.38, 0.17, 0.08], 0.16);
  const crystal = finish([0.44, 0.92, 0.86], 0.22, "LAMP");
  const mount = new Group();
  grip.add(mount);
  function part(geometry, material, height) {
    const mesh = new Mesh(geometry, material);
    mesh.position.y = height;
    mount.add(mesh);
    return mesh;
  }
  part(new CylinderGeometry(0.046, 0.112, 2.3, 12), walnut, 0.61);
  for (const [height, radius, length] of [
    [-0.54, 0.136, 0.077],
    [-0.42, 0.12, 0.034],
    [0.32, 0.132, 0.09],
    [0.42, 0.104, 0.036],
    [1.61, 0.065, 0.037],
    [1.73, 0.09, 0.09],
  ])
    part(
      new CylinderGeometry(radius, radius, length, distant ? 8 : 16),
      brass,
      height,
    );
  part(new OctahedronGeometry(0.134), crystal, -0.64);

  const spiral = Array.from({ length: 49 }, (_, i) => {
    const p = i / 48,
      a = p * Math.PI * 7,
      r = 0.086 - 0.036 * p;
    return new Vector3(r * Math.cos(a), 0.44 + 1.17 * p, r * Math.sin(a));
  });
  if (!distant)
    part(
      new TubeGeometry(new CatmullRomCurve3(spiral), 64, 0.014, 6),
      brass,
      0,
    );
  const ring = new TorusGeometry(
    0.22,
    0.022,
    distant ? 4 : 8,
    distant ? 14 : 40,
  );
  part(ring, brass, 1.99);
  part(ring, brass, 1.99).rotation.set(0.68, 1.1, 0.3);
  const tip = part(new OctahedronGeometry(0.116), crystal, 1.99);
  tip.scale.y = 1.46;
  return tip;
}
