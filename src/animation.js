import * as T from "three";
import { section, fabric } from "./resources.js";
import { extension, target, smooth, clamp } from "./physics.js";
const vec = (...args) => new T.Vector3(...args),
  up = vec(0, 1, 0),
  cloth = fabric();
function bone(mesh, a, b, len) {
  let dir = b.clone().sub(a);
  mesh.position.copy(a);
  mesh.scale.y = dir.length() / len;
  mesh.quaternion.setFromUnitVectors(up, dir.normalize());
}
function limb(first, last, a, b, pole, l, h) {
  let v = b.clone().sub(a),
    d = Math.max(0.01, v.length());
  v.normalize();
  let bend = pole.addScaledVector(v, -pole.dot(v)).normalize();
  let proj = clamp((l * l - h * h + d * d) / (2 * d), 0.04, l);
  let mid = a
    .clone()
    .addScaledVector(v, proj)
    .addScaledVector(bend, Math.sqrt(Math.max(0, l * l - proj * proj)));
  bone(first, a, mid, l);
  bone(last, mid, b, h);
}
export function fighter(c, alt = false, lite = false) {
  const root = new T.Group(),
    body = new T.Group();
  root.add(body);
  const dark = "181823",
    gi = alt ? "ded8d1" : c.gi;
  let p = {
    lite,
    skin: c.skin,
    headband: c.accent,
    gi,
    thigh: gi,
    shin: gi,
    sleeve: gi,
    belt: dark,
    tail: dark,
    knot: dark,
    lapel: dark,
    stripe: "e3b963",
    eye: "281618",
    brow: c.tint,
    white: "e0cdb8",
    lip: "68352f",
    wrap: c.accent,
    glove: c.accent,
    band: "e6b452",
    ["hair" + c.hair]: c.tint,
    mat: new T.MeshStandardMaterial({
      vertexColors: true,
      map: cloth,
      roughness: 0.68,
      side: T.DoubleSide,
    }),
  };
  const part = (names) => section(body, names, p);
  let torso = part("gi belt knot chest lapel stripe tail neck"),
    head = part(
      "face white eye brow lip ear hair" +
        c.hair +
        ([0, 2, 4, 7].includes(c.id) ? " headband" : ""),
    );
  let wide = c.id === 5 ? 1.14 : c.id >= 6 ? 0.84 : 1;
  torso.scale.x = wide;
  head.scale.x = c.id >= 6 ? 0.91 : 1.03;
  let limbs = [-1, 1].map((s) => ({
    s,
    upper: part("arm" + ([1, 3, 5, 6].includes(c.id) ? " sleeve" : "")),
    lower: part("forearm wrap glove band"),
    thigh: part("thigh"),
    shin: part("shin ankle"),
    foot: part("foot"),
  }));
  body.scale.setScalar(c.size);
  return {
    root,
    pose(f, o, time, preview = false, dead = false) {
      root.position.set(f.x, 0, f.z);
      root.scale.z = f.dir;
      root.rotation.y = f.dir === 1 ? 0 : Math.PI;
      let m = f.move,
        e = extension(f),
        walk = f.state === "walk",
        hurt = f.state === "hurt" ? Math.sin(Math.PI * clamp(f.t / f.stun)) : 0;
      let crouch = f.state === "dodge" ? Math.abs(f.z) : f.dip || 0,
        block = f.guard || 0;
      let pulse = Math.sin(time * (4 + c.id * 0.21) + c.id),
        stride = walk ? Math.sin(f.step) : 0;
      let sign = m && ["h", "l", "r", "s"].includes(m.key) ? -1 : 1;
      let prep = m
        ? smooth(f.t / (m.wind * 0.65)) *
          (1 - e) *
          (1 - smooth((f.t - m.wind) / m.recover))
        : 0;
      let spin = m?.key === "s" ? Math.PI * 2 * smooth(f.t / m.wind) : 0;
      let tilt =
        0.09 +
        0.03 * pulse +
        e * (m?.kick ? -0.37 : 0.22) +
        hurt * (f.region === "head" ? -0.39 : 0.42) +
        0.32 * crouch;
      let base =
        0.863 +
        0.012 * pulse -
        0.026 * Math.abs(stride) -
        0.24 * crouch -
        0.13 * hurt -
        0.04 * prep +
        0.05 * e;
      let pivot = vec(e * (m?.kick ? 0.185 : 0.135) - hurt * 0.11, base, 0);
      body.rotation.y = spin;
      if (m?.key === "v") pivot.y -= 0.14 * e;
      let yaw = 1.03 + 0.05 * (c.id % 4) + (sign === -1 ? 0.96 : -0.18) * e;
      torso.position.copy(pivot);
      torso.rotation.set(0, yaw, -tilt, "ZYX");
      head.position.copy(
        vec(0, 0.514, 0).applyQuaternion(torso.quaternion).add(pivot),
      );
      head.rotation.set(0.09 + 0.12 * block + 0.22 * hurt, 1.42, 0, "YXZ");
      const fall = dead ? smooth((f.fall || 0) / 0.62) : 0;
      body.rotation.z = fall * 1.5;
      body.position.y = fall * 0.19;
      body.position.x = fall * 0.69;
      if (preview) root.rotation.y = -0.29 + Math.sin(time * 0.64) * 0.18;
      if (f.referee) {
        root.rotation.y = -Math.PI / 2;
        torso.rotation.set(0, Math.PI / 2, 0);
        head.rotation.set(0, Math.PI / 2 + 0.27 * pulse, 0);
        head.position.set(0, base + 0.514, 0);
      }
      for (let { s, upper, lower, thigh, shin, foot } of limbs) {
        let attacking = sign === s && m,
          front = s === 1;
        let shoulder = vec(-s * 0.18 * wide, 0.42, 0)
          .applyQuaternion(torso.quaternion)
          .add(pivot);
        let fist = vec(
          (front ? 0.446 : 0.28) + 0.025 * pulse + 0.016 * (c.id % 3),
          base + (front ? 0.516 : 0.579) - 0.03 * (c.id % 4),
          s * 0.148,
        );
        if (block) fist.lerp(vec(0.255, base + 0.65, s * 0.102), block);
        if (m?.kick) fist.x -= e * 0.17;

        if (hurt) fist.y -= hurt * 0.26;
        let hip = pivot
            .clone()
            .add(
              vec(
                0.045 * s + (m?.kick && attacking ? 0.09 * e : 0),
                0,
                0.097 * s,
              ),
            ),
          ankle = vec(
            s * (0.31 + 0.105 * stride),
            0.078 + (walk ? Math.max(0, s * Math.cos(f.step)) * 0.082 : 0),
            s * 0.17,
          );
        if (m?.kick && !attacking) {
          ankle.x += e * (0.03 - ankle.x);
          ankle.z *= 1 - 0.5 * e;
        }
        if (f.referee) {
          ankle.set(0, 0.078, 0.17 * s);
          fist.set(0.14, base - 0.17, 0.28 * s);
          if (f.signal === s) fist.set(0.1, base + 0.67, 0.74 * s);
        }
        if (attacking) {
          let aim = target(f, o),
            end = vec(aim.x / c.size, aim.y / c.size, 0);
          if (m.kick) {
            ankle.lerp(vec(0.24, m.key === "v" ? 0.22 : 0.69, 0.16 * s), prep);
            ankle.lerp(end.add(vec(-0.09, -0.015, 0)), e);
            if (["s", "r", "v"].includes(m.key))
              ankle.z += s * 0.35 * Math.sin(e * Math.PI);
          } else {
            fist.x -= prep * 0.12;
            fist.lerp(end, e);
          }
        }
        limb(
          upper,
          lower,
          shoulder,
          fist,
          vec(-0.29, -1, s * 0.36),
          0.3,
          0.346,
        );
        limb(thigh, shin, hip, ankle, vec(1, 0.14, s * 0.45), 0.425, 0.435);
        foot.position.copy(ankle);
        foot.rotation.set(
          0,
          1.56 - s * 0.24,
          attacking && m.kick ? -0.38 * e : m?.kick ? -0.45 * e : 0,
          "YXZ",
        );
      }
    },
  };
}
