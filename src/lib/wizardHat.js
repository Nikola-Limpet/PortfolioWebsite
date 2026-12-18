import {
  BufferGeometry,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  Mesh,
  OctahedronGeometry,
} from "three";

// Each row describes a cross-section of the hat, from the rolled brim
// to the tip. Tilting the upper rings gives the felt a soft hooked point.
function fabric(rows, segments) {
  const vertices = [],
    indices = [];
  rows.forEach(([radius, height, shift = 0, bend = 0, ripple = 0], row) => {
    for (let i = 0; i < segments; i++) {
      const a = (Math.PI * 2 * i) / segments;
      const fold = Math.sin(3 * a + 0.7) + 0.38 * Math.sin(5 * a);
      const r = radius * (1 + 0.018 * fold);
      const x = r * Math.sin(a);
      vertices.push(
        shift + x * Math.cos(bend),
        height - x * Math.sin(bend) + ripple * fold,
        0.88 * r * Math.cos(a),
      );
      if (row === 0) continue;
      const j = row * segments + i;
      const next = row * segments + ((i + 1) % segments);
      indices.push(j - segments, next - segments, j, next - segments, next, j);
    }
  });
  const surface = new BufferGeometry();
  surface.setAttribute("position", new Float32BufferAttribute(vertices, 3));
  surface.setIndex(indices);
  surface.computeVertexNormals();
  return surface;
}

export function wizardHat(head, finish, distant) {
  const hat = new Group();
  head.add(hat);
  hat.position.set(0, 0.24, -0.04);
  hat.scale.set(0.46, 0.65, 0.5);
  hat.rotation.set(-0.14, 0, -0.12);
  const felt = finish([0.092, 0.164, 0.235], 0.085, "FELT");
  const brass = finish([1.1, 0.785, 0.375], 0.56);
  const leather = finish([0.28, 0.155, 0.086], 0.18);
  const gem = finish([0.11, 0.56, 0.54], 0.55, "LAMP");
  function layer(material, rows) {
    material.side = DoubleSide;
    hat.add(new Mesh(fabric(rows, distant ? 24 : 56), material));
  }
  layer(felt, [
    [0.68, 0.015],
    [1.35, 0.028, 0, 0, 0.036],
    [1.84, 0.04, 0, 0, 0.112],
    [1.98, 0.048, 0, 0, 0.154],
    [2.01, 0.093, 0, 0, 0.15],
    [1.94, 0.143, 0, 0, 0.14],
    [1.57, 0.16, 0, 0, 0.08],
    [1.26, 0.17, 0, 0, 0.04],
    [1.18, 0.33, 0, 0, 0.037],
    [1.04, 0.56, 0.01, 0, 0.039],
    [0.99, 0.61, 0, 0, 0.048],
    [0.93, 0.67, -0.02, 0, 0.028],
    [0.94, 0.715, -0.026, 0, 0.035],
    [0.8, 0.91, -0.024, 0, 0.032],
    [0.6, 1.14, -0.018, 0.06, 0.04],
    [0.57, 1.19, -0.033, 0.11, 0.044],
    [0.58, 1.23, -0.03, 0.14, 0.03],
    [0.47, 1.41, 0.025, 0.22, 0.02],
    [0.39, 1.55, 0.13, 0.41, 0.02],
    [0.33, 1.64, 0.24, 0.66],
    [0.31, 1.69, 0.29, 0.76],
    [0.27, 1.77, 0.39, 1.02],
    [0.21, 1.83, 0.57, 1.36],
    [0.142, 1.83, 0.79, 1.68],
    [0.069, 1.77, 1, 2.03],
    [0, 1.65, 1.18, 2.4],
  ]);
  layer(brass, [
    [2.005, 0.055, 0, 0, 0.15],
    [2.025, 0.093, 0, 0, 0.15],
    [1.99, 0.123, 0, 0, 0.15],
  ]);
  layer(leather, [
    [1.24, 0.225, 0, 0, 0.04],
    [1.225, 0.33, 0, 0, 0.037],
    [1.114, 0.54, 0, 0, 0.04],
  ]);
  layer(brass, [
    [1.255, 0.21, 0, 0, 0.04],
    [1.249, 0.274, 0, 0, 0.04],
  ]);
  layer(brass, [
    [1.15, 0.5, 0, 0, 0.04],
    [1.116, 0.56, 0, 0, 0.04],
  ]);
  const clasp = new Group();
  clasp.position.set(0.32, 0.48, 1.06);
  clasp.rotation.set(-0.4, 0.18, 0);
  hat.add(clasp);
  const bezel = new Mesh(new OctahedronGeometry(0.22), brass);
  bezel.scale.set(0.91, 1.22, 0.44);
  clasp.add(bezel);
  const jewel = new Mesh(new OctahedronGeometry(0.15), gem);
  jewel.scale.set(0.87, 1.16, 0.58);
  jewel.position.z = 0.062;
  clasp.add(jewel);
  return jewel;
}
