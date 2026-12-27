import { fabrics } from 'virtual:amilli'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export function coffret(parent, label, gold, refresh) {
  const shell = new T.Group(),
    door = new T.Group()
  parent.add(shell)
  shell.add(door)
  door.position.set(-1.22, 0.2, 1.19)
  const board = new T.MeshStandardMaterial({ color: 0x123426, roughness: 0.84 })
  const velvet = new T.MeshStandardMaterial({
    color: 0x11251c,
    roughness: 0.67,
  })
  const foil = document.createElement('canvas')
  foil.width = 768
  foil.height = 576
  const ink = foil.getContext('2d')
  ink.fillStyle = '#132e22'
  ink.fillRect(0, 0, 768, 576)
  ink.fillStyle = '#e3bf77'
  ink.textAlign = 'center'
  ink.font = '196px serif'
  ink.fillText('A', 350, 299)
  ink.font = '142px serif'
  ink.fillText('M', 427, 299)
  ink.font = '53px serif'
  ink.fillText('A M I L L I', 384, 431)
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
  slab(shell, board, 0, 0.2, -1.14, 2.5, 3.68, 0.13)
  for (const sign of [-1, 1]) {
    slab(shell, board, sign * 1.19, 0.2, 0, 0.12, 3.68, 2.28)
    slab(shell, board, 0, 0.2 + sign * 1.78, 0, 2.3, 0.12, 2.28)
    slab(shell, velvet, sign * 1.065, 0.2, -0.22, 0.12, 3.28, 1.58)
    slab(shell, velvet, sign * 0.79, 1.54, -0.35, 0.46, 0.72, 1.35)
    slab(shell, gold, sign * 1.19, 0.2, 1.145, 0.024, 3.54, 0.014)
  }
  slab(shell, velvet, 0, -1.414, 0, 2.24, 0.18, 2.14)
  slab(door, board, 1.22, 0, 0, 2.5, 3.68, 0.11)
  slab(door, gold, 1.22, 0, 0.059, 1.78, 1.35, 0.012)
  slab(door, paper, 1.22, 0, 0.072, 1.74, 1.31, 0.02)
  const inserts = []
  for (const sign of [-1, 1]) {
    inserts.push(slab(shell, velvet, sign * 0.79, 1.33, 0.37, 0.45, 0.76, 0.55))
    const bolster = slab(
      shell,
      velvet,
      sign * 0.93,
      -1.21,
      -0.05,
      0.22,
      0.4,
      1.28,
    )
    bolster.rotation.z = sign * 0.59
    inserts.push(bolster)
    const hinge = new T.Mesh(
      new T.CylinderGeometry(0.042, 0.042, 0.32, 24),
      gold,
    )
    hinge.position.set(-1.22, sign * 1.17 + 0.2, 1.19)
    shell.add(hinge)
  }
  inserts.push(slab(shell, velvet, 0, 0.2, -0.843, 2.12, 3.3, 0.59))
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
  c.fillText('A memória de um jardim', 300, 225)
  c.fillText('antes de amanhecer.', 300, 266)
  const map = new T.CanvasTexture(card)
  map.colorSpace = T.SRGBColorSpace
  slab(
    door,
    new T.MeshStandardMaterial({ map }),
    1.22,
    0.2,
    -0.083,
    1.95,
    1.3,
    0.042,
  )
  slab(door, board, 1.22, -0.84, -0.106, 2.25, 1.04, 0.06)
  slab(door, gold, 1.22, -0.32, -0.108, 2.25, 0.025, 0.065)
  return {
    grain,
    pose(step, heritage = false) {
      velvet.color
        .set(0x183326)
        .multiplyScalar(0.32 + 0.68 * Math.max(0, Math.min(1, step)))
      for (const m of inserts) m.visible = heritage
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
