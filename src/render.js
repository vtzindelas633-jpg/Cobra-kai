import { Reflector } from "three/addons/objects/Reflector.js";
import * as T from "three";
import { backs, load } from "./resources.js";
import { fighter } from "./animation.js";
import { clamp } from "./physics.js";
export async function engine(canvas) {
  const gl = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  gl.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(35, 1, 0.05, 50);
  await load();
  const room = new T.Group();
  scene.add(room);
  function panel(w, h, mat, x, y, z) {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), mat);
    room.add(m);
    m.position.set(x, y, z);
    return m;
  }
  const wall = panel(13, 4.8, new T.MeshBasicMaterial(), 0, 2.38, -4);
  let c = document.createElement("canvas");
  c.width = c.height = 1024;
  let ctx = c.getContext("2d");
  ctx.fillStyle = "#ddd";
  ctx.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 180000; i++) {
    ctx.fillStyle = "rgba(25,10,5,.09)";
    ctx.fillRect(Math.random() * 1024, Math.random() * 1024, 4, 2);
  }
  ctx.strokeStyle = "#988e82";
  ctx.lineWidth = 1;
  for (let i = 0; i < 1025; i += 128) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 1024);
    ctx.moveTo(0, i);
    ctx.lineTo(1024, i);
    ctx.stroke();
  }
  ctx.strokeStyle = "#aa2721";
  ctx.lineWidth = 19;
  ctx.strokeRect(71, 231, 882, 562);
  ctx.beginPath();
  ctx.arc(512, 512, 144, 0, 7);
  ctx.stroke();
  ctx.fillStyle = "#a8261e";
  ctx.font = "bold 126px serif";
  ctx.textAlign = "center";
  ctx.fillText("道", 512, 554);
  let map = new T.CanvasTexture(c);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(2, 1);
  map.offset.x = 0.5;
  map.anisotropy = 4;
  let floor = panel(
    16,
    8,
    new T.MeshStandardMaterial({
      map,
      roughness: 0.55,
      bumpMap: map,
      bumpScale: 0.008,
    }),
    0,
    0,
    0,
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  const reflection = new Reflector(new T.PlaneGeometry(16, 8), {
    textureWidth: 512,
    textureHeight: 256,
    multisample: 0,
    clipBias: 0.002,
  });
  reflection.rotation.x = -Math.PI / 2;
  reflection.position.y = 0.002;
  reflection.material.transparent = true;
  reflection.material.depthWrite = false;
  reflection.material.fragmentShader =
    reflection.material.fragmentShader.replace(
      "#include <colorspace_fragment>",
      "#include <colorspace_fragment>\n gl_FragColor.a = .12;",
    );
  room.add(reflection);
  let key = new T.DirectionalLight(0xffebd6, 2.15),
    rim = new T.DirectionalLight(0xffae62, 3.7);
  key.position.set(-2, 5, 3);
  rim.position.set(1, 2, -3);
  key.castShadow = true;
  Object.assign(key.shadow.camera, {
    left: -4,
    right: 4,
    top: 3,
    bottom: -3,
    near: 0.1,
    far: 14,
  });
  key.shadow.normalBias = 0.018;
  scene.add(key, rim, new T.HemisphereLight(0xfff6ef, 0x917674, 1.37));
  let posts = new T.InstancedMesh(
    new T.BoxGeometry(0.14, 4, 0.16),
    new T.MeshStandardMaterial({ color: 0x381910 }),
    6,
  );
  for (let i = 0; i < 6; i++)
    posts.setMatrixAt(
      i,
      new T.Matrix4().makeTranslation((i - 2.5) * 5.3, 2, -3.7),
    );
  room.add(posts);
  let shade = new T.TextureLoader().load(
    new URL("./shadow.svg", import.meta.url).href,
  );
  let shadows = [0, 1].map(() => {
    let m = panel(
      1.37,
      0.65,
      new T.MeshBasicMaterial({
        map: shade,
        transparent: true,
        depthWrite: false,
      }),
      0,
      0.005,
      0,
    );
    m.rotation.x = -Math.PI / 2;
    return m;
  });
  let dots = new T.BufferGeometry(),
    coords = new Float32Array(90),
    vel = [];
  dots.setAttribute("position", new T.BufferAttribute(coords, 3));
  const dust = new T.Points(
    dots,
    new T.PointsMaterial({ color: 0xffeecc, size: 0.017, transparent: true }),
  );
  dust.frustumCulled = false;
  scene.add(dust);
  let ref,
    models = [],
    quality = 1,
    ratio = 1,
    shake = 0,
    life = 0,
    elapsed = 0,
    frames = 0;
  function size() {
    let w = canvas.clientWidth,
      h = canvas.clientHeight;
    gl.setPixelRatio(ratio);
    gl.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  addEventListener("resize", size);
  function setQuality(q) {
    quality = q;
    reflection.visible = q === 3;
    ratio = Math.min(devicePixelRatio, [0.75, 1, 1.4, 2][q]);
    size();
    gl.shadowMap.enabled = q > 0;
    key.shadow.mapSize.setScalar([256, 512, 1024, 2048][q]);
    key.shadow.map?.dispose();
    key.shadow.map = null;
  }
  setQuality(1);
  function setup(g, index) {
    for (let { root } of [...models, ...(ref ? [ref] : [])]) {
      scene.remove(root);
      root.traverse((m) => {
        m.geometry?.dispose();
        m.material?.dispose();
      });
    }
    models = g.fighters.map(({ c }, i) =>
      fighter(c, i && c === g.fighters[0].c, quality === 0),
    );
    for (let m of models) scene.add(m.root);
    ref = null;
    if (g.opts.points) {
      const c = {
        ...g.fighters[0].c,
        id: 3,
        gi: "252935",
        accent: "eeeadd",
        tint: "282423",
        hair: 1,
        size: 1,
      };
      ref = fighter(c, false, true);
      scene.add(ref.root);
      ref.info = {
        referee: true,
        c,
        dir: 1,
        x: 0,
        z: -2.45,
        state: "idle",
        t: 0,
        step: 0,
      };
    }
    wall.material.map = backs[index];
    wall.material.needsUpdate = true;
    floor.material.color.set(
      [0xb89573, 0x434347, 0xc59263, 0xd0c3b0, 0x466592, 0xb49480, 0xb8835c][
        index
      ],
    );
    posts.visible = index === 0;
    rim.color.set(
      [0xffaf54, 0xff3939, 0xbee5ff, 0xff9955, 0x7dbeff, 0xffdfac, 0xff9255][
        index
      ],
    );
    camera.position.set(0, 1.16, 3.72);
    life = shake = 0;
  }
  function impact({ o, amount, region }) {
    if (!amount) return;
    shake = amount > 14 ? 0.037 : 0.011;
    life = 0.3;
    dots.setDrawRange(0, 8 + quality * 7);
    for (let i = 0; i < 90; i += 3) {
      coords.set(
        [
          o.x + 0.18 * o.dir,
          region === "head" ? 1.5 : region === "leg" ? 0.28 : 1.14,
          o.z,
        ],
        i,
      );
      vel[i] = Math.random() * 2 - 1;
      vel[i + 1] = Math.random() * 1.7;
      vel[i + 2] = Math.random() - 0.5;
    }
  }
  function draw(g, time, delta, preview = false) {
    if (delta > 0) {
      frames++;
      elapsed += delta;
    }
    if (elapsed > 2) {
      let fps = frames / elapsed;
      let r = clamp(
        ratio * (fps < 28 ? 0.88 : fps > 55 ? 1.06 : 1),
        0.55,
        Math.min(devicePixelRatio, [0.75, 1, 1.4, 2][quality]),
      );
      if (Math.abs(r - ratio) > 0.015) {
        ratio = r;
        size();
      }
      frames = elapsed = 0;
    }
    room.visible = !preview;
    let [a, b] = g.fighters;
    models.forEach(({ root, pose }, i) => {
      let f = g.fighters[i];
      root.visible = !preview || !i;
      pose(f, i ? a : b, time, preview, g.winner === 1 - i && !g.opts.points);
      shadows[i].position.set(f.x, 0.007, f.z);
    });
    if (ref) {
      ref.info.signal = g.break > 0 ? g.signal : 0;
      ref.info.x = (a.x + b.x) * 0.36;
      ref.pose(ref.info, a, time);
    }
    let mid = (a.x + b.x) / 2,
      dist = Math.max(3.84, ((b.x - a.x + 1.55) * 1.64) / camera.aspect);
    shake *= Math.exp(-delta * 16);
    if (preview) {
      camera.position.set(a.x, 1.06, 3.78);
      camera.lookAt(a.x, 0.91, 0);
    } else {
      camera.position.lerp(
        new T.Vector3(mid, 1.23, dist - (g.winner !== null ? 0.36 : 0)),
        1 - Math.exp(-delta * 6),
      );
      camera.lookAt(camera.position.x + shake * (Math.random() - 0.5), 0.91, 0);
      wall.position.x = camera.position.x * 0.82;
      wall.scale.y = Math.max(1, (camera.position.z + 4) * 0.095);
      wall.position.y = 2.39 * wall.scale.y;
      floor.scale.y = Math.max(1, camera.position.z / 4);
      wall.scale.x = Math.max(
        1,
        (camera.position.z + 4) * camera.aspect * 0.049,
      );
    }
    life -= delta;
    dust.visible = life > 0 && !preview;
    if (dust.visible) {
      for (let i = 0; i < 90; i++) {
        if (i % 3 === 1) vel[i] -= delta * 6;
        coords[i] += delta * vel[i];
      }
      dots.attributes.position.needsUpdate = true;
      dust.material.opacity = life * 2.3;
    }
    gl.render(scene, camera);
  }
  return { draw, setup, setQuality, impact, size };
}
