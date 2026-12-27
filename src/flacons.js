import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { names } from './data'
const V = T.Vector3,
  pi = Math.PI
const physical = (options) => new T.MeshPhysicalMaterial(options)
function grid(columns, rows, at, flat = false) {
  const a = [],
    indices = [],
    uv = []
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= columns; i++) {
      const u = i / columns,
        v = j / rows
      a.push(...at(u, v, j, i))
      uv.push(u, v)
      const n = i + j * (columns + 1),
        m = n + columns + 1
      if (i < columns && j < rows) indices.push(n, n + 1, m, m, n + 1, m + 1)
    }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(a, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(indices)
  if (flat) {
    const copy = g.toNonIndexed()
    copy.computeVertexNormals()
    return copy
  }
  g.computeVertexNormals()
  return g
}
function plate(points, d, b = 0.014) {
  const shape = new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)))
  return new T.ExtrudeGeometry(shape, {
    depth: 2 * (d - b),
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: 3,
  }).translate(0, 0, b - d)
}
function wood() {
  const bytes = new Uint8Array(512 * 256 * 4)
  for (let x = 0; x < 512; x++)
    for (let y = 0; y < 256; y++) {
      const j = (x + 512 * y) * 4,
        t =
          0.24 * y +
          0.06 * x +
          4 * Math.sin(0.018 * x + 0.035 * y) +
          2 * Math.cos(0.08 * y + 0.01 * x)
      const k =
        1 +
        0.21 * Math.sin(t) +
        0.17 * Math.sin(2.3 * t) +
        0.22 * Math.sin(t * 6 + 0.31 * Math.sin(x * y)) +
        0.07 * Math.sin(0.17 * x * y)
      bytes.set([109 * k, 58 * k, 27 * k, 255], j)
    }
  const m = new T.DataTexture(bytes, 512, 256)
  m.colorSpace = T.SRGBColorSpace
  m.needsUpdate = true
  m.magFilter = T.LinearFilter
  return physical({ map: m, roughness: 0.37, clearcoat: 0.32 })
}
export function flacon(parent, i) {
  const root = new T.Group(),
    cap = new T.Group()
  root.name = names[i]
  cap.name = 'Tampa ' + names[i]
  parent.add(root)
  root.add(cap)
  const rose = i === 1,
    mist = i === 2,
    cedar = i === 3,
    sun = i === 4
  const gold = physical({
    color: 0xeebd71,
    roughness: 0.28,
    metalness: 0.92,
    envMapIntensity: 1.55,
  })
  const rim = physical({ color: 0xffda95, metalness: 0.86, roughness: 0.17 })
  const glass = physical({
    color: [0, 0xc02941, 0xe8f5fc, 0xffdaa1, 0xffe2a2][i],
    transmission: mist ? 0.67 : 0.81,
    roughness: mist ? 0.33 : 0.075,
    thickness: 0.29,
    ior: 1.52,
    side: T.DoubleSide,
    clearcoat: 0.65,
    envMapIntensity: 1.32,
  })
  const liquid = physical({
    color: [0, 0x9b0e23, 0xc0d3db, 0x9f5218, 0xffb932][i],
    transmission: mist ? 0.61 : 0.45,
    roughness: mist ? 0.35 : 0.15,
    thickness: 0.55,
    ior: 1.36,
    side: T.DoubleSide,
  })
  const carved = physical({
    side: T.DoubleSide,
    color: [0, 0xe0545b, 0xfff7e7, 0xe4b671, 0xffdf8c][i],
    metalness: mist ? 0.03 : 0.38,
    roughness: 0.18,
    clearcoat: 0.8,
    envMapIntensity: 1.5,
  })
  function add(name, g, m, p = root, x = 0, y = 0, z = 0) {
    const o = new T.Mesh(g, m)
    o.name = name
    p.add(o)
    o.position.set(x, y, z)
    return o
  }
  function ring(r, y, h, m = gold, x = 0) {
    return add(
      m === glass ? 'Cristal' : m === liquid ? 'Perfume' : 'Colar',
      new T.CylinderGeometry(r, r, h, 80),
      m,
      root,
      x,
      y,
    )
  }
  function tube(points, r = 0.008) {
    return new T.TubeGeometry(
      new T.CatmullRomCurve3(points.map((p) => new V(...p))),
      Math.max(6, points.length * 3),
      r,
      7,
    )
  }
  function monogram(cx, y, z, k) {
    const paths = [
      [
        [-16, -13],
        [-5, 14],
        [6, -13],
      ],
      [
        [-12, -4],
        [2, -4],
      ],
      [
        [-4, -13],
        [-4, 10],
        [6, -9],
        [16, 10],
        [16, -13],
      ],
      [
        [-20, -13],
        [-12, -13],
      ],
      [
        [2, -13],
        [10, -13],
      ],
      [
        [12, -13],
        [20, -13],
      ],
      [
        [-9, 10],
        [-4, 10],
      ],
      [
        [16, 10],
        [21, 10],
      ],
    ]
    const parts = []
    for (const a of paths)
      for (let j = 1; j < a.length; j++)
        parts.push(
          tube(
            a.slice(j - 1, j + 1).map(([u, v]) => [cx + u * k, y + v * k, z]),
            k * 0.86,
          ),
        )
    add('Gravação AM', mergeGeometries(parts), rim, cap)
  }
  const relief = []
  let surface = (x, y) => 0.32
  const sprig = (points, r = 0.009) =>
    relief.push(
      tube(
        points.map(([x, y]) => [x, y, surface(x, y) + 0.014]),
        r,
      ),
    )
  function leaf(x, y, a, l, w, bend = 0, rise = 0) {
    relief.push(
      grid(10, 18, (u, v) => {
        const r = Math.sin(pi * v) ** 0.8,
          dx = (1 - 2 * u) * w * r + bend * r
        const X = x + Math.cos(a) * v * l - Math.sin(a) * dx,
          Y = y + Math.sin(a) * v * l + Math.cos(a) * dx
        return [
          X,
          Y,
          surface(X, Y) +
            0.008 +
            rise +
            r *
              (0.014 + 0.04 * Math.sin(pi * u) + 0.009 * Math.cos(4 * pi * u)),
        ]
      }),
    )
  }
  function label(w, h, cy, round = false) {
    const canvas = document.createElement('canvas')
    canvas.width = 1024
    canvas.height = 1024
    const c = canvas.getContext('2d')
    if (!mist) {
      c.fillStyle = cedar ? '#e4b668' : '#f5e6cb'
      c.fillRect(0, 0, 1024, 1024)
      c.strokeStyle = '#aa7335'
      for (const gap of [14, 30]) {
        c.lineWidth = gap === 14 ? 10 : 3
        if (round) {
          c.beginPath()
          c.arc(512, 512, 512 - gap, 0, 2 * pi)
          c.stroke()
        } else c.strokeRect(gap, gap, 1024 - gap * 2, 1024 - gap * 2)
      }
    }
    c.textAlign = 'center'
    c.fillStyle = '#152718'
    for (const [s, size, y] of [
      ['A M I L L I', sun ? 131 : cedar ? 96 : 112, mist ? 405 : 461],
      [names[i].toUpperCase(), sun ? 85 : mist ? 87 : 72, mist ? 743 : 684],
    ]) {
      c.font = 'bold ' + (size * w) / h + 'px Georgia,serif'
      c.fillText(s, 512, y, round ? 757 : 875)
    }
    const map = new T.CanvasTexture(canvas)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    const mat = physical({
      map,
      transparent: mist,
      alphaTest: mist ? 0.025 : 0,
      roughness: cedar ? 0.33 : 0.72,
      metalness: cedar ? 0.52 : 0,
    })
    if (round) {
      add(
        'Rótulo',
        new T.CircleGeometry(1, 96),
        mat,
        root,
        0,
        cy,
        surface(0, cy) + 0.021,
      ).scale.set(w / 2, h / 2, 1)
      add(
        'Aresta polida',
        new T.TorusGeometry(1, 0.016, 8, 96),
        gold,
        root,
        0,
        cy,
        surface(0, cy) + 0.019,
      ).scale.set(w / 2, h / 2, 0.7)
    } else {
      add(
        'Rótulo',
        grid(42, 24, (u, v) => {
          const x = (u - 0.5) * w,
            y = cy + (v - 0.5) * h
          return [x, y, surface(x, y) + 0.012]
        }),
        mat,
      )
      if (cedar)
        add(
          'Aresta polida',
          new RoundedBoxGeometry(w + 0.034, h + 0.035, 0.03, 3, 0.012),
          gold,
          root,
          0,
          cy,
          0.452,
        )
    }
  }
  let fill
  if (rose || sun) {
    const rx = rose ? 1.145 : 1.26,
      ry = rose ? 0.975 : 1.235,
      cy = rose ? -0.257 : -0.106,
      d = rose ? 0.31 : 0.363
    const facets = rose ? 36 : 40
    const levels = [
      [0, 1],
      [0.44, 1],
      [0.46, 0.99],
      [0.51, 0.95],
      [0.88, 0.7],
      [0.915, 0.61],
      [0.936, 0.64],
      [0.966, 0.5],
      [0.994, 0.23],
      [1, 0],
      [0.994, -0.25],
      [0.948, -0.62],
      [0.63, -0.88],
      [0, -1],
    ]
    const disc = (scale, polished) =>
      grid(
        facets * 4,
        levels.length - 1,
        (u, v, j, k) => {
          const [r, t] = levels[j],
            a = 2 * pi * u
          const bevel =
            polished && j > 2 && j < 6 ? [0, 0.027, 0.053, 0.027][k % 4] : 0
          return [
            Math.cos(a) * rx * r * scale,
            Math.max(rose ? -1.21 : -1.316, cy + ry * Math.sin(a) * r * scale),
            d * t * scale + bevel,
          ]
        },
        polished,
      )
    add('Cristal', disc(1, true), glass)
    fill = add('Perfume', disc(0.923, false), liquid)
    surface = (x, y) =>
      d * (1 - 0.61 * Math.max(0, Math.hypot(x / rx, (y - cy) / ry) - 0.43)) +
      0.033
    if (rose) {
      add(
        'Cristal',
        new RoundedBoxGeometry(1.06, 0.14, 0.38, 3, 0.05),
        glass,
        root,
        0,
        -1.25,
      )
      ring(0.283, 0.74, 0.08)
      ring(0.259, 0.852, 0.16, liquid)
      ring(0.28, 0.962, 0.075)
      ring(0.318, 1.022, 0.05)
      for (let k = -3; k <= 3; k++) {
        const length = 0.796 - 0.071 * Math.abs(k),
          width = k === 0 ? 0.296 : 0.205
        const a = -k * 0.314
        const wedge = plate(
          [
            [-0.11, 0],
            [0.11, 0],
            [width, length - 0.026],
            [0, length],
            [-width, length - 0.026],
          ],
          0.136,
          0.017,
        )
        add(
          'Ouro acetinado',
          wedge,
          gold,
          cap,
          k * 0.089,
          1.043,
          0.09 - Math.abs(k) * 0.058,
        ).rotation.z = a
      }
      monogram(0, 1.535, 0.229, 0.0085)
      label(0.98, 0.54, -0.061, true)
      sprig(
        [
          [-0.79, -0.54],
          [-0.65, -0.78],
          [-0.41, -0.963],
          [-0.09, -1.052],
          [0.16, -1.06],
        ],
        0.015,
      )
      leaf(-0.57, -0.84, 0.81, 0.49, 0.082, 0.048)
      leaf(-0.4, -0.96, 0.29, 0.4, 0.067, 0.081)
      leaf(-0.67, -0.74, 2.39, 0.39, 0.05, 0.045)
      // Overlapping, rolled edges wind into the heart of the rose.
      for (let j = 0; j < 16; j++) {
        const a = 2.4 * j,
          r = 0.295 - j * 0.0166
        relief.push(
          grid(26, 14, (u, v) => {
            const curl = Math.sin(pi * u) ** 0.68,
              theta = a + (u - 0.5) * 2.53
            const R =
              r * (0.32 + v * (0.36 + 0.36 * curl + 0.045 * Math.cos(u * 10)))
            const x = -0.739 + Math.cos(theta) * R,
              y = -0.321 + 0.926 * Math.sin(theta) * R
            return [
              x,
              y,
              surface(x, y) +
                0.012 +
                0.008 * j +
                curl *
                  (0.059 * Math.sin(v * 2.45) +
                    0.024 * Math.sin(v * 5.73) +
                    0.014 * Math.cos(8 * u) * v),
            ]
          }),
        )
      }
    } else {
      add(
        'Cristal',
        new RoundedBoxGeometry(0.935, 0.108, 0.4, 3, 0.044),
        glass,
        root,
        0,
        -1.274,
      )
      ring(0.34, 1.126, 0.158)
      const half = Array.from({ length: 65 }, (_, j) => [
        0.697 * Math.cos((j * pi) / 64),
        0.638 * Math.sin((j * pi) / 64),
      ])
      add('Ouro acetinado', plate(half, 0.223, 0.021), gold, cap, 0, 1.219)
      monogram(0, 1.492, 0.227, 0.009)
      label(1.05, 1.05, cy, true)
      sprig(
        [
          [-0.44, -1.095],
          [-0.13, -1.035],
          [0.28, -0.893],
          [0.623, -0.653],
          [0.84, -0.318],
        ],
        0.014,
      )
      leaf(-0.12, -1.02, 2.99, 0.4, 0.056, -0.066)
      leaf(0.23, -0.91, -0.13, 0.32, 0.04, 0.045)
      leaf(0.706, -0.52, 1.93, 0.25, 0.04)
      for (let k = 0; k < 5; k++)
        leaf(0.47, -0.719, (k * 2 * pi) / 5 + 0.23, 0.224, 0.065, 0.015, 0.02)
      for (const [x, y] of [
        [0.123, -0.885],
        [0.84, -0.35],
      ]) {
        add(
          'Botânica',
          new T.SphereGeometry(0.065, 24, 12),
          carved,
          root,
          x,
          y + 0.05,
          surface(x, y) + 0.022,
        ).scale.y = 1.59
      }
      add(
        'Colar',
        new T.SphereGeometry(0.039),
        gold,
        root,
        0.47,
        -0.72,
        surface(0.47, -0.72) + 0.07,
      )
    }
  } else if (mist) {
    const curve = new T.CatmullRomCurve3(
      [
        [-1.326, 0.59, 0],
        [-1.29, 0.67, 0],
        [-0.91, 0.924, -0.015],
        [-0.533, 0.997, -0.02],
        [-0.1, 0.921, -0.026],
        [0.26, 0.717, -0.015],
        [0.609, 0.439, 0.091],
        [0.894, 0.299, 0.221],
        [1.134, 0.246, 0.351],
      ].map((a) => new V(...a)),
    )
    const rows = curve.getPoints(64)
    function porcelain(inner) {
      const innerScale = inner ? 0.905 : 1
      const base = inner ? rows.slice(7, 52) : rows
      const profile = [
        new V(base[0].x, 0, 0),
        ...base,
        new V(base.at(-1).x, 0, base.at(-1).z),
      ]
      return grid(84, profile.length - 1, (u, v, j) => {
        const { x: y, y: r, z: x } = profile[j],
          a = 2 * pi * u
        return [
          x + Math.sin(a) * r * innerScale,
          y,
          Math.cos(a) * r ** 0.65 * 0.433 * innerScale,
        ]
      })
    }
    add('Cristal', porcelain(false), glass)
    fill = add('Perfume', porcelain(true), liquid)
    surface = (x, y) => {
      let j = rows.findIndex((p) => p.x >= y)
      j = Math.max(1, j)
      const p = rows[j - 1],
        q = rows[j],
        s = p.clone().lerp(q, (y - p.x) / (q.x - p.x))
      return (
        0.433 * s.y ** 0.65 * Math.sqrt(Math.max(0, 1 - ((x - s.z) / s.y) ** 2))
      )
    }
    ring(0.267, 1.166, 0.113, gold, 0.35)
    const crystal = glass.clone()
    crystal.roughness = 0.085
    crystal.transmission = 0.83
    const g = new T.IcosahedronGeometry(1, 3),
      a = g.attributes.position
    for (let n = 0; n < a.count; n++) {
      const x = a.getX(n),
        y = a.getY(n),
        z = a.getZ(n)
      a.setXYZ(n, 0.58 * x, 0.336 * y * (1 + 0.21 * x), 0.332 * z)
    }
    g.computeVertexNormals()
    add('Pedra', g, crystal, cap, 0.279, 1.518).rotation.z = 0.325
    monogram(0.31, 1.498, 0.333, 0.007)
    label(1.01, 0.398, 0.005)
    sprig([
      [-0.53, -0.98],
      [-0.19, -0.912],
      [0.167, -0.797],
      [0.318, -0.694],
    ])
    leaf(-0.109, -0.909, 3.01, 0.554, 0.039, -0.074)
    for (let j = -3; j <= 3; j++)
      leaf(
        0.31,
        -0.735,
        pi * 0.5 + j * 0.393,
        0.457 - 0.045 * Math.abs(j),
        0.067,
        j * 0.014,
        0.02 - 0.006 * Math.abs(j),
      )
  } else {
    surface = () => 0.46
    const shape = [
      [-1.16, -1.27],
      [1.16, -1.27],
      [1.25, -1.18],
      [1.25, 0.71],
      [1.175, 0.77],
      [0.39, 0.873],
      [-0.39, 0.873],
      [-1.175, 0.77],
      [-1.25, 0.71],
      [-1.25, -1.18],
    ]
    add('Cristal', plate(shape, 0.46, 0.058), glass)
    fill = add(
      'Perfume',
      new RoundedBoxGeometry(1.862, 1.596, 0.722, 5, 0.118),
      liquid,
      root,
      0,
      -0.155,
    )
    ring(0.463, 0.965, 0.13)
    add(
      'Madeira',
      new RoundedBoxGeometry(1.746, 0.63, 0.88, 3, 0.087),
      wood(),
      cap,
      0,
      1.346,
    )
    monogram(0, 1.346, 0.444, 0.009)
    label(1.55, 0.454, -0.105)
    for (const k of [-1, 1]) {
      for (let j = 0; j <= 13; j++) {
        const pts = []
        for (let n = 0; n <= 56; n++) {
          const y = -1.08 + n * 0.031
          pts.push([
            k *
              (1.013 +
                0.013 * j +
                0.041 * Math.sin(y * 7 + j * 0.16) +
                0.011 * Math.sin(y * 16 + 0.51 * j)),
            y,
            0.461,
          ])
        }
        relief.push(tube(pts, j % 4 === 0 ? 0.008 : 0.004))
      }
    }
  }
  if (relief.length) add('Botânica', mergeGeometries(relief), carved)
  const neckX = mist ? 0.35 : 0,
    neckY = rose ? 1.12 : mist ? 1.32 : cedar ? 1.16 : 1.31
  const tubeGlass = physical({
    color: 0xffeed4,
    transparent: true,
    opacity: 0.28,
  })
  add(
    'Tubo',
    tube(
      [
        [neckX, neckY - 0.1, 0],
        [neckX * 0.85, 0.7, 0],
        [0.02, -0.3, 0],
        [0.11, -0.96, 0.02],
      ],
      0.011,
    ),
    tubeGlass,
  )
  const p = fill.geometry.attributes.position,
    rest = p.array.slice()
  fill.geometry.computeBoundingBox()
  const top = fill.geometry.boundingBox.max.y
  return {
    root,
    cap,
    neckX,
    neckY,
    update(level, open, split, macro) {
      cap.position.y = 0.87 * open + 1.32 * split + 1.8 * macro
      cap.visible = macro < 0.97
      for (let j = 0; j < p.count; j++) {
        const y = rest[j * 3 + 1],
          x = rest[j * 3],
          z = rest[j * 3 + 2]
        if (y < top - 0.24) continue
        const h = Math.min(
          0.038,
          Math.max(
            -0.038,
            (x * level.a + z * level.b) * 0.23 +
              level.ripple * Math.sin(x * 7 + level.phase),
          ),
        )
        p.setY(j, y + h * (1 - (top - y) / 0.24))
      }
      p.needsUpdate = true
    },
  }
}
