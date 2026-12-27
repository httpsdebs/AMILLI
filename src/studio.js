import { heritage } from './heritage'
import { coffret } from './coffret'
import markUrl from '../public/mark.svg?inline'
import wordUrl from '../public/wordmark.svg?inline'
import { surface } from './optics'
import * as T from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { lily } from './flower'
export function studio(canvas, refresh = () => {}, backend) {
  const renderer =
      backend ?? new T.WebGLRenderer({ canvas, alpha: true, antialias: false }),
    scene = new T.Scene(),
    camera = new T.PerspectiveCamera(32, 1, 0.1, 50)
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.85
  renderer.transmissionResolutionScale = 0.72
  let env
  if (!backend) {
    const pm = new T.PMREMGenerator(renderer),
      room = new RoomEnvironment()
    env = pm.fromScene(room, 0.03)
    scene.environment = env.texture
    room.dispose()
    pm.dispose()
  }
  const light = new T.DirectionalLight(0xffebbd, 3),
    flower = lily(),
    body = new T.Group()
  scene.environmentIntensity = 0.51
  const rig = new T.Group()
  rig.add(body)
  scene.add(light, rig, flower.group)
  const rim = new T.DirectionalLight(0xffdf9b, 2.3),
    fill = new T.DirectionalLight(0xc9e5ff, 0.58)
  rim.position.set(3, 2, -4)
  fill.position.set(-1, 1, 4)
  scene.add(rim, fill)
  const balance = surface()
  function mat(opt) {
    return new T.MeshPhysicalMaterial(opt)
  }
  function mesh(geo, material, parent = body) {
    let m = new T.Mesh(geo, material)
    parent.add(m)
    return m
  }

  // The lit cyclorama is part of the transmission pass. Fade its perimeter into the page.
  const bg = mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      depthWrite: false,
      uniforms: {
        tone: { value: new T.Color() },
        baseRadius: { value: 0.24 },
        az: { value: 0 },
        floorY: { value: 0.16 },
      },
      vertexShader:
        'varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,.999,1.);}',
      fragmentShader: `varying vec2 coord;uniform vec3 tone;uniform float floorY,az,baseRadius;
 void main(){
 vec2 p=coord-vec2(.55,.56);
 float beam=exp(-8.*abs(p.x-p.y*.58+.16));
 float leaf=exp(-24.*abs(p.x+.21+.09*sin(8.*p.y)-.23*p.y));
 float l=(.08+.54*exp(-6.*dot(p,p))+.41*beam)*(1.-.42*leaf);
 float panel=smoothstep(.26,.29,abs(p.x-.06*sin(az)))*(1.-smoothstep(.29,.37,abs(p.x-.06*sin(az))));
 float floorLight=exp(-16.*abs(coord.y-floorY));
 float shadow=exp(-length((coord-vec2(.5,floorY))*vec2(7.,44.)));
 vec2 q=coord-vec2(.5,floorY);
 vec2 heel=abs(vec2(q.x-.06*sin(az),q.y*6.));
 float arc=abs(max(max(heel.x,heel.y*1.54),.72*(heel.x+heel.y))-.77*baseRadius);
 float caustic=exp(-65.*arc)*(1.-smoothstep(-.02,.02,q.y));
 vec3 c=(tone*l+vec3(.09,.063,.028)*floorLight+vec3(.34,.21,.07)*caustic*smoothstep(-.2,.22,q.x*sin(az+1.))+tone*panel*.24)*(1.-shadow);
 c*=1.-.83*exp(-dot(q*vec2(.82/baseRadius,105.),q*vec2(.82/baseRadius,105.)));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,
    }),
    scene,
  )
  bg.frustumCulled = false
  bg.renderOrder = -10
  const gold = mat({ color: 0xe2b566, roughness: 0.27, metalness: 1 }),
    glass = mat({
      transmission: 0.96,
      ior: 1.51,
      roughness: 0.09,
      thickness: 0.19,
      attenuationColor: 0xe5f2dc,
      attenuationDistance: 2.4,
      specularIntensity: 1,
      clearcoat: 0.32,
      side: T.DoubleSide,
    }),
    juice = mat({
      transmission: 0.92,
      ior: 1.36,
      roughness: 0.08,
      thickness: 1.6,
      attenuationDistance: 1.85,
    })
  function spin(points, material, parent) {
    return mesh(
      new T.LatheGeometry(
        points.map((p) => new T.Vector2(...p)),
        96,
      ),
      material,
      parent,
    )
  }
  const jar = spin(
    [
      [0, -1.32],
      [0.87, -1.32],
      [0.95, -1.31],
      [0.99, -1.27],
      [1, -1.21],
      [1, 0.62],
      [0.99, 0.72],
      [0.96, 0.77],
      [0.9, 0.81],
      [0.78, 0.83],
      [0.32, 0.87],
      [0.26, 0.91],
      [0.24, 1.07],
      [0.16, 1.07],
      [0.16, 0.85],
      [0.27, 0.78],
      [0.8, 0.73],
      [0.89, 0.69],
      [0.92, 0.6],
      [0.92, -1.02],
      [0.86, -1.1],
      [0, -1.1],
    ],
    glass,
  )
  jar.name = 'Coleção'
  const liquid = spin(
      [
        [0, -1.09],
        [0.84, -1.09],
        [0.91, -1.02],
        [0.91, 0.342],
        [0.9, 0.337],
        [0.88, 0.325],
        [0.62, 0.325],
        [0.31, 0.325],
        [0, 0.325],
      ],
      juice,
    ),
    original = liquid.geometry.attributes.position.array.slice()
  function cyl(r, h, y, material, parent) {
    const m = mesh(new T.CylinderGeometry(r, r, h, 80), material, parent)
    m.position.y = y
    return m
  }
  liquid.name = 'Perfume'
  const ring = cyl(0.293, 0.19, 1.02, gold),
    valve = cyl(0.174, 0.29, 1.32, gold),
    hole = cyl(0.045, 0.015, 0, mat({ color: 0x15110a }), valve)
  hole.rotation.x = Math.PI / 2
  hole.position.z = 0.174
  cyl(0.069, 0.42, 1.16, gold)
  const stem = new T.CatmullRomCurve3([
    new T.Vector3(0, 0.98, 0),
    new T.Vector3(0, 0.08, 0),
    new T.Vector3(0.045, -0.65, 0),
    new T.Vector3(0.41, -1.035, 0.12),
  ])
  mesh(
    new T.TubeGeometry(stem, 42, 0.021, 12, false),
    mat({ color: 0xffefd4, roughness: 0.26, transparent: true, opacity: 0.56 }),
  )
  cyl(
    0.083,
    0.36,
    0.72,
    mat({ color: 0xdbc8a0, roughness: 0.41, metalness: 0.65 }),
  )
  const cap = spin(
    [
      [0, 0.74],
      [0.51, 0.74],
      [0.51, 0],
      [0.58, 0],
      [0.601, 0.017],
      [0.601, 0.79],
      [0.59, 0.81],
      [0, 0.81],
    ],
    gold.clone(),
  )
  // Raised brass monogram, anchored to the cap in local coordinates.
  const burnished = mat({ color: 0x936533, roughness: 0.32, metalness: 1 })
  for (const path of [
    [
      [-0.25, 0.2],
      [0, -0.26],
      [0.25, 0.2],
    ],
    [
      [-0.18, 0.2],
      [-0.18, -0.13],
      [0, 0.14],
      [0.18, -0.13],
      [0.18, 0.2],
    ],
    [
      [-0.12, 0.05],
      [0.12, 0.05],
    ],
  ]) {
    for (let i = 1; i < path.length; i++) {
      const line = new T.LineCurve3(
        ...path.slice(i - 1, i + 1).map(([x, z]) => new T.Vector3(x, 0.811, z)),
      )
      mesh(new T.TubeGeometry(line, 1, 0.009, 8, false), burnished, cap)
    }
  }
  const thread = []
  for (let i = 0; i <= 144; i++) {
    const a = (i * Math.PI) / 24
    thread.push(
      new T.Vector3(
        0.247 * Math.sin(a),
        0.925 + i * 0.00087,
        0.247 * Math.cos(a),
      ),
    )
  }
  mesh(
    new T.TubeGeometry(new T.CatmullRomCurve3(thread), 144, 0.012, 8, false),
    gold,
  )
  for (const h of [-1.27, -1.21, 0.76]) {
    const fillet = mesh(
      new T.TorusGeometry(h === 0.76 ? 0.956 : 0.975, 0.012, 10, 96),
      glass,
    )
    fillet.rotation.x = Math.PI / 2
    fillet.position.y = h
  }
  for (const h of [0.034, 0.775]) {
    const lip = mesh(new T.TorusGeometry(0.602, 0.007, 8, 96), gold, cap)
    lip.rotation.x = Math.PI / 2
    lip.position.y = h
  }
  const nozzle = cyl(0.062, 0.019, 0, gold, valve)
  nozzle.rotation.x = Math.PI / 2
  nozzle.position.z = 0.173
  hole.position.z = 0.188
  hole.name = 'Saída'
  const lip = mesh(new T.TorusGeometry(0.047, 0.009, 12, 48), gold, valve)
  lip.position.z = 0.185
  const label = document.createElement('canvas')
  label.width = 1024
  label.height = 768
  const map = new T.CanvasTexture(label)
  map.colorSpace = T.SRGBColorSpace
  const box = coffret(rig, map, gold, refresh)
  const logo = new Image(),
    mark = new Image()
  let identity
  mark.onload = logo.onload = () => {
    if (identity) variant(...identity)
    refresh()
  }
  logo.src = wordUrl
  mark.src = markUrl
  const paper = mesh(
    new T.CylinderGeometry(1.006, 1.006, 1.02, 80, 1, true, -0.85, 1.7),
    new T.MeshStandardMaterial({ map, roughness: 0.89, emissive: 0x392715 }),
  )
  paper.position.y = -0.06
  const legacy = new T.Group()
  for (const o of [...body.children]) if (o !== valve) legacy.add(o)
  body.add(legacy)
  const jewel = heritage(body, refresh)
  const straw = mesh(
    new T.TubeGeometry(
      new T.CatmullRomCurve3([
        new T.Vector3(0, 1.3, 0),
        new T.Vector3(0.006, 0.68, 0),
        new T.Vector3(0.01, -0.72, 0),
        new T.Vector3(0.03, -1.02, 0),
      ]),
      24,
      0.014,
      10,
      false,
    ),
    mat({ transparent: true, opacity: 0.47, roughness: 0.21 }),
    jewel.root,
  )
  straw.name = 'Tubo'
  const pin = cyl(0.062, 0.31, 1.35, gold, jewel.root)
  pin.name = 'Haste'
  valve.name = 'Válvula'
  function variant(i, title) {
    legacy.visible = i !== 0
    jewel.root.visible = i === 0
    identity = [i, title]
    bg.material.uniforms.tone.value.set(
      [0x847439, 0x692337, 0x748581, 0x644329, 0xba7331][i],
    )
    const c = label.getContext('2d')
    c.fillStyle = '#f1e7d1'
    c.fillRect(0, 0, 1024, 768)
    c.strokeStyle = '#bb9554'
    c.lineWidth = 5
    c.strokeRect(20, 20, 984, 728)
    for (let j = 0; j < 18000; j++) {
      c.fillStyle = j % 2 ? '#753b1012' : '#ffffff50'
      c.fillRect(
        (j * 179) % 1024,
        (j * 41 + Math.floor(j / 1024) * 7) % 768,
        1,
        2,
      )
    }
    c.lineWidth = 1
    c.strokeRect(32, 32, 960, 704)
    c.textAlign = 'center'
    c.fillStyle = '#120a05'
    if (mark.naturalWidth) {
      c.save()
      c.filter = 'brightness(.52)'
      c.drawImage(mark, 443, 40, 138, 138)
      c.restore()
    }
    for (const [s, y, size] of [
      ['A M I L L I', 300, 124],
      [title, 505, 86],
      ['E A U   D E   P A R F U M', 657, 42],
    ]) {
      c.font = 'bold ' + size + 'px "Cormorant Garamond",serif'
      if (y === 300 && logo.naturalWidth) {
        c.save()
        c.filter = 'brightness(.28)'
        c.drawImage(logo, 189, 199, 646, 136)
        c.restore()
      } else c.fillText(s, 512, y)
    }
    map.needsUpdate = true
    glass.color.set([0xfff7df, 0x7d1235, 0xe2fbff, 0x875229, 0xffce77][i])
    glass.roughness = i === 2 ? 0.42 : 0.055
    juice.attenuationColor.set(
      [0xffda91, 0xd78e9d, 0xd6eff4, 0xbb7644, 0xffb54a][i],
    )
    juice.color.set([0xfcc466, 0x8c1833, 0xe2fbff, 0xa75414, 0xffad2b][i])
    cap.material.color.set(i === 3 ? 0x59311e : 0xe2b566)
    cap.material.metalness = i === 3 ? 0 : 1
  }
  const count = 2400,
    points = new T.BufferGeometry(),
    pos = new T.BufferAttribute(new Float32Array(count * 3), 3)
  const age = new T.BufferAttribute(new Float32Array(count), 1)
  points.setAttribute('age', age)
  points.setAttribute('position', pos)
  const mist = new T.Points(
    points,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { fade: { value: 0 } },
      vertexShader:
        'attribute float age;varying float life;void main(){life=age;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=(1.7+mod(float(gl_VertexID),6.))*(1.+age*1.45);}',
      fragmentShader:
        'varying float life;uniform float fade;void main(){if(life<=0.)discard;float f=max(0.,1.-2.*length(gl_PointCoord-.5));gl_FragColor=vec4(1.,.93,.78,fade*f*f*smoothstep(0.,.05,life)*(1.-smoothstep(.25,1.45,life)));}',
    }),
  )
  scene.add(mist)
  mist.frustumCulled = false
  let start = -5000
  const origins = Array.from({ length: count }, () => new T.Vector3()),
    born = new Uint8Array(count)
  const rays = Array.from({ length: count }, () => new T.Vector3())
  function spray() {
    start = performance.now()
    born.fill(0)
    rays.forEach((r) => {
      const phi = Math.random() * Math.PI * 2,
        spread = 0.26 * Math.sqrt(Math.random()),
        speed = 3 + Math.random() * 5
      r.set(Math.cos(phi) * spread, Math.sin(phi) * spread, 1).multiplyScalar(
        speed,
      )
    })
  }
  function draw({
    bloom = -1,
    angle = 0,
    tilt = 0,
    zoom = 1,
    lighting = 0,
    open = 0,
    split = 0,
    macro = 0,
    low = false,
    still = false,
    density = 1,
    unbox = -1,
    focusX = 0,
    focusY = 0,
  } = {}) {
    const w = Math.max(1, canvas.clientWidth),
      h = Math.max(1, canvas.clientHeight),
      d = low
        ? Math.min(0.88, 540 / Math.max(w, h))
        : Math.min(
            devicePixelRatio * density,
            1.85,
            (1550 * density) / Math.max(w, h),
          )
    if (
      canvas.width !== Math.floor(w * d) ||
      canvas.height !== Math.floor(h * d)
    ) {
      renderer.setPixelRatio(d)
      renderer.setSize(w, h, false)
    }
    camera.aspect = w / h
    camera.position.z =
      (bloom >= 0 ? 9.55 : 7.5 + split * 3.7 + open * 1.52) /
      zoom /
      Math.min(1, camera.aspect * (bloom >= 0 ? 1.04 : 1.45))
    camera.position.y =
      0.16 + macro * 1.08 + split * 0.69 + open * 0.43 * (1 - macro)
    const unpack = unbox >= 0,
      opening = unpack ? Math.min(1, unbox) : 0
    box.pose(unbox, jewel.root.visible)
    rig.rotation.y = unpack ? angle : 0
    body.position.z = unpack
      ? Math.min(1, Math.max(0, (unbox - 1) / 0.65)) * 2.6
      : 0
    camera.position.x = focusX
    camera.position.y += focusY + macro * 0.27
    if (unpack) {
      const out = Math.max(0, Math.min(1, unbox - 1))
      const close = Math.max(0, unbox - 2)
      camera.position.x =
        -1.03 * opening * (1 - out) + Math.sin(angle) * body.position.z
      camera.position.z =
        10.7 +
        1.7 * opening -
        4.7 * out -
        3.25 * close +
        Math.cos(angle) * body.position.z
      camera.position.y = 0.2 - 0.26 * close
    }
    camera.updateProjectionMatrix()
    const distance =
      camera.position.z - (unpack ? Math.cos(angle) * body.position.z : 0)
    light.intensity = bloom >= 0 ? 1.48 : 3.2
    rim.intensity = bloom >= 0 ? 1.3 : 2.7
    bg.material.uniforms.az.value = lighting
    light.position.set(
      Math.sin(lighting - 1) * 5,
      4,
      Math.cos(lighting - 1) * 5,
    )
    bg.material.uniforms.baseRadius.value =
      1.03 / (camera.aspect * distance * 0.574)
    bg.visible = bloom < 0
    bg.material.uniforms.floorY.value =
      0.5 -
      (camera.position.y + (unpack && unbox < 1.65 ? 1.64 : 1.32)) /
        (distance * 0.574)
    flower.group.visible = bloom >= 0
    body.visible = !flower.group.visible
    if (bloom >= 0) flower.update(bloom)
    body.rotation.set(
      unpack ? 0 : jewel.root.visible ? 0.012 : 0.075,
      unpack ? 0 : angle,
      tilt,
      'ZXY',
    )
    const level = balance(
      performance.now(),
      tilt,
      angle,
      still,
      unpack ? 0 : jewel.root.visible ? 0.012 : 0.075,
    )
    const v = liquid.geometry.attributes.position
    if (bloom < 0 && jewel.root.visible) jewel.update(level, open, split, macro)
    if (bloom < 0 && legacy.visible) {
      for (let j = 0; j < v.count; j++)
        if (original[j * 3 + 1] > 0.3) {
          v.setY(
            j,
            original[j * 3 + 1] +
              level.a * v.getX(j) +
              level.b * v.getZ(j) +
              level.ripple *
                Math.sin(7 * v.getX(j) + level.phase) *
                (1 - v.getZ(j) ** 2),
          )
        }
      v.needsUpdate = true
      liquid.geometry.computeVertexNormals()
    }
    cap.position.y = 0.925 + open * 0.83 + split * 1.45 + macro * 1.7
    cap.visible = macro < 0.97
    ring.position.y = 0.981 + split * 0.36
    const t = (performance.now() - start) / 1000
    valve.position.y =
      (jewel.root.visible ? 1.534 : 1.32) +
      split * 0.69 -
      0.085 *
        Math.min(1, t / 0.075) *
        Math.max(0, 1 - (Math.max(0, t - 0.12) / 0.23) ** 2)
    mist.visible = t >= 0.07 && t < 1.6 && body.visible && macro > 0.5
    if (mist.visible) {
      const nozzlePos = hole.getWorldPosition(new T.Vector3()),
        orientation = valve.getWorldQuaternion(new T.Quaternion())
      points.setDrawRange(0, low ? 700 : count)
      mist.material.uniforms.fade.value = 0.55 * (1 - t / 1.6)
      for (let i = 0; i < points.drawRange.count; i++) {
        const r = rays[i],
          k = Math.max(0, t - 0.07 - ((i % 131) / 131) * 0.19),
          s = 1 - Math.exp(-k),
          origin = origins[i]
        if (k > 0 && !born[i]) {
          born[i] = 1
          origin.copy(nozzlePos)
          r.applyQuaternion(orientation)
        }
        age.setX(i, k)
        pos.setXYZ(
          i,
          origin.x + r.x * s,
          origin.y + r.y * s - 0.23 * k * k + k * 0.11 * Math.sin(i + k * 5),
          origin.z + r.z * s,
        )
      }
      age.needsUpdate = true
      pos.needsUpdate = true
    }
    renderer.render(scene, camera)
    return (macro > 0.5 && t < 1.6) || level.active
  }
  return {
    draw,
    variant,
    spray,
    dispose() {
      scene.traverse((o) => {
        o.geometry?.dispose()
        o.material?.map?.dispose()
        o.material?.bumpMap?.dispose()
        o.material?.dispose()
      })
      jewel.cap.children[0].material.bumpMap.dispose()
      box.grain.dispose()
      env?.dispose()
      renderer.dispose()
    },
  }
}
