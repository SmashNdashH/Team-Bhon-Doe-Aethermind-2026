import { useEffect, useRef } from 'react'
import * as THREE from 'three'

// Three.js take on the "Silicon City" demo, locked to the Dhaka Guard palette.
// Same story as ShieldGridScene: emerald packets (safe transactions) reach the
// Sabdhan core, crimson packets (scams) are stopped at the shield dome.
// Code-split: only downloaded when the page is opened with ?hero=3d.
const SHIELD_R = 10
const CORE_R = 4.6 // safe packets stop at the core package edge
const MAX_PACKETS = 80
const EMERALD = new THREE.Color('#10B981')
const CRIMSON = new THREE.Color('#EF4444')
const AMBER = new THREE.Color('#F59E0B')
const LED_EMERALD = new THREE.Color('#34D399')

const hash = (x, z) => {
  const n = Math.sin(x * 127.1 + z * 311.7) * 43758.5453
  return n - Math.floor(n)
}

// Manhattan bus routes from the west edge, rotated to all four sides.
const BASES = [
  [[-44, -1.6], [0, -1.6]],
  [[-44, 0], [0, 0]],
  [[-44, 1.6], [0, 1.6]],
  [[-44, -16], [0, -16], [0, 0]],
  [[-44, 16], [0, 16], [0, 0]],
]
const PATHS = []
for (let r = 0; r < 4; r++) {
  for (const base of BASES) {
    let pts = base
    for (let i = 0; i < r; i++) pts = pts.map(([x, z]) => [-z, x])
    const cum = [0]
    for (let i = 1; i < pts.length; i++) {
      cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
    }
    PATHS.push({ pts, cum, len: cum[cum.length - 1] })
  }
}

function pointAt({ pts, cum }, d) {
  let i = 1
  while (i < cum.length - 1 && cum[i] < d) i++
  const f = (d - cum[i - 1]) / (cum[i] - cum[i - 1])
  const dx = pts[i][0] - pts[i - 1][0]
  const dz = pts[i][1] - pts[i - 1][1]
  return [pts[i - 1][0] + dx * f, pts[i - 1][1] + dz * f, Math.atan2(dx, dz)]
}

const onBus = (x, z) => {
  const ax = Math.abs(x)
  const az = Math.abs(z)
  return ax < 3.6 || az < 3.6 || Math.abs(ax - 16) < 2.4 || Math.abs(az - 16) < 2.4
}

function shieldTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')
  g.scale(4, 4)
  const shield = new Path2D('M16 4L6 8.5v7.2c0 6.1 4.2 11.7 10 13.3 5.8-1.6 10-7.2 10-13.3V8.5L16 4z')
  g.fillStyle = 'rgba(7,17,14,0.9)'
  g.fill(shield)
  g.fillStyle = 'rgba(16,185,129,0.25)'
  g.fill(shield)
  g.lineWidth = 1.6
  g.strokeStyle = '#10B981'
  g.stroke(shield)
  g.lineWidth = 2.4
  g.lineCap = 'round'
  g.lineJoin = 'round'
  g.strokeStyle = '#E2136E'
  g.stroke(new Path2D('M12.5 16.2l2.3 2.3 4.8-5'))
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export default function SiliconShieldScene({ waveRef }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
    renderer.toneMapping = THREE.ACESFilmicToneMapping

    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2('#07110E', 0.014)
    const camera = new THREE.PerspectiveCamera(30, 1, 1, 220)
    camera.position.set(44, 40, 44)
    camera.lookAt(0, 2, 0)

    scene.add(new THREE.HemisphereLight('#7dd3fc', '#052e16', 1.8))
    const sun = new THREE.DirectionalLight('#fef3c7', 1.8)
    sun.position.set(28, 42, 24)
    scene.add(sun)
    const coreLight = new THREE.PointLight('#10B981', 40, 50, 1)
    coreLight.position.set(0, 7, 0)
    scene.add(coreLight)

    const dummy = new THREE.Object3D()
    const add = (geo, mat, y = 0) => {
      const m = new THREE.Mesh(geo, mat)
      m.position.y = y
      scene.add(m)
      return m
    }
    const glowMat = (color, opacity) =>
      new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })

    // Board
    add(new THREE.PlaneGeometry(96, 96).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#072216', roughness: 0.75, metalness: 0.2 }))
    const grid = new THREE.GridHelper(96, 48, '#0e3c28', '#0e3c28')
    grid.position.y = 0.02
    scene.add(grid)

    // Copper bus traces
    const segs = []
    for (const p of PATHS) {
      for (let i = 1; i < p.pts.length; i++) segs.push([p.pts[i - 1], p.pts[i]])
    }
    const traceInst = new THREE.InstancedMesh(
      new THREE.BoxGeometry(1, 0.08, 1),
      new THREE.MeshStandardMaterial({ color: '#d99a26', emissive: '#d99a26', emissiveIntensity: 0.25, roughness: 0.35, metalness: 0.8 }),
      segs.length,
    )
    segs.forEach(([[x0, z0], [x1, z1]], i) => {
      dummy.position.set((x0 + x1) / 2, 0.05, (z0 + z1) / 2)
      dummy.scale.set(Math.abs(x1 - x0) + 0.5, 1, Math.abs(z1 - z0) + 0.5)
      dummy.updateMatrix()
      traceInst.setMatrixAt(i, dummy.matrix)
    })
    scene.add(traceInst)

    // City: IC towers with LED tops, plus capacitor cylinders
    const ics = []
    const caps = []
    for (let x = -40; x <= 40; x += 4) {
      for (let z = -40; z <= 40; z += 4) {
        if ((Math.abs(x) < 12 && Math.abs(z) < 12) || onBus(x, z)) continue
        const r = hash(x, z)
        const near = Math.max(0, 1 - Math.hypot(x, z) / 40)
        if (r < 0.45) {
          ics.push({ x, z, w: 2.4 + hash(x + 3, z) * 1.1, d: 2.4 + hash(x, z + 7) * 1.1, h: 1.6 + hash(x * 2, z * 2) * 4 + near * 5, glow: 0, amber: hash(x + 1, z + 1) > 0.8, phase: hash(x, z + 3) * 6.28 })
        } else if (r < 0.65) {
          caps.push({ x, z, rad: 0.65 + hash(x + 9, z) * 0.5, h: 2.2 + hash(x, z + 11) * 3.5 })
        }
      }
    }
    const icInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: '#11181c', roughness: 0.42, metalness: 0.35 }), ics.length)
    const ledInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.16, 1), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), ics.length)
    scene.add(icInst, ledInst)
    const capInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 12), new THREE.MeshStandardMaterial({ color: '#0c2330', roughness: 0.32, metalness: 0.72 }), caps.length)
    caps.forEach((c, i) => {
      dummy.position.set(c.x, c.h / 2, c.z)
      dummy.scale.set(c.rad, c.h, c.rad)
      dummy.updateMatrix()
      capInst.setMatrixAt(i, dummy.matrix)
    })
    scene.add(capInst)

    const ledColor = new THREE.Color()
    function updateCity(time) {
      ics.forEach((c, i) => {
        const h = c.h + c.glow * 2.2
        dummy.position.set(c.x, h / 2, c.z)
        dummy.scale.set(c.w, h, c.d)
        dummy.updateMatrix()
        icInst.setMatrixAt(i, dummy.matrix)
        dummy.position.y = h + 0.08
        dummy.scale.set(c.w * 0.45, 1, c.d * 0.45)
        dummy.updateMatrix()
        ledInst.setMatrixAt(i, dummy.matrix)
        const blink = Math.max(0, Math.sin(time * 0.9 + c.phase)) ** 12
        ledColor.copy(c.amber ? AMBER : LED_EMERALD).multiplyScalar(0.25 + blink * 0.75 + c.glow * 1.2)
        ledInst.setColorAt(i, ledColor)
      })
      icInst.instanceMatrix.needsUpdate = true
      ledInst.instanceMatrix.needsUpdate = true
      ledInst.instanceColor.needsUpdate = true
    }

    // Sabdhan core: tiered package, glowing die, heat-sink fins
    const pkgMat = new THREE.MeshStandardMaterial({ color: '#11181c', roughness: 0.35, metalness: 0.45 })
    add(new THREE.BoxGeometry(9, 1.4, 9), pkgMat, 0.7)
    add(new THREE.BoxGeometry(6.6, 1.4, 6.6), pkgMat, 2.1)
    const dieMat = new THREE.MeshStandardMaterial({ color: '#10B981', emissive: '#10B981', emissiveIntensity: 1.4, roughness: 0.15, metalness: 0.8 })
    add(new THREE.BoxGeometry(4, 1.8, 4), dieMat, 3.7)
    const finInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.22, 2.2, 1.6), new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.28, metalness: 0.85 }), 20)
    for (let i = 0; i < 10; i++) {
      const o = -3 + (i / 9) * 6
      dummy.position.set(o, 3.9, -2.7)
      dummy.scale.set(1, 1, 1)
      dummy.updateMatrix()
      finInst.setMatrixAt(i, dummy.matrix)
      dummy.position.z = 2.7
      dummy.updateMatrix()
      finInst.setMatrixAt(i + 10, dummy.matrix)
    }
    scene.add(finInst)

    const emblem = new THREE.Sprite(new THREE.SpriteMaterial({ map: shieldTexture(), transparent: true, depthWrite: false, fog: false }))
    emblem.scale.set(4.2, 4.2, 1)
    scene.add(emblem)
    const beam = add(new THREE.CylinderGeometry(0.12, 0.12, 4, 8, 1, true), glowMat(EMERALD, 0.5), 6.6)

    // Shield dome + base ring + rotating scan arc
    add(new THREE.SphereGeometry(SHIELD_R, 32, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: EMERALD, wireframe: true, transparent: true, opacity: 0.1, depthWrite: false }))
    const ringMat = glowMat(EMERALD.clone(), 0.6)
    add(new THREE.RingGeometry(SHIELD_R - 0.2, SHIELD_R + 0.2, 96).rotateX(-Math.PI / 2), ringMat, 0.15)
    const scan = add(new THREE.RingGeometry(SHIELD_R - 0.35, SHIELD_R + 0.35, 48, 1, 0, Math.PI / 3).rotateX(-Math.PI / 2), glowMat(EMERALD, 0.8), 0.18)

    // Packets (one InstancedMesh) and scam-block bursts (small ring pool)
    const packetInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, 0.3, 1.6), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), MAX_PACKETS)
    packetInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    scene.add(packetInst)
    const bursts = Array.from({ length: 10 }, () => {
      const m = add(new THREE.RingGeometry(0.6, 1, 32).rotateX(-Math.PI / 2), glowMat(CRIMSON, 0), 0.3)
      m.userData.age = 1
      return m
    })

    const packets = []
    let spawnIn = 0
    let flash = 0
    let coreFlash = 0
    const makePacket = (scam, delay = 0) => {
      const path = PATHS[Math.floor(Math.random() * PATHS.length)]
      return { path, scam, d: -delay, v: 9 + Math.random() * 5, end: path.len - (scam ? SHIELD_R : CORE_R) }
    }
    waveRef.current = () => {
      for (let i = 0; i < 8; i++) packets.push(makePacket(true, i * 2))
    }

    const raycaster = new THREE.Raycaster()
    const floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
    const hit = new THREE.Vector3()
    let pointer = null
    const ndc = new THREE.Vector2()
    const onMove = (e) => {
      const r = canvas.getBoundingClientRect()
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
        pointer = null
        return
      }
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
      raycaster.setFromCamera(ndc, camera)
      pointer = raycaster.ray.intersectPlane(floor, hit) ? [hit.x, hit.z] : null
    }

    const packetColor = new THREE.Color()
    function step(dt, time) {
      spawnIn -= dt
      if (spawnIn <= 0 && packets.length < MAX_PACKETS) {
        spawnIn = 0.1 + Math.random() * 0.12
        packets.push(makePacket(Math.random() < 0.22))
      }
      for (let i = packets.length - 1; i >= 0; i--) {
        const p = packets[i]
        p.d += p.v * dt
        if (p.d < p.end) continue
        if (p.scam) {
          const b = bursts.find((m) => m.userData.age >= 1)
          if (b) {
            const [x, z] = pointAt(p.path, p.end)
            b.position.set(x, 0.3, z)
            b.userData.age = 0
          }
          flash = 1
        } else {
          coreFlash = 1
        }
        packets.splice(i, 1)
      }
      for (let i = 0; i < MAX_PACKETS; i++) {
        const p = packets[i]
        if (!p || p.d < 0) {
          dummy.scale.set(0, 0, 0)
        } else {
          const [x, z, rot] = pointAt(p.path, p.d)
          dummy.position.set(x, 0.35, z)
          dummy.rotation.set(0, rot, 0)
          dummy.scale.set(1, 1, 1)
          packetColor.copy(p.scam ? CRIMSON : EMERALD).multiplyScalar(1.6)
          packetInst.setColorAt(i, packetColor)
        }
        dummy.updateMatrix()
        packetInst.setMatrixAt(i, dummy.matrix)
      }
      dummy.rotation.set(0, 0, 0)
      packetInst.instanceMatrix.needsUpdate = true
      if (packetInst.instanceColor) packetInst.instanceColor.needsUpdate = true

      for (const b of bursts) {
        if (b.userData.age >= 1) continue
        b.userData.age = Math.min(1, b.userData.age + dt / 0.7)
        b.scale.setScalar(1 + b.userData.age * 3)
        b.material.opacity = 1 - b.userData.age
      }
      for (const c of ics) {
        const target = pointer ? Math.max(0, 1 - Math.hypot(c.x - pointer[0], c.z - pointer[1]) / 12) : 0
        c.glow += (target - c.glow) * Math.min(1, dt * 6)
      }
      flash = Math.max(0, flash - dt * 2.5)
      coreFlash = Math.max(0, coreFlash - dt * 3)

      ringMat.color.copy(EMERALD).lerp(CRIMSON, flash)
      ringMat.opacity = 0.6 + flash * 0.4
      dieMat.emissiveIntensity = 1.4 + coreFlash * 1.2
      scan.rotation.y = -time * 0.8
      emblem.position.set(0, 10.4 + Math.sin(time * 1.6) * 0.3, 0)
      beam.material.opacity = 0.35 + coreFlash * 0.4
      camera.position.set(44 + Math.sin(time * 0.15) * 3, 40, 44 + Math.cos(time * 0.15) * 3)
      camera.lookAt(0, 2, 0)
      updateCity(time)
    }

    const ro = new ResizeObserver(() => {
      const { width: w, height: h } = canvas.getBoundingClientRect()
      if (!w || !h) return
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      // Push the core right of the hero text on wide screens, below it on phones.
      const wide = w >= 768
      camera.setViewOffset(w, h, wide ? -w * 0.2 : 0, wide ? -h * 0.1 : -h * 0.26, w, h)
      camera.fov = wide ? 19 : 30
      camera.updateProjectionMatrix()
      if (reduced) renderer.render(scene, camera)
    })

    let raf = 0
    let last = 0
    let time = 0
    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      time += dt
      step(dt, time)
      renderer.render(scene, camera)
      raf = requestAnimationFrame(loop)
    }
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf)
      if (entry.isIntersecting && !reduced) {
        last = performance.now()
        raf = requestAnimationFrame(loop)
      }
    })

    for (let i = 0; i < 240; i++) step(1 / 30, (time += 1 / 30)) // start mid-flow
    ro.observe(canvas)
    io.observe(canvas)
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      waveRef.current = null
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      window.removeEventListener('pointermove', onMove)
      scene.traverse((o) => {
        o.geometry?.dispose()
        o.material?.map?.dispose()
        o.material?.dispose()
      })
      renderer.dispose()
    }
  }, [waveRef])

  return <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 w-full h-full" />
}
