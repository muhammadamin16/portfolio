import { lens } from "./lens";
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { landscape, laptop, trail } from "./alpine";
const { smoothstep, lerp } = T.MathUtils;
const palettes = {
  Day: [0x287cc4, 0xfff4dd, 0xbcd8e7, 0xfff1d7, 0xdaf0ff, 2.7, 1.9, 0],
  Sunset: [0x593c88, 0xffb57d, 0xe2a797, 0xffad66, 0xbcafff, 2.3, 1.2, 0.47],
  Night: [0x020922, 0x345793, 0x20385e, 0x8abaff, 0x517dd4, 0.52, 0.66, 1],
};
function atmosphere(scene) {
  const uniforms = {
    zen: { value: new T.Color() },
    rim: { value: new T.Color() },
    night: { value: 0 },
    time: { value: 0 },
  };
  const sky = new T.Mesh(
    new T.SphereGeometry(390, 36, 20),
    new T.ShaderMaterial({
      uniforms,
      side: T.BackSide,
      depthWrite: false,
      depthTest: false,
      vertexShader: `varying vec3 ray;void main(){ray=position-cameraPosition;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `
 varying vec3 ray;uniform vec3 zen,rim;uniform float time,night;
 float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 void main(){
 vec3 d=normalize(ray);float h=max(d.y,0.);
 vec3 c=mix(rim,zen,smoothstep(0.,.46,h));
 vec2 p=d.xz/(.15+h)*2.+time*.009;
 float f=noise(p)*.56+noise(2.1*p)*.26+noise(5.*p)*.12+noise(p*12.)*.06;
 c=mix(c,rim*1.26,smoothstep(.49,.79,f)*.65);
 float a=distance(d,normalize(vec3(.36,.285,-1.)));
 c+=mix(vec3(1.,.78,.4),vec3(.5,.77,1.),night)*(smoothstep(.0,.003,max(.026-a,0.))*3.+.18*exp(-8.*a)+.68*exp(-34.*a));
 c+=night*night*vec3(.11,.92,.68)*exp(-abs(h-.31-.06*sin(d.x*11.+time*.17))*12.)*(.14+.24*noise(vec2(d.x*120.,time*.1)));
 c+=vec3(step(.9986,hash(floor(d.xy*510.))))*night*night*smoothstep(.06,.3,h);
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`,
    }),
  );
  sky.renderOrder = -1;
  scene.add(sky);
  return uniforms;
}
const curve = (points) =>
  new T.CatmullRomCurve3(points.map((a) => new T.Vector3(...a)));
const path = curve([
  [0, 24, 108],
  [2, 19, 95],
  [-3, 12, 78],
  [trail(60), 6, 60],
  [trail(44), 3, 44],
  [trail(29), 2.4, 29],
  [trail(16), 1.95, 16],
  [trail(8), 1.68, 8],
  [0.45, 1.64, 4],
  [0.28, 1.44, 1.8],
  [0.13, 1.22, 0.99],
  [0.045, 1.12, 0.76],
  [0, 1.04, 0.63],
  [0, 0.95, 0.55],
  [0, 0.9, 0.48],
]);
const aim = curve([
  [0, 22, -28],
  [0, 17, -24],
  [1, 12, -16],
  [0, 5, 10],
  [trail(29), 2, 29],
  [trail(16), 1.55, 16],
  [trail(8), 1.8, 8],
  [-1, 2, -2],
  [-0.55, 1.29, -1],
  [0, 0.86, 0.08],
  [0, 0.819, 0.09],
  [0, 0.835, 0.07],
  [0, 0.86, 0.04],
  [0, 0.89, 0],
  [0, 0.9, 0],
]);
export async function world(canvas, state) {
  const context = canvas.getContext("webgl2", {
    antialias: true,
    powerPreference: "high-performance",
  });
  if (!context) throw new Error("WebGL2 unavailable");
  const [model, forest, logo] = await Promise.all([
    laptop(),
    new GLTFLoader().loadAsync("/spruce.glb"),
    new T.TextureLoader().loadAsync("/ma.svg"),
  ]);
  logo.colorSpace = T.SRGBColorSpace;
  const renderer = new T.WebGLRenderer({ canvas, context });
  renderer.toneMapping = T.ACESFilmicToneMapping;
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(52, 1, 0.002, 530);
  scene.fog = new T.FogExp2(0xbcd8e7, 0.009);
  const u = atmosphere(scene),
    env = landscape(scene, model, state.quality === "Low", forest.scene, logo);
  const sun = new T.DirectionalLight(),
    fill = new T.HemisphereLight(0xffffff, 0x5f6580),
    warm = new T.PointLight(0xff8b34, 1, 2),
    street = new T.PointLight(0xffac56, 1, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, {
    left: -12,
    right: 12,
    top: 12,
    bottom: -12,
    near: 0.1,
    far: 62,
  });
  sun.shadow.normalBias = 0.012;
  warm.position.set(-0.43, 0.92, 0.035);
  scene.add(sun, sun.target, fill, warm, street);
  const flake = new T.BufferGeometry(),
    positions = new Float32Array(15000);
  for (let i = 0; i < positions.length; i++)
    positions[i] = Math.random() * 22 - 11;
  flake.setAttribute("position", new T.BufferAttribute(positions, 3));
  const snow = new T.Points(
    flake,
    new T.PointsMaterial({
      size: 0.035,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
    }),
  );
  snow.frustumCulled = false;
  scene.add(snow);
  const colors = [
    u.zen.value,
    u.rim.value,
    scene.fog.color,
    sun.color,
    fill.color,
  ];
  let last = 0,
    mode,
    transition = 0,
    from,
    to,
    width = 0,
    height,
    quality,
    ratio = 1,
    frames = 0,
    slow = 0,
    px = 0,
    py = 0;
  const target = new T.Vector3();
  const post = renderer.extensions.has("EXT_color_buffer_float")
    ? lens(renderer)
    : null;
  const smallMap = new T.DataTexture(
    new Uint8Array([
      38, 46, 55, 255, 80, 72, 64, 255, 189, 218, 240, 255, 255, 237, 211, 255,
      140, 181, 230, 255, 111, 163, 220, 255, 88, 137, 192, 255, 92, 142, 195,
      255,
    ]),
    2,
    4,
  );
  const pixels = new Uint8Array(128 * 64 * 4);
  for (let i = 0; i < 128 * 64; i++) {
    let k = Math.floor(i / 2048) * 8 + (i % 128 > 65 ? 4 : 0);
    pixels.set(smallMap.image.data.subarray(k, k + 4), i * 4);
  }
  const skyMap = new T.DataTexture(pixels, 128, 64);
  skyMap.mapping = T.EquirectangularReflectionMapping;
  skyMap.needsUpdate = true;
  scene.environment = skyMap;
  let cached = false,
    lastPaint = -Infinity,
    lastProgress = -1;
  const touch = matchMedia("(pointer: coarse)").matches;
  function draw(progress, time) {
    const mobile = touch || innerWidth < 760;
    // Once the display faces the viewer, finish with an optical zoom.
    // Reuse the last WebGL frame until lighting, viewport or quality changes.
    const optical = mobile && progress >= 0.78;
    const p = optical ? 0.78 : progress;
    const dt = Math.min(0.1, (time - last) / 1000);
    last = time;
    const hour = new Date().getHours(),
      selected =
        state.mode === "Auto"
          ? hour < 6 || hour >= 20
            ? "Night"
            : hour >= 17 || hour < 8
              ? "Sunset"
              : "Day"
          : state.mode;
    if (mode !== selected) {
      cached = false;
      const values = palettes[selected].map((v, i) =>
        i < 5 ? new T.Color(v) : v,
      );
      from = mode
        ? [
            ...colors.map((c) => c.clone()),
            sun.intensity,
            fill.intensity,
            u.night.value,
          ]
        : values;
      to = values;
      transition = mode ? time : time - 4000;
      mode = selected;
    }
    const mix = smoothstep(time - transition, 0, 4000);
    colors.forEach((c, i) => c.lerpColors(from[i], to[i], mix));
    sun.intensity = lerp(from[5], to[5], mix);
    fill.intensity = lerp(from[6], to[6], mix);
    const night = (u.night.value = lerp(from[7], to[7], mix));
    state.night = night;
    u.time.value = time * 0.001;
    if (!optical && ++frames > 60) {
      if (slow > 26 && ratio > 0.75) {
        ratio = Math.max(0.75, ratio * 0.86);
        width = 0;
      }
      frames = slow = 0;
    }
    if (!optical && dt > 0.029) slow++;
    if (
      width !== innerWidth ||
      height !== innerHeight ||
      quality !== state.quality
    ) {
      cached = false;
      width = innerWidth;
      height = innerHeight;
      quality = state.quality;
      renderer.setPixelRatio(
        Math.min(
          devicePixelRatio,
          Math.max(1, { Low: 1.45, Medium: 1.65, High: 2 }[quality] * ratio),
          Math.sqrt(3200000 / (width * height)),
        ),
      );
      renderer.setSize(width, height, false);
      cam.aspect = width / height;
      renderer.shadowMap.enabled = quality !== "Low";
      renderer.shadowMap.type = T.PCFShadowMap;
    }
    const t = Math.min(1, p / 0.7);
    path.getPoint(t, cam.position);
    aim.getPoint(t, target);
    const portrait = 1 - smoothstep(cam.aspect, 0.5, 1.2);
    cam.fov = 52 + portrait * 19 * (1 - smoothstep(p, 0.46, 0.7));
    const follow = smoothstep(p, 0.12, 0.2) * (1 - smoothstep(p, 0.31, 0.37));
    cam.position.x = lerp(cam.position.x, trail(cam.position.z), follow);
    const half = Math.tan((cam.fov * Math.PI) / 360);
    const fit = Math.min(0.105, 0.172 / cam.aspect);
    const travel = smoothstep(p, 0.7, 1);
    const extra = Math.max(0, 0.425 / cam.aspect - 0.48);
    const distance = lerp(0.4763 + extra, (0.995 * fit) / half, travel);
    const lensDistance = optical
      ? lerp(0.4763 + extra, (0.995 * fit) / half, smoothstep(progress, 0.7, 1))
      : distance;
    const factor = 1 / (lensDistance * half);
    const projection = {
      zoom: distance / lensDistance,
      scale: Math.min(1, (0.172 * factor) / cam.aspect),
      height: Math.min(1, 0.105 * factor),
    };
    if (optical && cached && mix === 1) return projection;
    if (mobile && p === lastProgress && time - lastPaint < 33 && mix === 1)
      return projection;
    cached = optical && mix === 1;
    lastProgress = p;
    lastPaint = time;
    cam.position.z += smoothstep(p, 0.33, 0.5) * extra;
    if (p >= 0.7) cam.position.z = 0.0037 + distance;
    px += (state.x - px) * 0.055;
    py += (state.y - py) * 0.055;
    const strength =
      (1 - smoothstep(p, 0.36, 0.67)) *
      (0.04 + 0.89 * (1 - smoothstep(p, 0, 0.45)));
    target.x += px * strength;
    target.y -= py * strength;
    cam.lookAt(target);
    cam.near = p < 0.48 ? 0.05 : 0.001;
    cam.updateProjectionMatrix();
    const center = smoothstep(p, 0.42, 0.56);
    sun.target.position.copy(cam.position).multiplyScalar(1 - center);
    sun.position
      .copy(sun.target.position)
      .add(new T.Vector3(12, 19 - night * 8, 7));
    scene.fog.density =
      0.008 + night * 0.002 + (state.weather === "Heavy" ? 0.003 : 0);
    const lamp = env.lamps.reduce((a, b) =>
      Math.abs(b[1] - cam.position.z) < Math.abs(a[1] - cam.position.z) ? b : a,
    );
    street.position.set(lamp[0], 1.68, lamp[1]);
    street.intensity = night * 8;
    warm.intensity = 0.039 + night * 0.33;
    env.halo.opacity = 0.23 + night * 0.76;
    env.light.emissiveIntensity = 0.28 + night * 3;
    env.mist.color.copy(scene.fog.color);
    env.mist.opacity =
      (state.weather === "Heavy" ? 0.34 : 0.165) *
      (1 - smoothstep(p, 0.25, 0.43));
    env.banks.forEach((sprite) => {
      sprite.visible = env.mist.opacity > 0.001;
      sprite.position.x += dt * (0.28 + 0.11 * Math.sin(sprite.userData.phase));
      if (sprite.position.x > 80) sprite.position.x = -80;
    });
    env.pools.opacity = 0.65 * night;
    env.lid.rotation.x = ((1 - smoothstep(p, 0.55, 0.7)) * Math.PI) / 2;
    env.keys.emissiveIntensity =
      smoothstep(p, 0.59, 0.69) * (0.24 + night * 0.7);
    env.emblem.material.opacity =
      smoothstep(p, 0.64, 0.69) * (1 - smoothstep(p, 0.718, 0.76));
    env.emblem.scale.setScalar(0.84 + 0.14 * smoothstep(p, 0.66, 0.74));
    env.screen.color.setScalar(0.002 + 0.018 * smoothstep(p, 0.63, 0.69));
    env.steam.forEach((s, i) => {
      const a = (time * 0.00048 + i / 14) % 1;
      s.position.set(
        0.315 + 0.016 * Math.sin(a * 6 + time * 0.001),
        0.882 + a * 0.166,
        0.045,
      );
      s.scale.setScalar(0.083 * Math.sin(a * Math.PI));
    });
    const count =
      state.weather === "Clear" || p >= 0.57
        ? 0
        : (quality === "Low" ? 1200 : 5000) *
          (state.weather === "Heavy" ? 1 : 0.23);
    flake.setDrawRange(0, count);
    snow.visible = count > 0;
    snow.position.copy(cam.position);
    snow.material.opacity = 0.73 * (1 - smoothstep(p, 0.43, 0.57));
    for (let i = 0; i < count * 3; i += 3) {
      positions[i] +=
        dt * (0.38 + Math.sin(time * 0.0006 + positions[i + 1] * 0.4) * 0.47);
      positions[i + 1] -= dt * (0.85 + (i % 7) * 0.12);
      if (positions[i] > 11) positions[i] -= 22;
      if (positions[i + 1] < -11) positions[i + 1] += 22;
    }
    flake.attributes.position.needsUpdate = true;
    scene.environmentIntensity = 0.34 - night * 0.3;
    if (post && quality === "High")
      post.draw(scene, cam, cam.position.distanceTo(target), p);
    else renderer.render(scene, cam);
    return projection;
  }
  return {
    draw,
    dispose() {
      scene.traverse((obj) => {
        obj.geometry?.dispose();
        obj.material?.map?.dispose();
        obj.material?.dispose();
        if (obj.isInstancedMesh) obj.dispose();
      });
      sun.shadow.dispose();
      skyMap.dispose();
      post?.dispose();
      renderer.dispose();
    },
  };
}
