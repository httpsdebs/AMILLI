import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Distances on the bottle's local Y axis. Radii include the nozzle's metal lip.
// x, seat, collar base, collar radius, actuator radius and height, bore radius, depth, lift
export const fits = [
  [0, 1.344, 1.208, 0.413, 0.181, 0.237, 0.231, 0.362, 0.724],
  [0, 0.917, 0.794, 0.273, 0.112, 0.147, 0.148, 0.217, 0.584],
  [0.35, 1.216, 1.104, 0.265, 0.121, 0.154, 0.155, 0.224, 0.61],
  [0, 1.031, 0.903, 0.447, 0.168, 0.208, 0.214, 0.305, 0.686],
  [0, 1.198, 1.094, 0.326, 0.143, 0.184, 0.179, 0.257, 0.665],
]
const sides = 48
// Clip each triangle against the convex cutter. Emit only the exterior
// fragments, preserving UVs, the faceted normals and wood grain.
function hollow(o, x, base, r, depth) {
  o.updateMatrix()
  const src = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()
  src.applyMatrix4(o.matrix)
  const { position: p, normal: n, uv } = src.attributes,
    pos = [],
    norm = [],
    tex = []
  const planes = [[0, 1, 0, base + depth]]
  for (let j = 0; j < sides; j++) {
    const a = (Math.PI * (2 * j + 1)) / sides
    planes.push([Math.sin(a), 0, Math.cos(a), r * Math.cos(Math.PI / sides)])
  }
  function emit(poly) {
    for (let j = 1; j < poly.length - 1; j++)
      for (const v of [poly[0], poly[j], poly[j + 1]]) {
        pos.push(...v.slice(0, 3))
        norm.push(...v.slice(3, 6))
        tex.push(v[6], v[7])
      }
  }
  for (let j = 0; j < p.count; j += 3) {
    let poly = [j, j + 1, j + 2].map((k) => [
      p.getX(k),
      Math.max(base, p.getY(k)),
      p.getZ(k),
      n.getX(k),
      n.getY(k),
      n.getZ(k),
      uv?.getX(k) || 0,
      uv?.getY(k) || 0,
    ])
    if (
      poly.every((v) => v[1] > base + depth) ||
      [0, 2].some((a) =>
        [-1, 1].some((sign) =>
          poly.every((v) => sign * (v[a] - (a ? 0 : x)) > r),
        ),
      )
    ) {
      emit(poly)
      continue
    }
    for (const [a, b, c, d] of planes) {
      const outside = [],
        inside = []
      const dist = (v) => (v[0] - x) * a + v[1] * b + v[2] * c - d
      let u = poly.at(-1),
        du = dist(u)
      for (const v of poly) {
        const dv = dist(v)
        if (du > 0 !== dv > 0) {
          const m = u.map((q, i) => q + ((v[i] - q) * du) / (du - dv))
          outside.push(m)
          inside.push(m)
        }
        ;(dv > 0 ? outside : inside).push(v)
        u = v
        du = dv
      }
      emit(outside)
      poly = inside
      if (poly.length < 3) break
    }
  }
  const g = new T.BufferGeometry()
  for (const [name, arr, d] of [
    ['position', pos, 3],
    ['normal', norm, 3],
    ['uv', tex, 2],
  ])
    g.setAttribute(name, new T.Float32BufferAttribute(arr, d))
  g.applyMatrix4(o.matrix.clone().invert())
  o.geometry.dispose()
  src.dispose()
  o.geometry = g
}
// Same strokes as public/mark.svg, raised on the front facet.
export function signature(cap, x, y, z, size, metal) {
  const strokes = [
    [
      [6, 57],
      [15, 58],
      [19, 48],
      [36, 5],
      [56, 54],
      [60, 57],
      [66, 57],
    ],
    [
      [23, 57],
      [6, 57],
    ],
    [
      [44, 57],
      [66, 57],
    ],
    [
      [23, 40],
      [36, 38],
      [49, 40],
    ],
    [
      [17, 55],
      [17, 19],
      [9, 19],
    ],
    [
      [55, 55],
      [55, 19],
      [63, 19],
    ],
    [
      [17, 19],
      [36, 64],
      [55, 19],
    ],
    [
      [8, 47],
      [22, 40],
      [35, 39],
      [50, 41],
      [64, 47],
    ],
  ]
  const pieces = []
  for (const line of strokes)
    for (let k = 1; k < line.length; k++) {
      const q = line
        .slice(k - 1, k + 1)
        .map(
          ([u, v]) =>
            new T.Vector3(x + (u - 36) * size, y + (35 - v) * size, z),
        )
      pieces.push(
        new T.TubeGeometry(
          new T.LineCurve3(...q),
          1,
          (line === strokes.at(-1) ? 0.49 : 0.87) * size,
          7,
        ),
      )
    }
  const mark = new T.Mesh(mergeGeometries(pieces), metal)
  mark.name = 'Gravação AM'
  cap.add(mark)
}
export function mount(root, cap, i) {
  const [x, y, b, R, r, h, bore, depth, lift] = fits[i]
  const metal = new T.MeshPhysicalMaterial({
    color: 0xe3c087,
    metalness: 0.88,
    roughness: 0.305,
    anisotropy: 0.43,
    envMapIntensity: 1.23,
    side: T.DoubleSide,
  })
  const shade = new T.MeshStandardMaterial({
    color: 0x79512a,
    roughness: 0.56,
    metalness: 0.69,
    side: T.DoubleSide,
  })
  const ink = new T.MeshStandardMaterial({ color: 0x100e09, roughness: 0.84 })
  function turn(name, rows, m, parent, axis = x) {
    const g = new T.LatheGeometry(
      rows.map((v) => new T.Vector2(...v)),
      sides,
    )
    const mesh = new T.Mesh(g, m)
    mesh.name = name
    mesh.position.x = axis
    parent.add(mesh)
    return mesh
  }
  const collar = turn(
    'Colar',
    [
      [r + 0.004, b],
      [R - 0.016, b],
      [R, b + 0.013],
      [R, y - 0.018],
      [R - 0.003, y - 0.007],
      [R - 0.014, y],
      [r + 0.012, y],
      [r + 0.005, y - 0.007],
      [r + 0.004, b],
    ],
    metal,
    root,
  )
  const shadow = turn(
    'Sombra de contato',
    [
      [r + 0.002, y - 0.03],
      [r + 0.008, y - 0.009],
      [r + 0.011, y - 0.003],
    ],
    shade,
    root,
  )
  // Build a continuous throat under the fan and the asymmetric clear stopper.
  if (i === 1 || i === 2) {
    const a = i === 1 ? 0.204 : 0.19
    turn(
      'Assento',
      [
        [0, y],
        [a - 0.008, y],
        [a, y + 0.009],
        [a, y + 0.122],
        [bore + 0.022, y + depth + 0.012],
        [0, y + depth + 0.012],
      ],
      i === 1
        ? metal
        : new T.MeshStandardMaterial({
            color: 0xe7e0cf,
            roughness: 0.32,
            metalness: 0.24,
          }),
      cap,
    )
  }
  for (const o of cap.children)
    if (o.isMesh && o.name !== 'Gravação AM') hollow(o, x, y, bore, depth)
  turn(
    'Interior',
    [
      [bore + 0.001, y],
      [bore - 0.006, y + 0.009],
      [bore - 0.006, y + depth - 0.016],
      [bore - 0.018, y + depth - 0.003],
      [0, y + depth - 0.003],
    ],
    shade,
    cap,
  )
  turn(
    'Aresta polida',
    [
      [bore - 0.005, y + 0.012],
      [bore, y],
      [bore + 0.012, y],
    ],
    metal,
    cap,
  )
  const button = turn(
    'Válvula',
    [
      [0, -0.017],
      [r - 0.004, -0.017],
      [r, -0.01],
      [r, h - 0.015],
      [r - 0.004, h - 0.006],
      [r - 0.011, h],
      [0, h],
    ],
    metal,
    root,
  )
  const outlet = new T.Mesh(new T.CircleGeometry(r * 0.189, 32), ink)
  outlet.name = 'Saída'
  outlet.position.set(0, h * 0.706, r + 0.002)
  button.add(outlet)
  const edge = new T.Mesh(
    new T.TorusGeometry(r * 0.196, r * 0.023, 8, 36),
    shade,
  )
  edge.position.copy(outlet.position)
  button.add(edge)
  button.position.y = y
  return {
    button,
    outlet,
    collar,
    pose(open, split, macro, press) {
      cap.position.y = Math.max(lift * open, 1.33 * split, 1.74 * macro)
      cap.visible = macro < 0.98
      // Anatomy: collar and actuator rise as one part. The dip tube stays
      // inside the glass, so nothing hangs over the bottle.
      collar.position.y = shadow.position.y = 0.55 * split
      button.position.y = y + 0.55 * split - press * Math.min(0.061, h * 0.28)
    },
  }
}
