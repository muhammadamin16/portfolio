import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { writeFileSync } from "node:fs";
globalThis.FileReader = class {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer();
    this.onloadend?.();
  }
};
const root = new T.Group(),
  lid = new T.Group();
lid.name = "Hinge";
root.add(lid);
lid.position.y = 0.018;
const silver = new T.MeshStandardMaterial({
  color: 0xc9ccd4,
  metalness: 0.54,
  roughness: 0.29,
});
const black = new T.MeshStandardMaterial({ color: 0x101218 });
function part(parent, mat, w, h, d, y, z, r = 0.003) {
  const g = mergeVertices(new RoundedBoxGeometry(w, h, d, 2, r));
  const mesh = new T.Mesh(g, mat);
  mesh.position.set(0, y, z);
  parent.add(mesh);
}
part(root, silver, 0.36, 0.014, 0.232, 0.007, 0.116, 0.006);
part(root, black, 0.32, 0.001, 0.125, 0.014, 0.079);
part(
  root,
  new T.MeshStandardMaterial({ color: 0xa2a6ae }),
  0.14,
  0.0006,
  0.069,
  0.014,
  0.185,
);
part(lid, silver, 0.36, 0.224, 0.006, 0.112, 0);
part(lid, black, 0.356, 0.22, 0.001, 0.112, 0.003);
const data = await new GLTFExporter().parseAsync(root, { binary: true });
writeFileSync("public/alpine.glb", Buffer.from(data));
