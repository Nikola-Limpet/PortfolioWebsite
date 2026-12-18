import { Mesh, SphereGeometry } from "three";
import { wizardHat } from "./wizardHat";

// Sculpt the bridge, eye sockets, cheeks and chin into the front of the
// cranium. The portrait maps only to that surface, under the silver locks.
export function scholar(head, tools, finish) {
  const { oval, sweep, distant } = tools;
  const skull = new SphereGeometry(1, distant ? 24 : 64, distant ? 18 : 48);
  const { position, uv } = skull.attributes;
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i),
      y = position.getY(i),
      z = position.getZ(i);
    const spot = (a, b, w, h) =>
      Math.exp(-(((Math.abs(x) - a) / w) ** 2 + ((y - b) / h) ** 2));
    const relief =
      0.056 * spot(0, -0.17, 0.19, 0.18) +
      0.061 * spot(0, 0.03, 0.13, 0.43) +
      0.033 * spot(0.4, 0.32, 0.4, 0.13) -
      0.034 * spot(0.42, 0.14, 0.23, 0.13) +
      0.035 * spot(0.54, -0.07, 0.25, 0.2) +
      0.07 * spot(0, -0.5, 0.56, 0.35);
    position.setXYZ(i, 0.37 * x, 0.48 * y, 0.41 * z + relief * Math.max(0, z));
    uv.setXY(i, 0.5 + 0.42 * x, 0.575 + 0.49 * y);
  }
  skull.computeVertexNormals();
  head.add(new Mesh(skull, finish([1, 1, 1], 0, "FACE")));
  const silver = finish([0.84, 0.8, 0.73], 0.23);
  const ash = finish([0.52, 0.52, 0.53], 0.17);
  oval(head, ash, 0, -0.04, -0.16, 0.425, 0.54, 0.36);
  // Wind-swept tresses along the temples and down the back of the neck.
  const locks = distant ? 12 : 32;
  for (let i = 0; i <= locks; i++) {
    const a = 1.04 + (4.2 * i) / locks;
    const x = Math.sin(a),
      z = Math.cos(a);
    const curl = 0.08 * Math.sin(i * 4.3);
    sweep(
      head,
      i % 3 ? silver : ash,
      [
        [x * 0.3, 0.32, z * 0.34, 0.08],
        [x * 0.411, 0.13, z * 0.343, 0.091],
        [x * 0.416 + curl * 0.35, -0.09, z * 0.45 - 0.084, 0.086],
        [x * 0.478 + curl * 0.59, -0.248 + curl, z * 0.49 - 0.195, 0.078],
        [x * 0.51, -0.36 + curl, z * 0.5 - 0.386, 0.065],
        [x * 0.47 - curl, -0.42 + curl, z * 0.5 - 0.59, 0.041],
        [x * 0.53, -0.431 + curl * 2, z * 0.51 - 0.715 + curl * 2, 0.002],
      ],
      8,
      0.1,
    );
  }
  // Layer tapered locks below the mouth with staggered tips.
  oval(head, ash, 0, -0.441, 0.152, 0.282, 0.237, 0.204);
  const tufts = distant ? 10 : 27;
  for (let i = 0; i <= tufts; i++) {
    const u = (2 * i) / tufts - 1,
      edge = Math.abs(u),
      d = 0.07 * Math.sin(i * 2.7);
    const length = 0.87 - 0.29 * edge + d;
    sweep(
      head,
      i % 4 ? silver : ash,
      [
        [0.25 * u, -0.268 + 0.182 * edge, 0.26 - 0.154 * edge, 0.006],
        [0.273 * u, -0.32 + 0.11 * edge, 0.326 - 0.096 * edge, 0.042],
        [
          0.267 * u,
          -0.407 + 0.09 * edge,
          0.35 - 0.081 * edge + d * 0.255,
          0.058,
        ],
        [
          0.243 * u + 0.04,
          -0.535 + 0.076 * edge,
          0.344 - 0.083 * edge + d * 0.46,
          0.067,
        ],
        [0.198 * u + 0.096, -length * 0.79 - 0.05, 0.28 + d, 0.039],
        [0.21 * u + 0.21, -length - 0.086, 0.156 + d, 0.002],
      ],
      8,
      0.08,
    );
  }
  for (const s of [-1, 1]) {
    sweep(
      head,
      silver,
      [
        [s * 0.012, -0.144, 0.428, 0.011],
        [s * 0.088, -0.152, 0.431, 0.034],
        [s * 0.165, -0.208, 0.39, 0.039],
        [s * 0.258, -0.258, 0.321, 0.021],
        [s * 0.304, -0.223, 0.264, 0.002],
      ],
      10,
    );
  }
  return wizardHat(head, finish, distant);
}
