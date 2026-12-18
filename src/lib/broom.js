// The staff runs along local +Z. Its upward curve passes through the
// rider's closed hand, then straightens into a brass-capped handle.
export function broom(parent, { sweep, oval, distant }, finish, brass) {
  const wood = finish([0.48, 0.236, 0.106], 0.26);
  const dark = finish([0.24, 0.119, 0.055], 0.11);
  const straw = [
    dark,
    wood,
    finish([0.69, 0.38, 0.142], 0.12),
    finish([0.51, 0.295, 0.18], 0.05),
  ];
  sweep(
    parent,
    wood,
    [
      [0, -0.73, -2.28, 0.11],
      [0, -0.7, -1.46, 0.104],
      [0, -0.64, -0.8, 0.087],
      [0, -0.65, 0.29, 0.081],
      [0, -0.607, 0.89, 0.074],
      [0, -0.45, 1.58, 0.066],
      [0, -0.36, 2.16, 0.062],
      [0, -0.36, 2.54, 0.067],
      [0, -0.302, 3.16, 0.08],
      [0, -0.27, 3.36, 0.048],
      [0, -0.27, 3.41, 0.001],
    ],
    14,
  );
  for (const z of [2.6, 2.66, 3.08, 3.18, 3.24]) {
    const y = -0.355 + (z - 2.6) * 0.106;
    sweep(
      parent,
      brass,
      [
        [0, y, z - 0.02, 0.066],
        [0, y, z, 0.091],
        [0, y, z + 0.036, 0.09],
        [0, y, z + 0.044, 0.063],
      ],
      12,
    );
  }
  oval(parent, brass, 0, -0.27, 3.34, 0.094, 0.094, 0.135);
  // Vary the length, twist and color of the willow switches deterministically.
  const n = distant ? 28 : 100;
  sweep(
    parent,
    dark,
    [
      [0, -0.68, -1.34, 0.041],
      [0, -0.71, -1.64, 0.16],
      [0, -0.77, -2.2, 0.24],
      [0, -0.79, -2.72, 0.321],
      [0, -0.88, -3.07, 0.27],
      [0, -0.92, -3.54, 0.005],
    ],
    18,
    0.09,
  );
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996;
    const radius = 0.31 + 0.098 * Math.sin(i * 7.4);
    const length = 3.46 + 0.338 * Math.cos(i * 3.8);
    const branch = (z, r, y, w, twist) => [
      r * Math.sin(a + twist),
      y + r * Math.cos(a + twist),
      -z,
      w,
    ];
    sweep(
      parent,
      straw[i % 4],
      [
        branch(1.4, 0.082, -0.7, 0.014, 0),
        branch(1.72, 0.147, -0.71, 0.036, 0.13),
        branch(2.12, 0.175, -0.76, 0.043, 0.23),
        branch(2.54, radius * 0.89, -0.8, 0.05, 0.37),
        branch(2.96, radius, -0.88, 0.041, 0.6),
        branch(length, radius * 1.13, -0.975, 0.001, 0.7),
      ],
      5,
    );
  }
  for (const z of [1.55, 1.64, 1.71, 2, 2.08, 2.14]) {
    const y = -0.71 - (z - 1.55) * 0.08,
      r = 0.182 + (z - 1.55) * 0.099;
    sweep(
      parent,
      brass,
      [
        [0, y, -z + 0.04, r - 0.03],
        [0, y, -z + 0.025, r],
        [0, y, -z - 0.025, r],
        [0, y, -z - 0.043, r - 0.03],
      ],
      18,
    );
  }
}
