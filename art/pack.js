import { Document, NodeIO } from "@gltf-transform/core";
import fs from "node:fs";
const d = new Document(),
  b = d.createBuffer(),
  s = d.createScene();
for (const [name, [p, f]] of Object.entries(
  JSON.parse(fs.readFileSync("parts.json")),
)) {
  const attr = (a, t) => d.createAccessor().setType(t).setArray(a).setBuffer(b);
  const m = d.createMesh(name).addPrimitive(
    d
      .createPrimitive()
      .setAttribute("POSITION", attr(new Float32Array(p.flat()), "VEC3"))
      .setIndices(attr(new Uint16Array(f.flat()), "SCALAR")),
  );
  s.addChild(d.createNode(name).setMesh(m));
}
await new NodeIO().write("public/karate.glb", d);
