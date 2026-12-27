import { heritage } from './heritage'
import { coffret } from './coffret'
import { flacon } from './flacons'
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
    flower = lily(document.querySelector?.('#hero')),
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
  const gold = mat({ color: 0xe2b566, roughness: 0.27, metalness: 1 })
  function cyl(r, h, y, material, parent) {
    const m = mesh(new T.CylinderGeometry(r, r, h, 64), material, parent)
    m.position.y = y
    return m
  }
  const valve = cyl(0.174, 0.29, 1.534, gold)
  const hole = cyl(0.045, 0.015, 0, mat({ color: 0x15110a }), valve)
  hole.rotation.x = Math.PI / 2
  const nozzle = cyl(0.062, 0.019, 0, gold, valve)
  nozzle.rotation.x = Math.PI / 2
  nozzle.position.z = 0.173
  hole.position.z = 0.188
  hole.name = 'Saída'
  const lip = mesh(new T.TorusGeometry(0.047, 0.009, 12, 48), gold, valve)
  lip.position.z = 0.185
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
  const models = [jewel],
    cases = []
  let active = 0,
    box
  function variant(i) {
    const model = (models[i] ??= flacon(body, i))
    for (const candidate of models)
      if (candidate) candidate.root.visible = candidate === model
    if (box) box.pose(-1)
    box = cases[i] ??= coffret(rig, i, gold, refresh, model.root)
    box.pose(-1)
    active = i
    valve.position.x = model.neckX || 0
    valve.scale.setScalar([1, 0.62, 0.67, 0.84, 0.7][i])
    bg.material.uniforms.tone.value.set(
      [0x847439, 0x762039, 0x8ba0a4, 0x754722, 0xc88c44][i],
    )
  }
  variant(0)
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
    bud,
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
        ? Math.min(1, (bloom >= 0 ? 920 : 540) / Math.max(w, h))
        : Math.min(
            Math.max(bloom < 0 && !low ? 1.13 : 0, devicePixelRatio * density),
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
    box.pose(unbox, true)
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
        -box.width * 0.415 * opening * (1 - out) +
        Math.sin(angle) * body.position.z
      camera.position.z =
        10.7 +
        1.62 * open +
        (1.7 + (box.width - 2.5) * 4) * opening -
        (4.7 + (box.width - 2.5) * 4) * out -
        3.25 * close +
        Math.cos(angle) * body.position.z
      camera.position.y =
        0.2 + 0.416 * open - [0.2, 0.26, 0.2, 0.3, 0.3][active] * close
    }
    camera.updateProjectionMatrix()
    const distance =
      camera.position.z - (unpack ? Math.cos(angle) * body.position.z : 0)
    light.intensity = bloom >= 0 ? 1.32 : 3.2
    rim.intensity = bloom >= 0 ? 0.95 : 2.7
    bg.material.uniforms.az.value = lighting
    light.position.set(
      bloom >= 0 ? 3.8 : Math.sin(lighting - 1) * 5,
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
    if (bloom >= 0) {
      flower.update(bloom)
      if (bud) {
        // Derive scale in world units from the current perspective frustum.
        const height =
          2 * distance * Math.tan(T.MathUtils.degToRad(camera.fov / 2))
        const opening = T.MathUtils.smoothstep(bloom, 0, 1)
        const rest = 1 - opening
        flower.group.scale.setScalar(
          ((rest * height * bud.span) / 1.9 + opening) *
            (1 - 0.12 * Math.sin(Math.PI * bloom)),
        )
        flower.group.position.set(
          (bud.x - 0.5) * height * camera.aspect * rest,
          camera.position.y + (0.5 - bud.y) * height * rest - 0.09 * opening,
          0,
        )
      }
    }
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
    if (bloom < 0) models[active].update(level, open, split, macro)
    const t = (performance.now() - start) / 1000
    valve.position.y =
      (models[active].neckY ?? 1.534) +
      split * 0.69 -
      0.085 *
        Math.min(1, t / 0.075) *
        Math.max(0, 1 - (Math.max(0, t - 0.12) / 0.23) ** 2)
    const spraying = !still && (macro > 0.5 || (unpack && open > 0.01))
    mist.visible = t >= 0.07 && t < 1.6 && body.visible && spraying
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
    return (spraying && t < 1.6) || level.active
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
      for (const item of cases) item?.grain.dispose()
      flower.dispose()
      env?.dispose()
      renderer.dispose()
    },
  }
}
