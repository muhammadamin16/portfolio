import * as T from "three";
// A spiral of bowed boughs. Each crest carries a separate cap of snow.
export function pine(random, detail) {
  const vertices = [],
    colors = [];
  function face(a, b, c, color) {
    vertices.push(...a, ...b, ...c);
    const tint = new T.Color(color).multiplyScalar(0.73 + random() * 0.27);
    for (let i = 0; i < 3; i++) colors.push(...tint.toArray());
  }
  const count = detail ? 88 : 37;
  for (let i = 0; i < count; i++) {
    const t = i / count,
      angle = i * 2.4 + random() * 0.4,
      height = 0.26 + t * 0.74;
    const length = (0.24 - 0.205 * t) * (0.62 + 0.44 * random());
    const point = (x, y, z) => [
      length * (x * Math.cos(angle) - z * Math.sin(angle)),
      height + length * y,
      length * (x * Math.sin(angle) + z * Math.cos(angle)),
    ];
    const origin = point(0, 0.18, 0),
      ridge = point(0.57, -0.08, 0),
      tip = point(1, -0.49, 0),
      base = point(0, -0.55, 0);
    for (const side of [-1, 1]) {
      const wing = point(0.57, -0.41, side * 0.39);
      face(origin, ridge, wing, 0xd5e2ec);
      face(ridge, wing, tip, 0xf6faff);
      face(base, tip, wing, 0x0d2926);
      face(base, wing, origin, 0x132c29);
      if (detail)
        for (let j = 0; j < 3; j++) {
          const k = j * 0.18;
          const edge = point(
            0.66 + k,
            -0.58 + random() * 0.14,
            side * (0.51 - k),
          );
          face(
            point(0.25 + k, 0.01 - k * 0.53, 0),
            edge,
            point(0.74 + k, -0.42, side * 0.1),
            j === 0 ? 0x285048 : 0xd0dfea,
          );
          face(edge, point(0.8 + k, -0.69, side * (0.46 - k)), base, 0x142d29);
        }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  g.computeVertexNormals();
  return g;
}
