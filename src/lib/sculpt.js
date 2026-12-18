import {
  BufferGeometry,
  Float32BufferAttribute,
  Group,
  Mesh,
  SphereGeometry,
  Vector3,
} from "three";

export function group(parent, x = 0, y = 0, z = 0) {
  const node = new Group();
  parent.add(node);
  node.position.set(x, y, z);
  return node;
}

// Each station is [x, y, z, radius, optional second radius]. Transport
// the cross section along the centre line so bends keep their thickness.
export function sculpt(distant) {
  const sphere = new SphereGeometry(1, distant ? 8 : 16, distant ? 5 : 10);
  function oval(parent, material, x, y, z, rx, ry, rz) {
    const mesh = new Mesh(sphere, material);
    mesh.position.set(x, y, z);
    mesh.scale.set(rx, ry, rz);
    parent.add(mesh);
    return mesh;
  }
  function sweep(
    parent,
    material,
    path,
    sides = 16,
    pleat = 0,
    vertical = false,
  ) {
    // Cut the corners on broad surfaces to round the elbows and boots.
    if (!distant && path.length > 3 && sides >= 8) {
      const rows = [path[0]];
      for (let j = 1; j < path.length; j++) {
        for (const weight of [0.25, 0.75]) {
          rows.push(
            path[j].map(
              (value, k) => value * weight + path[j - 1][k] * (1 - weight),
            ),
          );
        }
      }
      rows.push(path.at(-1));
      path = rows;
    }
    const count = distant ? Math.max(4, Math.round(sides * 0.55)) : sides;
    const points = path.map((row) => new Vector3(...row));
    const positions = [],
      indices = [];
    let axis = new Vector3(1, 0, 0);
    const tangent = new Vector3(),
      normal = new Vector3(),
      p = new Vector3();
    for (let i = 0; i < path.length; i++) {
      const [, , , r, depth = r] = path[i];
      tangent
        .subVectors(
          points[Math.min(i + 1, path.length - 1)],
          points[Math.max(0, i - 1)],
        )
        .normalize();
      if (vertical) tangent.set(0, -1, 0);
      if (Math.abs(tangent.dot(axis)) > 0.99) axis.set(0, 0, 1);
      normal.crossVectors(tangent, axis).normalize();
      axis.crossVectors(normal, tangent).normalize();
      for (let j = 0; j < count; j++) {
        const a = (j * 2 * Math.PI) / count;
        const fold =
          1 +
          pleat *
            (Math.cos(7 * a + i * 0.46) + 0.48 * Math.sin(a * 4 - i * 0.9));
        p.copy(points[i])
          .addScaledVector(axis, Math.cos(a) * fold * r)
          .addScaledVector(normal, Math.sin(a) * fold * depth);
        positions.push(p.x, p.y, p.z);
        if (!i) continue;
        const k = i * count + j,
          next = i * count + ((j + 1) % count);
        indices.push(k - count, next - count, k, next - count, next, k);
      }
    }
    // Close open ends at the cuffs and roots of the hair.
    if (sides >= 8) {
      const top = positions.length / 3 - count;
      for (let j = 1; j < count - 1; j++) {
        indices.push(0, j + 1, j, top, top + j, top + j + 1);
      }
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    const mesh = new Mesh(geometry, material);
    parent.add(mesh);
    return mesh;
  }
  return { oval, sweep, distant };
}
