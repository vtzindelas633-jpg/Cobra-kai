import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
export const meshes = {},
  backs = [];
export async function load() {
  const loader = new T.TextureLoader();
  const [model, ...images] = await Promise.all([
    new GLTFLoader().loadAsync("./karate.glb"),
    ...["indoor", "open"].map((x) => loader.loadAsync("./" + x + ".webp")),
  ]);
  for (let m of model.scene.children) {
    let geo = m.geometry;
    geo.computeVertexNormals();
    meshes[m.name] = geo;
  }
  for (let i = 0; i < 7; i++) {
    let t = images[+(i > 3)].clone();
    t.colorSpace = T.SRGBColorSpace;
    if (i < 4) {
      t.repeat.set(0.496, 0.38);
      t.offset.set(0.002 + 0.5 * (i % 2), 0.078 + (i < 2 ? 0.5 : 0));
    } else {
      t.repeat.set(0.996, 0.301);
      t.offset.set(0.002, 0.032 + (6 - i) / 3);
    }
    t.needsUpdate = true;
    backs.push(t);
  }
}
export function section(parent, names, palette) {
  const geos = names.split(" ").map((name) => {
    let g = ((palette.lite && meshes[name + "Lite"]) || meshes[name]).clone(),
      p = g.attributes.position,
      col = new T.Color("#" + (palette[name] || palette.skin)),
      a = [],
      uv = [];
    for (let i = 0; i < p.count; i++) {
      a.push(col.r, col.g, col.b);
      uv.push((p.getX(i) + p.getZ(i)) * 6, p.getY(i) * 6);
    }
    g.setAttribute("color", new T.Float32BufferAttribute(a, 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    return g;
  });
  let m = new T.Mesh(mergeGeometries(geos), palette.mat);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}
export function fabric() {
  const data = new Uint8Array(128 * 128 * 4);
  for (let i = 0; i < data.length; i += 4) {
    let n = 218 + Math.random() * 32 + ((i / 4 + Math.floor(i / 512)) % 2) * 5;
    data.set([n, n, n, 255], i);
  }
  let t = new T.DataTexture(data, 128, 128);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.generateMipmaps = true;
  t.minFilter = T.LinearMipMapLinearFilter;
  t.needsUpdate = true;
  return t;
}
