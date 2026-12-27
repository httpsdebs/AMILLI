import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
// Register the bas-relief directly to the front facet, including the shoulder and heel.
const skin = (x, y) =>
  110 -
  0.333 * Math.max(0, 293 - y) -
  0.28 * Math.max(0, y - 654) -
  Math.max(
    0,
    Math.abs(x - 340) -
      181 +
      0.81 * Math.max(0, 293 - y) +
      0.65 * Math.max(0, y - 654),
  )
const pt = (x, y, h) =>
  new T.Vector3((x - 340) / 210, (465 - y) / 210, (skin(x, y) + h) / 210)
export function relief(parent, glass) {
  const pieces = []
  function stroke(coords, w, h, type = 0) {
    const c = new T.CubicBezierCurve(...coords.map((a) => new T.Vector2(...a)))
    const N = type ? 46 : 36,
      M = type ? 30 : 12,
      v = [],
      idx = []
    for (let i = 0; i <= N; i++) {
      const t = i / N,
        p = c.getPoint(t),
        d = c.getTangent(t),
        s = Math.sin(Math.PI * t)
      const scale = type
        ? Math.pow(s, 0.79) * (0.65 + 0.76 * t)
        : 0.88 + 0.12 * s
      for (let j = 0; j <= M; j++) {
        const a = (Math.PI * 2 * j) / M,
          u = Math.cos(a),
          l = Math.sin(a),
          x = p.x - u * d.y * scale * w,
          y = p.y + u * d.x * scale * w
        const rib =
          type && l > 0
            ? 0.78 +
              0.18 * Math.cos(3 * Math.PI * u) +
              0.04 * Math.cos(7 * Math.PI * u)
            : 1
        const z = l > 0 ? l * h * scale * rib : -0.95 * Math.abs(l)
        v.push(...pt(x, y, z - 0.18).toArray())
        if (i && j) {
          const k = i * (M + 1) + j
          idx.push(k - M - 2, k - 1, k, k - M - 2, k, k - M - 1)
        }
      }
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(v, 3))
    g.setIndex(idx)
    g.computeVertexNormals()
    pieces.push(g)
  }
  stroke(
    [
      [204, 686],
      [283, 609],
      [117, 496],
      [229, 343],
    ],
    4.6,
    6,
  )
  stroke(
    [
      [205, 685],
      [274, 619],
      [116, 502],
      [226, 345],
    ],
    1.4,
    7,
  )
  for (const [points, w, h] of [
    [
      [
        [206, 685],
        [261, 654],
        [258, 568],
        [338, 585],
      ],
      16,
      10,
    ],
    [
      [
        [224, 606],
        [204, 521],
        [219, 488],
        [291, 492],
      ],
      10,
      8,
    ],
    [
      [
        [225, 607],
        [213, 575],
        [194, 561],
        [176, 538],
      ],
      5,
      5,
    ],
    [
      [
        [195, 517],
        [189, 399],
        [268, 410],
        [292, 356],
      ],
      17,
      12,
    ],
    [
      [
        [186, 438],
        [200, 384],
        [181, 350],
        [175, 331],
      ],
      8,
      6,
    ],
    [
      [
        [229, 348],
        [294, 279],
        [235, 222],
        [209, 247],
      ],
      14,
      11,
    ],
    [
      [
        [228, 348],
        [287, 250],
        [174, 248],
        [189, 315],
      ],
      18,
      14,
    ],
    [
      [
        [227, 348],
        [255, 328],
        [321, 214],
        [346, 305],
      ],
      12,
      10,
    ],
    [
      [
        [227, 348],
        [285, 275],
        [367, 271],
        [364, 340],
      ],
      18,
      14,
    ],
    [
      [
        [227, 348],
        [288, 290],
        [362, 334],
        [308, 361],
      ],
      14,
      12,
    ],
  ])
    stroke(points, w, h, 1)
  for (const [x, y] of [
    [265, 246],
    [283, 235],
    [305, 235],
    [321, 250],
    [305, 253],
  ]) {
    stroke(
      [
        [234, 341],
        [269, 296],
        [x + (x < 280 ? 11 : -10), y + 12],
        [x, y],
      ],
      1.27,
      4,
    )
    const bud = new T.SphereGeometry(1, 12, 9)
    bud.deleteAttribute('uv')
    bud.scale(0.018, 0.027, 0.028)
    bud.rotateZ(-(x - 280) * 0.018)
    bud.translate(...pt(x, y, 1).toArray())
    pieces.push(bud)
  }
  const g = mergeGeometries(pieces)
  pieces.forEach((p) => p.dispose())
  const lily = new T.Mesh(g, glass)
  lily.name = 'Lírio esculpido'
  parent.add(lily)
}
