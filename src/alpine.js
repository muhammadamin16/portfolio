import * as T from "three";
import { ImprovedNoise } from "three/addons/math/ImprovedNoise.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
const { sin, abs, max, pow } = Math,
  noise = new ImprovedNoise();
export const trail = (z) => 4 * sin(z * 0.119) * Math.min(1, z / 18);
const n = (x, z) => noise.noise(x, z, 27.41);
export function landscape(scene, model, low, trees, logo) {
  let seed = 981;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const mat = (color, opts) => new T.MeshStandardMaterial({ color, ...opts });
  const snow = mat(0xeff8ff),
    bark = mat(0x392921),
    fir = mat(0xffffff, { vertexColors: true, side: T.DoubleSide }),
    metal = mat(0x262321, { metalness: 0.45 }),
    light = mat(0xffd297, { emissive: 0xff952e }),
    keys = mat(0x16161b, { emissive: 0xc6ddff });
  const woodCanvas = document.createElement("canvas");
  woodCanvas.width = 512;
  woodCanvas.height = 128;
  const ctx = woodCanvas.getContext("2d");
  for (let y = 0; y < 128; y++)
    for (let x = 0; x < 512; x++) {
      const v =
        110 +
        30 * n(x / 70, y / 8) +
        17 * sin(y * 3 + 5 * n(x / 120, y / 19)) +
        rand() * 18;
      ctx.fillStyle = "rgb(" + v + "," + v * 0.58 + "," + v * 0.32 + ")";
      ctx.fillRect(x, y, 1, 1);
    }
  const grain = new T.CanvasTexture(woodCanvas);
  grain.colorSpace = T.SRGBColorSpace;
  const wood = mat(0xffffff, { map: grain });
  const cube = new T.BoxGeometry(),
    cone = new T.ConeGeometry(1, 1, 8),
    cylinder = new T.CylinderGeometry(1, 1, 1, 24),
    o = new T.Object3D(),
    batches = new Map();
  function add(g, m, x, y, z, w, h, d, a = 0, b = 0, c = 0) {
    let group = batches.get(m);
    if (!group) batches.set(m, (group = new Map()));
    if (!group.has(g)) group.set(g, []);
    o.position.set(x, y, z);
    o.scale.set(w, h, d);
    o.rotation.set(a, b, c);
    o.updateMatrix();
    group.get(g).push(o.matrix.clone());
  }
  const box = (...args) => add(cube, ...args);
  function mesh(g, m, x, y, z) {
    const obj = new T.Mesh(g, m);
    obj.position.set(x, y, z);
    scene.add(obj);
    obj.receiveShadow = obj.castShadow = true;
    return obj;
  }
  // Ridged rock, with snow deposited according to slope
  const ground = (x, z) => {
    if (z < 3 && z > -7 && abs(x) < 5) return -0.04;
    const dist = abs(x - trail(z));
    return (
      -0.045 +
      Math.min(1, max(0, (dist - 1.25) * 1.5)) *
        (0.25 +
          0.2 * n(x * 0.4, z * 0.4) +
          max(0, dist - 4) * (0.22 + 0.24 * n(x * 0.08, z * 0.07)))
    );
  };
  // Paint the trail and soft contact shadows once, including on phones without shadow maps.
  const sheet = document.createElement("canvas");
  sheet.width = 1024;
  sheet.height = 2048;
  const shade = sheet.getContext("2d");
  shade.fillStyle = "white";
  shade.fillRect(0, 0, sheet.width, sheet.height);
  shade.setTransform(
    sheet.width / 86,
    0,
    0,
    sheet.height / 194,
    sheet.width / 2,
    (sheet.height * 44) / 194,
  );
  function footprint(x, z, r) {
    const grad = shade.createRadialGradient(x, z, 0, x, z, r);
    grad.addColorStop(0, "#30446cbf");
    grad.addColorStop(1, "#5b7ea500");
    shade.fillStyle = grad;
    shade.fillRect(x - r, z - r, 2 * r, 2 * r);
  }
  for (const shift of [-0.72, 0.72]) {
    shade.beginPath();
    for (let z = 2.6; z < 115; z += 0.12)
      shade.lineTo(trail(z) + shift + 0.04 * n(z, 2), z);
    shade.strokeStyle = "#8eaacc55";
    shade.lineWidth = 0.21;
    shade.stroke();
  }
  const snowMap = new T.CanvasTexture(sheet);
  snowMap.colorSpace = T.SRGBColorSpace;
  snowMap.anisotropy = 4;
  function terrain(w, d, z0, count, mountain) {
    const g = new T.PlaneGeometry(w, d, count, count);
    g.rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        z = p.getZ(i) + z0;
      let y = ground(x, z);
      if (mountain) {
        let r = 0;
        for (let f = 1; f < 110; f *= 2)
          r += (0.64 - abs(n((x * f) / 59, (z * f) / 59))) / pow(f, 0.91);
        const edge = max(abs(x) - 29, -z - 24);
        y =
          -8 +
          Math.min(1, max(0, edge / 62)) *
            (22 + 39 * r + 9 * sin(x * 0.069 + z * 0.045));
      } else y += 0.013 * n(x * 3, z * 3);
      p.setXYZ(i, x, y, z);
    }
    g.computeVertexNormals();
    const colors = [],
      col = new T.Color();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        z = p.getZ(i),
        s = g.attributes.normal.getY(i);
      const v = mountain
        ? T.MathUtils.smoothstep(s + n(x * 0.5, z * 0.5) * 0.22, 0.48, 0.76)
        : 1;
      col
        .set(0x394050)
        .lerp(new T.Color(0xf2f7ff), v)
        .multiplyScalar(
          mountain
            ? 0.86 + 0.2 * n(x, z)
            : 0.93 +
                0.08 * n(x * 2, z * 2) -
                0.14 * Math.exp(-pow((abs(x - trail(z)) - 0.68) * 7, 2)),
        );
      colors.push(...col.toArray());
    }
    g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    mesh(
      g,
      mat(0xffffff, {
        vertexColors: true,
        flatShading: mountain,
        map: mountain ? null : snowMap,
      }),
      0,
      0,
      0,
    ).castShadow = false;
  }
  terrain(460, 340, 0, low ? 220 : 320, true);
  terrain(86, 194, 53, low ? 130 : 245, false);
  const spruce = trees.getObjectByName("SpruceNear").geometry,
    far = trees.getObjectByName("SpruceFar").geometry;
  for (let i = 0; i < (low ? 610 : 940); i++) {
    const border = i < 72;
    const z = border
        ? 4 + Math.floor(i / 2) * 2.75 + rand() * 1.6
        : rand() * 150 - 31,
      x =
        trail(z) +
        (border
          ? (i % 2 ? 1 : -1) * (3.7 + rand() * 1.65)
          : (rand() < 0.5 ? -1 : 1) * (5.5 + rand() * 31));
    if (z < 6 && z > -10 && abs(x) < 7) continue;
    const y = ground(x, z),
      h = (border ? 3.8 : 2.4) + rand() * (border ? 3.3 : 6.1);
    footprint(x, z, h * 0.53);
    add(cone, bark, x, y + h * 0.32, z, 0.108, h, 0.108);
    const near = abs(x - trail(z)) < (low ? 7 : 10) && z > 0;
    add(near ? spruce : far, fir, x, y - 0.1, z, h, h, h, 0, rand() * 6);
  }
  function cabin(x, z, s) {
    for (let j = 0; j < 16; j++)
      box(wood, x, 0.115 * s + j * 0.23 * s, z, 6 * s, 0.224 * s, 4 * s);
    for (const side of [-1, 1]) {
      box(
        wood,
        x + side * 1.61 * s,
        4.55 * s,
        z,
        4.15 * s,
        0.25 * s,
        5.7 * s,
        0,
        0,
        -side * 0.59,
      );
      box(
        snow,
        x + side * 1.61 * s,
        4.77 * s,
        z,
        4.21 * s,
        0.24 * s,
        5.8 * s,
        0,
        0,
        -side * 0.59,
      );
      box(
        light,
        x + side * 1.84 * s,
        1.93 * s,
        z + 2.01 * s,
        1.34 * s,
        1.52 * s,
        0.04 * s,
      );
      for (const k of [-1, 0, 1]) {
        box(
          bark,
          x + (side * 1.84 + k * 0.68) * s,
          1.93 * s,
          z + 2.05 * s,
          0.075 * s,
          1.6 * s,
          0.08 * s,
        );
        box(
          bark,
          x + side * 1.84 * s,
          (1.93 + k * 0.76) * s,
          z + 2.05 * s,
          1.5 * s,
          0.08 * s,
          0.09 * s,
        );
      }
    }
    for (let j = 0; j < 11; j++)
      box(
        wood,
        x,
        (3.74 + j * 0.17) * s,
        z,
        (5.6 - j * 0.5) * s,
        0.17 * s,
        4 * s,
      );
    box(bark, x, 1.32 * s, z + 2.04 * s, 1.23 * s, 2.64 * s, 0.09 * s);
    box(light, x, 1.87 * s, z + 2.1 * s, 0.76 * s, 0.9 * s, 0.03 * s);
    box(bark, x + 2 * s, 4.7 * s, z, 0.56 * s, 2.1 * s, 0.65 * s);
  }
  cabin(-2.35, -4.2, 1);
  cabin(9, 30, 0.9);
  cabin(-10, 55, 1.2);
  for (let i = 0; i < 27; i++)
    box(wood, -0.9, 0.165, -2.15 + i * 0.19, 7.9, 0.145, 0.187);
  for (let i = 0; i < 9; i++)
    box(wood, 0, 0.737, -0.245 + i * 0.092, 1.44, 0.066, 0.091);
  for (const x of [-0.61, 0.61])
    for (const z of [-0.19, 0.41]) box(wood, x, 0.48, z, 0.072, 0.52, 0.072);
  for (const side of [-1, 1]) {
    box(snow, 0.702 * side, 0.772, 0.11, 0.034, 0.009, 0.806);
    for (let i = 0; i < 7; i++)
      box(bark, side * 2.81, 0.72, -1.8 + i * 0.73, 0.105, 1, 0.105);
    box(wood, side * 2.81, 1.23, 0.39, 0.16, 0.12, 4.6);
    box(snow, side * 2.81, 1.31, 0.39, 0.16, 0.05, 4.6);
  }
  const haloCanvas = document.createElement("canvas");
  haloCanvas.width = haloCanvas.height = 96;
  const hc = haloCanvas.getContext("2d"),
    grad = hc.createRadialGradient(48, 48, 0, 48, 48, 48);
  grad.addColorStop(0, "#ffda96");
  grad.addColorStop(0.27, "#ff98234a");
  grad.addColorStop(1, "#ff751000");
  hc.fillStyle = grad;
  hc.fillRect(0, 0, 96, 96);
  const halo = new T.SpriteMaterial({
    map: new T.CanvasTexture(haloCanvas),
    blending: T.AdditiveBlending,
    depthWrite: false,
  });
  const lamps = [];
  const mist = new T.SpriteMaterial({
    map: halo.map,
    transparent: true,
    depthWrite: false,
    opacity: 0.19,
  });
  const banks = Array.from({ length: 36 }, (_, i) => {
    const sprite = new T.Sprite(mist);
    sprite.position.set(
      (rand() - 0.5) * 145,
      5 + rand() * 16,
      -19 + rand() * 94,
    );
    sprite.scale.set(39 + rand() * 45, 7 + rand() * 13, 1);
    sprite.userData.phase = i;
    scene.add(sprite);
    return sprite;
  });
  const pools = new T.MeshBasicMaterial({
    map: halo.map,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  const plane = new T.PlaneGeometry();

  function lamp(x, y, z, s) {
    box(light, x, y, z, 0.23 * s, 0.38 * s, 0.23 * s);
    add(cone, metal, x, y + 0.31 * s, z, 0.29 * s, 0.24 * s, 0.29 * s);
    box(metal, x, y - 0.21 * s, z, 0.32 * s, 0.054 * s, 0.32 * s);
    for (const side of [-1, 1])
      box(
        metal,
        x + 0.126 * s * side,
        y,
        z + 0.12 * s,
        0.023 * s,
        0.41 * s,
        0.024 * s,
      );
    const sprite = new T.Sprite(halo);
    sprite.position.set(x, y, z + 0.16 * s);
    sprite.scale.setScalar(2 * s);
    scene.add(sprite);
  }
  for (let i = 0; i < 15; i++) {
    const z = 5 + i * 6,
      x = trail(z) + (i % 2 ? 1 : -1) * 1.94;
    add(
      plane,
      pools,
      x * 0.72 + trail(z) * 0.28,
      0.026,
      z,
      3.4,
      3.8,
      1,
      -Math.PI / 2,
    );
    box(wood, x, 1, z, 0.115, 2, 0.115);
    footprint(x, z, 0.91);
    lamp(x, 2.17, z, 1);
    lamps.push([x, z]);
  }
  lamp(-0.48, 0.892, -0.08, 0.49);
  box(bark, 0.435, 0.784, 0.21, 0.23, 0.027, 0.29, 0, -0.22);
  box(snow, 0.435, 0.785, 0.21, 0.228, 0.019, 0.293, 0, -0.22);
  add(cylinder, metal, 0.435, 0.806, 0.21, 0.005, 0.175, 0.005, 1.57, -0.35);
  const cup = mat(0xf3e3c6);
  add(cylinder, cup, 0.315, 0.824, 0.045, 0.046, 0.108, 0.046);
  add(cylinder, bark, 0.315, 0.8782, 0.045, 0.042, 0.001, 0.042);
  mesh(new T.TorusGeometry(0.031, 0.007, 8, 24), cup, 0.36, 0.83, 0.045);
  const vapor = new T.SpriteMaterial({
    map: halo.map,
    color: 0xcbefff,
    transparent: true,
    opacity: 0.13,
    depthWrite: false,
  });
  const steam = Array.from({ length: 14 }, () => {
    const s = new T.Sprite(vapor);
    scene.add(s);
    return s;
  });
  model.position.y = 0.77;
  scene.add(model);
  for (let j = 0; j < 6; j++)
    for (let k = 0; k < 15; k++) {
      box(
        keys,
        (k - 7) * 0.0208,
        0.785,
        0.03 + j * 0.0195,
        0.018,
        0.002,
        0.016,
      );
      box(
        metal,
        (k - 7) * 0.0208,
        0.786,
        0.03 + j * 0.0195,
        0.017,
        0.001,
        0.015,
      );
      box(
        keys,
        (k - 7) * 0.0208,
        0.7866,
        0.03 + j * 0.0195,
        0.003,
        0.0001,
        0.002,
      );
    }
  box(keys, 0, 0.785, 0.139, 0.125, 0.002, 0.012);
  const lid = model.getObjectByName("Hinge");
  const screen = new T.MeshBasicMaterial({ color: 0x07090d });
  const display = new T.Mesh(new T.PlaneGeometry(0.344, 0.21), screen);
  display.position.set(0, 0.112, 0.0037);
  lid.add(display);
  const emblem = new T.Mesh(
    new T.PlaneGeometry(0.068, 0.04),
    new T.MeshBasicMaterial({
      map: logo,
      transparent: true,
    }),
  );
  emblem.position.z = 0.0002;
  display.add(emblem);
  for (const [material, groups] of batches)
    for (const [geometry, matrices] of groups) {
      // Cull whole forest cells as the camera passes them.
      const cells = new Map();
      for (const m of matrices) {
        const key =
          material === fir
            ? Math.floor(m.elements[12] / 20) +
              "," +
              Math.floor(m.elements[14] / 20)
            : "all";
        if (!cells.has(key)) cells.set(key, []);
        cells.get(key).push(m);
      }
      for (const cell of cells.values()) {
        const inst = new T.InstancedMesh(geometry, material, cell.length);
        cell.forEach((m, i) => inst.setMatrixAt(i, m));
        inst.castShadow = inst.receiveShadow = true;
        scene.add(inst);
      }
    }
  return {
    banks,
    mist,
    pools,
    lid,
    light,
    keys,
    halo,
    steam,
    emblem,
    screen,
    lamps,
  };
}
export const laptop = () =>
  new GLTFLoader().loadAsync("/alpine.glb").then((g) => g.scene);
