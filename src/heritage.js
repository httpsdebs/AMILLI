import { mount, signature } from './encaixe'
import * as T from 'three'
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js'
import { relief } from './relief'
export const X = (x) => (x - 340) / 210,
  Y = (y) => (465 - y) / 210
const V = T.Vector3
// Sections measured in the 680 x 850 reference plane. Depth is inferred.
function section([y, w, d, c, b = c]) {
  const pts = [
    [-w + c, d],
    [w - c, d],
    [w, d - b],
    [w, b - d],
    [w - c, -d],
    [c - w, -d],
    [-w, b - d],
    [-w, d - b],
  ]
  return pts.flatMap(([x, z], i) => {
    const p = new V(x / 210, Y(y), z / 210)
    return [-1, 0, 1].map((k) => {
      const [a, b] = pts[(i + k + 8) % 8]
      const q = new V(a / 210, Y(y), b / 210)
      return p
        .clone()
        .lerp(q, Math.min(0.24, 0.006 / Math.max(0.001, q.distanceTo(p))))
    })
  })
}
function cut(rows) {
  const points = rows.map(section),
    a = [],
    uv = []
  function put(v, i, j) {
    a.push(...v.toArray())
    uv.push(i / 24, j / rows.length)
  }
  for (let j = 1; j < rows.length; j++)
    for (let i = 0; i < 24; i++) {
      const k = (i + 1) % 24,
        p = points[j - 1],
        q = points[j]
      put(p[i], i, j - 1)
      put(p[k], i + 1, j - 1)
      put(q[k], i + 1, j)
      put(p[i], i, j - 1)
      put(q[k], i + 1, j)
      put(q[i], i, j)
    }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(a, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  return toCreasedNormals(g, 0.26)
}
export function heritage(parent, refresh) {
  const root = new T.Group()
  root.name = 'Heritage'
  parent.add(root)
  function add(name, g, m, p = root) {
    const obj = new T.Mesh(g, m)
    obj.name = name
    p.add(obj)
    return obj
  }
  const material = (o) => new T.MeshPhysicalMaterial(o)
  const glass = material({
    color: 0xfffcf3,
    transmission: 0.992,
    ior: 1.52,
    thickness: 0.16,
    roughness: 0.043,
    attenuationDistance: 2.8,
    attenuationColor: 0xe6f2df,
    side: T.DoubleSide,
    envMapIntensity: 1.25,
  })
  const jar = add(
    'Cristal 1712',
    cut([
      [744, 0, 0, 0],
      [744, 120, 74, 12],
      [742, 143, 83, 19],
      [737, 151, 88, 21],
      [658, 209, 110, 29],
      [654, 210, 110, 29],
      [293, 210, 110, 29],
      [289, 209, 110, 29],
      [213, 133, 84, 14],
      [210, 128, 80, 14],
      [210, 56, 52, 12],
      [203, 53, 49, 12],
      [191, 53, 49, 12],
      [191, 34, 32, 9],
      [223, 34, 32, 9],
      [227, 111, 62, 15],
      [234, 122, 68, 17],
      [293, 168, 83, 15],
      [642, 168, 83, 15],
      [661, 160, 81, 19],
      [682, 132, 73, 16],
      [686, 115, 68, 16],
      [686, 0, 0, 0],
    ]),
    glass,
  )
  // Fine deviations in reflected normals leave the cut silhouette intact.
  const normals = jar.geometry.attributes.normal,
    coords = jar.geometry.attributes.position
  for (let i = 0; i < normals.count; i++) {
    const n = new V().fromBufferAttribute(normals, i)
    n.x += 0.00064 * Math.sin(57 * coords.getY(i) + 83 * coords.getX(i))
    n.normalize()
    normals.setXYZ(i, n.x, n.y, n.z)
  }
  const crystal = glass.clone()
  crystal.thickness = 0.055
  crystal.roughness = 0.035
  crystal.envMapIntensity = 1.48
  crystal.clearcoat = 0.54
  crystal.clearcoatRoughness = 0.07
  relief(root, crystal)
  const wine = material({
    transmission: 0.88,
    color: 0xffebbb,
    attenuationColor: 0xffd783,
    attenuationDistance: 1.43,
    roughness: 0.052,
    thickness: 0.79,
    ior: 1.36,
    side: T.DoubleSide,
  })
  const liquid = add(
    'Champagne',
    cut([
      [684, 0, 0, 0],
      [684, 114, 67, 16],
      [680, 131, 72, 16],
      [660, 158, 80, 19],
      [641, 166, 81, 15],
      [320, 166, 81, 15],
      [291, 164, 80, 15],
      [287, 162, 79, 15],
      [290, 159, 77, 15],
      [292, 154, 74, 14],
      [292, 108, 51, 10],
      [292, 56, 25, 6],
      [292, 0, 0, 0],
    ]),
    wine,
  )
  const v = liquid.geometry.attributes.position,
    rest = v.array.slice()
  const gold = material({
    color: 0xc69856,
    roughness: 0.32,
    metalness: 1,
    anisotropy: 0.62,
  })
  const polished = material({ color: 0xe6bd7e, roughness: 0.16, metalness: 1 })
  const grain = new Uint8Array(256 * 512)
  let seed = 1712
  for (let i = 0; i < grain.length; i++) {
    seed = (seed * 16807) % 2147483647
    grain[i] =
      100 + (seed % 50) + Math.round(34 * Math.sin(Math.floor(i / 256) * 3.7))
  }
  const brushed = new T.DataTexture(grain, 256, 512, T.RedFormat)
  brushed.needsUpdate = true
  gold.bumpMap = brushed
  gold.bumpScale = 0.0008
  const cap = new T.Group()
  cap.name = 'Tampa 1712'
  root.add(cap)
  add(
    'Ouro acetinado',
    cut([
      [182.76, 0, 0, 0],
      [182.76, 78, 70, 29],
      [180, 81, 73, 31],
      [155, 101, 87, 42],
      [152, 103, 88, 44],
      [89, 103, 88, 44],
      [86, 101, 87, 42],
      [69, 63, 65, 16],
      [67, 59, 63, 15],
      [67, 0, 0, 0],
    ]),
    gold,
    cap,
  )
  for (const y of [89, 153])
    add(
      'Aresta polida',
      cut([
        [y + 1, 103, 88.3, 44],
        [y - 1, 103, 88.3, 44],
      ]),
      polished,
      cap,
    )
  signature(cap, 0, 1.655, 0.421, 0.00355, polished)
  const fit = mount(root, cap, 0),
    ring = fit.collar
  const paper = document.createElement('canvas')
  paper.width = 1024
  paper.height = 992
  const ctx = paper.getContext('2d'),
    map = new T.CanvasTexture(paper)
  map.colorSpace = T.SRGBColorSpace
  let volume = 100
  function print() {
    ctx.fillStyle = '#f1dfbe'
    ctx.fillRect(0, 0, 1024, 992)
    for (let i = 0; i < 65000; i++) {
      ctx.fillStyle = i % 2 ? '#88490816' : '#fff9ec60'
      ctx.fillRect(
        (i * 179) % 1024,
        (i * 41 + Math.floor(i / 1024) * 11) % 992,
        2,
        3,
      )
    }
    ctx.strokeStyle = '#ae7832'
    ctx.lineWidth = 8
    ctx.strokeRect(17, 17, 990, 958)
    ctx.lineWidth = 2
    ctx.strokeRect(30, 30, 964, 932)
    ctx.textAlign = 'center'
    ctx.fillStyle = '#162918'
    for (const [str, y, sz] of [
      ['A M I L L I', 308, 176],
      ['Nº 1712', 508, 156],
      ['EAU DE PARFUM', 690, 64],
      [volume + ' ml', 848, 84],
    ]) {
      ctx.font = '600 ' + sz + 'px "Cormorant Garamond",serif'
      ctx.fillText(str, 512, y, 872)
    }
    map.needsUpdate = true
  }
  print()
  document.fonts?.ready.then(() => {
    print()
    refresh()
  })
  const label = add(
    'Marfim',
    new T.BoxGeometry(193 / 210, 187 / 210, 0.009),
    new T.MeshStandardMaterial({ map, roughness: 0.86 }),
  )
  label.position.set(X(394.5), Y(459.5), 0.529)
  return {
    root,
    volume(ml) {
      if (ml !== volume) {
        volume = ml
        print()
      }
    },
    jar,
    cap,
    ring,
    fit,
    liquid,
    update(level, open, split, macro, press = 0) {
      fit.pose(open, split, macro, press)
      for (let j = 0; j < v.count; j++) {
        const i = 3 * j,
          x = rest[i],
          y = rest[i + 1],
          z = rest[i + 2]
        if (y < Y(319)) continue
        const dy = T.MathUtils.clamp(
          (level.a * x + level.b * z) * 0.46 +
            level.ripple * Math.sin(7 * x + level.phase),
          -0.105,
          0.105,
        )
        const rise = Math.max(0, y + dy - Y(293)) * 210
        v.setXYZ(j, x * (1 - rise * 0.0051), y + dy, z * (1 - rise * 0.004))
      }
      v.needsUpdate = true
      liquid.geometry.computeVertexNormals()
    },
  }
}
