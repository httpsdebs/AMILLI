import {strokes} from './monogram'
import { fabrics } from 'virtual:amilli'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

import { names, colors, lines } from './data'
// Vertical spans of the actual triangles, including the stopper and bevels.
// Sample along each edge so long planar faces also contribute to the recess.
function tray(root, width) {
  const n = 152,
    low = -1.39,
    step = 3.34 / n
  const spans = Array.from({ length: n + 1 }, () => [Infinity, -Infinity])
  const point = new T.Vector3()
  root.updateWorldMatrix(true, true)
  const inverse = root.matrixWorld.clone().invert()
  root.traverse((o) => {
    if (!o.isMesh) return
    const mat = inverse.clone().multiply(o.matrixWorld),
      g = o.geometry
    const vertices = g.attributes.position
    const pts = Array.from({ length: vertices.count }, (_, k) =>
      point.fromBufferAttribute(vertices, k).applyMatrix4(mat).clone(),
    )
    const index = (k) => pts[g.index ? g.index.getX(k) : k]
    for (let k = 0; k < (g.index?.count || pts.length); k++) {
      const a = index(k),
        b = index(k % 3 === 2 ? k - 2 : k + 1)
      const count = Math.max(1, Math.ceil(Math.abs(a.y - b.y) / step))
      for (let j = 0; j <= count; j++) {
        point.lerpVectors(a, b, j / count)
        const r = Math.round((point.y - low) / step)
        for (let l = r - 2; l <= r + 2; l++)
          if (spans[l]) {
            spans[l][0] = Math.min(point.x - 0.048, spans[l][0])
            spans[l][1] = Math.max(point.x + 0.048, spans[l][1])
          }
      }
    }
  })
  const border = width / 2 - 0.126
  const outside = new T.Shape(
    [
      [-border, -1.5],
      [-border, 1.911],
      [border, 1.911],
      [border, -1.5],
    ].map((p) => new T.Vector2(...p)),
  )
  const pairs = spans.flatMap(([x, X], j) =>
    x <= X
      ? [[new T.Vector2(x, low + step * j), new T.Vector2(X, low + step * j)]]
      : [],
  )
  outside.holes.push(
    new T.Path([
      ...pairs.map((p) => p[1]),
      ...pairs.reverse().map((p) => p[0]),
    ]),
  )
  return new T.ExtrudeGeometry(outside, { depth: 0.77, bevelEnabled: false })
}
export function coffret(parent, i, gold, refresh, root) {
  const width = [2.5, 2.82, 2.57, 3.14, 3.04][i],
    w = width / 2
  const color = i ? colors[i] : '#123426'
  const shell = new T.Group(),
    door = new T.Group()
  parent.add(shell)
  shell.add(door)
  door.position.set(0.03 - w, 0.2, 1.19)
  const board = new T.MeshStandardMaterial({ color: color, roughness: 0.84 })
  const velvet = new T.MeshStandardMaterial({
    color: 0x11251c,
    roughness: 0.67,
  })
  const foil = document.createElement('canvas')
  foil.width = 768
  foil.height = 576
  const ink = foil.getContext('2d')
  ink.fillStyle = color
  ink.fillRect(0, 0, 768, 576)
  ink.fillStyle = '#e3bf77'
  ink.textAlign = 'center'
  if(typeof Path2D!=='undefined'){
    ink.save()
    ink.translate(250,88)
    ink.scale(3.75,3.75)
    ink.strokeStyle=ink.fillStyle
    for(const [i,path] of strokes.entries()){
      ink.lineWidth=i===2?.75:1.3
      ink.stroke(new Path2D(path))
      if(i===1)ink.fill(new Path2D(path))
    }
    ink.restore()
  }
  ink.font = '53px serif'
  ink.fillText('A M I L L I', 384, 410)
  ink.font = '39px serif'
  ink.fillText(names[i].toUpperCase(), 384, 487)
  const stamp = new T.CanvasTexture(foil)
  stamp.colorSpace = T.SRGBColorSpace
  const paper = new T.MeshStandardMaterial({
    map: stamp,
    roughness: 0.4,
    metalness: 0.48,
  })
  const bytes = new Uint8Array(256 * 256)
  let seed = 1712
  for (let i = 0; i < bytes.length; i++)
    bytes[i] = (seed = (seed * 16807) % 2147483647) % 256
  const grain = new T.DataTexture(bytes, 256, 256, T.RedFormat)
  grain.needsUpdate = true
  board.bumpMap = grain
  board.bumpScale = 0.006
  for (const [key, material] of Object.entries({
    papel: board,
    tecido: velvet,
  })) {
    if (!fabrics[key]) continue
    material.bumpMap = new T.TextureLoader().load(fabrics[key], refresh)
    material.bumpScale = 0.03
  }
  function slab(group, material, x, y, z, w, h, d) {
    const m = new T.Mesh(
      new RoundedBoxGeometry(w, h, d, 2, Math.min(0.035, d / 3)),
      material,
    )
    group.add(m)
    m.position.set(x, y, z)
    return m
  }
  slab(shell, board, 0, 0.2, -1.14, width, 3.68, 0.13)
  slab(shell, velvet, 0, 0.2, -0.844, width - 0.24, 3.41, 0.46)
  const pad = new T.Mesh(tray(root, width), velvet)
  pad.position.z = -0.61
  pad.name = 'Berço ' + names[i]
  shell.add(pad)
  for (const sign of [-1, 1]) {
    slab(shell, board, sign * (w - 0.06), 0.2, 0, 0.12, 3.68, 2.28)
    slab(shell, board, 0, 0.2 + sign * 1.78, 0, width - 0.22, 0.12, 2.28)
    slab(shell, gold, sign * (w - 0.06), 0.2, 1.145, 0.024, 3.54, 0.014)
    const hinge = new T.Mesh(
      new T.CylinderGeometry(0.042, 0.042, 0.32, 24),
      gold,
    )
    hinge.position.set(0.03 - w, sign * 1.17 + 0.2, 1.19)
    shell.add(hinge)
  }
  slab(door, board, w - 0.03, 0, 0, width, 3.68, 0.11)
  slab(door, gold, w - 0.03, 0, 0.059, 1.78, 1.35, 0.012)
  slab(door, paper, w - 0.03, 0, 0.072, 1.74, 1.31, 0.02)
  const card = document.createElement('canvas')
  card.width = 600
  card.height = 400
  const c = card.getContext('2d')
  c.fillStyle = '#f2e5cc'
  c.fillRect(0, 0, 600, 400)
  c.textAlign = 'center'
  c.fillStyle = '#28392c'
  c.font = '44px serif'
  c.fillText('A M I L L I', 300, 133)
  c.font = 'italic 29px serif'
  const text = lines[i],
    cut = text.indexOf(' ', Math.floor(text.length * 0.39))
  c.fillText(i ? text.slice(0, cut) : 'A memória de um jardim', 300, 225, 530)
  c.fillText(i ? text.slice(cut + 1) : 'antes de amanhecer.', 300, 266, 530)
  const map = new T.CanvasTexture(card)
  map.colorSpace = T.SRGBColorSpace
  slab(
    door,
    new T.MeshStandardMaterial({ map }),
    w - 0.03,
    0.2,
    -0.083,
    1.95,
    1.3,
    0.042,
  )
  slab(door, board, w - 0.03, -0.84, -0.106, width - 0.25, 1.04, 0.06)
  slab(door, gold, w - 0.03, -0.32, -0.108, width - 0.25, 0.025, 0.065)
  return {
    width,
    grain,
    pose(step) {
      velvet.color
        .set(color)
        .multiplyScalar(0.32 + 0.68 * Math.max(0, Math.min(1, step)))

      shell.visible = step >= 0
      if (!shell.visible) {
        shell.position.x = 0
        return
      }
      const u = Math.min(1, step)
      door.rotation.y = -2.66 * u
      shell.position.x = -6 * Math.min(1, Math.max(0, step - 1.65) / 0.35)
      if (step >= 2) shell.visible = false
    },
  }
}
