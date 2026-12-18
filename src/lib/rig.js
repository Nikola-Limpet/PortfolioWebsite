import { BufferGeometry, Float32BufferAttribute, Mesh } from "three";

// Bake rigid pieces into their nearest moving joint once. A single draw can
// carry different cloth, brass and leather finishes via vertex attributes.
export function batchRig(joints, material) {
  for (const joint of joints) {
    const positions = [],
      normals = [],
      finishes = [],
      indices = [];
    function collect(parent) {
      for (const node of [...parent.children]) {
        if (joints.includes(node)) continue;
        if (!node.isMesh) {
          collect(node);
          continue;
        }
        const { material: surface, geometry } = node;
        // Keep special shaders, two-sided cloth and wand anchors independent.
        if (surface.side || Object.keys(surface.defines).length) continue;
        node.updateWorldMatrix(true, false);
        const transform = joint.matrixWorld
          .clone()
          .invert()
          .multiply(node.matrixWorld);
        const local = geometry.clone().applyMatrix4(transform);
        const { position, normal } = local.attributes;
        const offset = positions.length / 3;
        const { paint, gloss } = surface.uniforms;
        const { x, y, z } = paint.value;
        for (let i = 0; i < position.count; i++) {
          positions.push(position.getX(i), position.getY(i), position.getZ(i));
          normals.push(normal.getX(i), normal.getY(i), normal.getZ(i));
          finishes.push(x, y, z, gloss.value);
        }
        for (let i = 0; i < (local.index?.count ?? position.count); i++)
          indices.push(offset + (local.index ? local.index.getX(i) : i));
        parent.remove(node);
      }
    }
    collect(joint);
    if (!positions.length) continue;
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
    geometry.setAttribute("normal", new Float32BufferAttribute(normals, 3));
    geometry.setAttribute("finish", new Float32BufferAttribute(finishes, 4));
    geometry.setIndex(indices);
    joint.add(new Mesh(geometry, material));
  }
}
