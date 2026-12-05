import { useEffect, useRef } from 'react'

// Decorative isometric "MFS network" behind the hero text. Emerald packets
// (safe transactions) run along the bus traces into the Sabdhan core; crimson
// packets (scams) are stopped at the shield ring. Plain canvas 2D, all mock.
const N = 13 // board cells per side
const C = 6 // centre cell, where the Sabdhan core sits
const LANES = [C - 4, C, C + 4]
const SHIELD_R = 1.8 // shield ring radius, in cells
const EMERALD = '16,185,129'
const CRIMSON = '239,68,68'
const SHIELD_PATH = new Path2D('M16 4L6 8.5v7.2c0 6.1 4.2 11.7 10 13.3 5.8-1.6 10-7.2 10-13.3V8.5L16 4z')
const CHECK_PATH = new Path2D('M12.5 16.2l2.3 2.3 4.8-5')

// 12 bus routes: 3 lanes from each board edge, rotated about the core.
const PATHS = []
const BUS = new Set()
for (let r = 0; r < 4; r++) {
  for (const lane of LANES) {
    let pts = lane === C ? [[0, C], [C, C]] : [[0, lane], [C, lane], [C, C]]
    for (let i = 0; i < r; i++) pts = pts.map(([x, y]) => [2 * C - y, x])
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1]
      const [x1, y1] = pts[i]
      const n = Math.abs(x1 - x0) + Math.abs(y1 - y0)
      for (let k = 0; k <= n; k++) {
        BUS.add(`${x0 + Math.sign(x1 - x0) * k},${y0 + Math.sign(y1 - y0) * k}`)
      }
    }
    pts = pts.map(([x, y]) => [x + 0.5, y + 0.5])
    const cum = [0]
    for (let i = 1; i < pts.length; i++) {
      cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
    }
    PATHS.push({ pts, cum, len: cum[cum.length - 1] })
  }
}

// Stable pseudo-random so the skyline looks the same on every load.
const hash = (x, y) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return s - Math.floor(s)
}

const TOWERS = []
for (let x = 0; x < N; x++) {
  for (let y = 0; y < N; y++) {
    const d = Math.hypot(x - C, y - C)
    if (BUS.has(`${x},${y}`) || d < SHIELD_R + 0.9 || hash(x, y) > 0.78) continue
    TOWERS.push({
      kind: 0,
      x: x + 0.5,
      y: y + 0.5,
      k: x + y + 1,
      h: 0.35 + hash(y, x) * 1.1 + Math.max(0, 1 - d / 8) * 1.3,
      s: 0.3 + hash(x + 7, y) * 0.1,
      phase: hash(x, y + 3) * 6.28,
      amber: hash(x + 1, y + 1) > 0.8,
    })
  }
}

function pointAt({ pts, cum }, d) {
  let i = 1
  while (i < cum.length - 1 && cum[i] < d) i++
  const f = (d - cum[i - 1]) / (cum[i] - cum[i - 1])
  return [
    pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f,
    pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f,
  ]
}

function glowSprite(rgb) {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  grd.addColorStop(0, `rgba(${rgb},1)`)
  grd.addColorStop(0.25, `rgba(${rgb},0.5)`)
  grd.addColorStop(1, `rgba(${rgb},0)`)
  g.fillStyle = grd
  g.fillRect(0, 0, 64, 64)
  return c
}

const mix = (c0, c1, f) => `rgb(${c0.map((v, i) => Math.round(v + (c1[i] - v) * f)).join(',')})`

export default function ShieldGridScene({ waveRef }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const sprite = { safe: glowSprite(EMERALD), scam: glowSprite(CRIMSON) }
    const towers = TOWERS.map((t) => ({ ...t, glow: 0 }))
    const core = { kind: 2, k: 2 * C + 1 }
    const packets = []
    const bursts = []
    const items = []
    let w = 0, h = 0, dpr = 1, a = 30, ox = 0, oy = 0
    let pointer = null
    let spawnIn = 0, flash = 0, coreFlash = 0

    const P = (x, y, z) => [ox + (x - y) * a, oy + (x + y - 2 * C - 1) * a * 0.5 - z * a]

    const makePacket = (scam, delay = 0) => {
      const path = PATHS[Math.floor(Math.random() * PATHS.length)]
      return {
        kind: 1,
        path,
        scam,
        d: -delay,
        v: 2.4 + Math.random() * 1.2,
        end: path.len - (scam ? SHIELD_R : 0.6),
        pos: path.pts[0],
        k: 0,
      }
    }
    waveRef.current = () => {
      for (let i = 0; i < 8; i++) packets.push(makePacket(true, i * 0.45))
    }

    function step(dt) {
      spawnIn -= dt
      if (spawnIn <= 0) {
        spawnIn = 0.22 + Math.random() * 0.2
        packets.push(makePacket(Math.random() < 0.22))
      }
      for (let i = packets.length - 1; i >= 0; i--) {
        const p = packets[i]
        p.d += p.v * dt
        if (p.d >= p.end) {
          if (p.scam) {
            bursts.push({ pos: pointAt(p.path, p.end), age: 0 })
            flash = 1
          } else {
            coreFlash = 1
          }
          packets.splice(i, 1)
          continue
        }
        p.pos = pointAt(p.path, Math.max(0, p.d))
        p.k = p.pos[0] + p.pos[1]
      }
      for (let i = bursts.length - 1; i >= 0; i--) {
        bursts[i].age += dt
        if (bursts[i].age > 0.7) bursts.splice(i, 1)
      }
      for (const t of towers) {
        const target = pointer ? Math.max(0, 1 - Math.hypot(t.x - pointer[0], t.y - pointer[1]) / 2.6) : 0
        t.glow += (target - t.glow) * Math.min(1, dt * 8)
      }
      flash = Math.max(0, flash - dt * 2.5)
      coreFlash = Math.max(0, coreFlash - dt * 3)
    }

    function poly(pts, fill, stroke) {
      ctx.beginPath()
      ctx.moveTo(pts[0][0], pts[0][1])
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1])
      ctx.closePath()
      ctx.fillStyle = fill
      ctx.fill()
      if (stroke) {
        ctx.strokeStyle = stroke
        ctx.stroke()
      }
    }

    function box(x, y, s, bh, top, left, right, edge) {
      const t0 = P(x - s, y - s, bh), t1 = P(x + s, y - s, bh)
      const t2 = P(x + s, y + s, bh), t3 = P(x - s, y + s, bh)
      const b1 = P(x + s, y - s, 0), b2 = P(x + s, y + s, 0), b3 = P(x - s, y + s, 0)
      ctx.lineWidth = 1
      poly([t3, t2, b2, b3], left)
      poly([t1, t2, b2, b1], right)
      poly([t0, t1, t2, t3], top, edge)
    }

    function spr(img, [x, y], size, alpha) {
      ctx.globalAlpha = alpha
      ctx.drawImage(img, x - size / 2, y - size / 2, size, size)
    }

    function ring(x, y, z, r, color, width) {
      const [cx, cy] = P(x, y, z)
      const rx = r * a * Math.SQRT2
      ctx.beginPath()
      ctx.ellipse(cx, cy, rx, rx / 2, 0, 0, Math.PI * 2)
      ctx.strokeStyle = color
      ctx.lineWidth = width
      ctx.stroke()
    }

    function drawTower(t, time) {
      const g = t.glow
      const bh = t.h + g * 0.35
      box(
        t.x, t.y, t.s, bh,
        mix([22, 48, 40], [16, 185, 129], g * 0.6),
        mix([8, 22, 18], [10, 90, 64], g * 0.4),
        mix([12, 31, 26], [12, 120, 86], g * 0.4),
        `rgba(52,211,153,${0.18 + g * 0.6})`,
      )
      const blink = Math.max(0, Math.sin(time * 0.9 + t.phase)) ** 12
      const ls = t.s * 0.4
      ctx.globalAlpha = Math.min(1, 0.2 + blink * 0.8 + g * 0.6)
      poly(
        [P(t.x - ls, t.y - ls, bh), P(t.x + ls, t.y - ls, bh), P(t.x + ls, t.y + ls, bh), P(t.x - ls, t.y + ls, bh)],
        t.amber ? '#F59E0B' : '#34D399',
      )
      ctx.globalAlpha = 1
    }

    function drawPacket(p) {
      if (p.d < 0) return
      const img = p.scam ? sprite.scam : sprite.safe
      ctx.globalCompositeOperation = 'lighter'
      for (let k = 4; k >= 1; k--) {
        const q = pointAt(p.path, Math.max(0, p.d - k * 0.2))
        spr(img, P(q[0], q[1], 0.12), a * 0.45 * (1 - k / 6), 0.5 * (1 - k / 5))
      }
      const head = P(p.pos[0], p.pos[1], 0.12)
      spr(img, head, a * 1.1, 0.9)
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
      ctx.fillStyle = p.scam ? '#FECACA' : '#D1FAE5'
      ctx.beginPath()
      ctx.arc(head[0], head[1], Math.max(1.5, a * 0.07), 0, Math.PI * 2)
      ctx.fill()
    }

    function drawCore(time) {
      const c = C + 0.5
      box(c, c, 0.7, 1.1, `rgba(16,185,129,${0.3 + coreFlash * 0.4})`, '#0a1f19', '#0f2a22', `rgba(52,211,153,${0.7 + coreFlash * 0.3})`)

      // Shield dome: base ring with a rotating dashed scan, plus two latitude rings.
      ctx.save()
      ctx.setLineDash([a * 0.35, a * 0.25])
      ctx.lineDashOffset = -time * a * 0.8
      ring(c, c, 0.02, SHIELD_R, `rgba(${EMERALD},${0.55 + flash * 0.3})`, 2)
      ctx.restore()
      for (const phi of [0.55, 1.0]) {
        ring(c, c, SHIELD_R * Math.sin(phi) * 0.9, SHIELD_R * Math.cos(phi), `rgba(${EMERALD},0.18)`, 1)
      }
      if (flash > 0) ring(c, c, 0.02, SHIELD_R, `rgba(${CRIMSON},${flash})`, 3)

      const emblemZ = 2.5 + Math.sin(time * 1.6) * 0.12
      const [ex, ey] = P(c, c, emblemZ)
      const [, topY] = P(c, c, 1.1)
      ctx.globalCompositeOperation = 'lighter'
      const beam = ctx.createLinearGradient(0, topY, 0, ey)
      beam.addColorStop(0, `rgba(${EMERALD},0.5)`)
      beam.addColorStop(1, `rgba(${EMERALD},0)`)
      ctx.fillStyle = beam
      ctx.fillRect(ex - a * 0.06, ey, a * 0.12, topY - ey)
      spr(sprite.safe, [ex, ey], a * 3.2, 0.3 + coreFlash * 0.35)
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'

      const size = a * 1.25
      ctx.save()
      ctx.translate(ex - size / 2, ey - size / 2 - a * 0.1)
      ctx.scale(size / 32, size / 32)
      ctx.fillStyle = 'rgba(7,17,14,0.85)'
      ctx.fill(SHIELD_PATH)
      ctx.fillStyle = 'rgba(16,185,129,0.22)'
      ctx.fill(SHIELD_PATH)
      ctx.lineWidth = 2
      ctx.strokeStyle = '#10B981'
      ctx.stroke(SHIELD_PATH)
      ctx.lineWidth = 2.6
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.strokeStyle = '#E2136E'
      ctx.stroke(CHECK_PATH)
      ctx.restore()
    }

    function draw(time) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)

      poly([P(0, 0, 0), P(N, 0, 0), P(N, N, 0), P(0, N, 0)], '#0a1813')
      ctx.beginPath()
      for (let i = 0; i <= N; i++) {
        let [x0, y0] = P(i, 0, 0), [x1, y1] = P(i, N, 0)
        ctx.moveTo(x0, y0)
        ctx.lineTo(x1, y1)
        ;[x0, y0] = P(0, i, 0)
        ;[x1, y1] = P(N, i, 0)
        ctx.moveTo(x0, y0)
        ctx.lineTo(x1, y1)
      }
      ctx.strokeStyle = 'rgba(16,185,129,0.07)'
      ctx.lineWidth = 1
      ctx.stroke()

      // Bus traces, one path so overlaps do not double up.
      ctx.beginPath()
      for (const p of PATHS) {
        p.pts.forEach((q, i) => {
          const [x, y] = P(q[0], q[1], 0)
          if (i) ctx.lineTo(x, y)
          else ctx.moveTo(x, y)
        })
      }
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.strokeStyle = 'rgba(245,158,11,0.14)'
      ctx.lineWidth = a * 0.24
      ctx.stroke()
      ctx.strokeStyle = 'rgba(245,158,11,0.5)'
      ctx.lineWidth = Math.max(1, a * 0.04)
      ctx.stroke()
      for (const p of PATHS) {
        const [x, y] = p.pts[0]
        poly([P(x - 0.25, y - 0.25, 0), P(x + 0.25, y - 0.25, 0), P(x + 0.25, y + 0.25, 0), P(x - 0.25, y + 0.25, 0)], 'rgba(245,158,11,0.35)')
      }

      items.length = 0
      items.push(...towers, ...packets, core)
      items.sort((m, n) => m.k - n.k)
      for (const it of items) {
        if (it.kind === 0) drawTower(it, time)
        else if (it.kind === 1) drawPacket(it)
        else drawCore(time)
      }

      for (const b of bursts) {
        const f = b.age / 0.7
        ring(b.pos[0], b.pos[1], 0.12, 0.2 + f * 0.9, `rgba(${CRIMSON},${1 - f})`, 2)
        ctx.globalCompositeOperation = 'lighter'
        spr(sprite.scam, P(b.pos[0], b.pos[1], 0.12), a * 1.8 * (1 - f * 0.5), 1 - f)
        ctx.globalAlpha = 1
        ctx.globalCompositeOperation = 'source-over'
      }
    }

    const onMove = (e) => {
      const r = canvas.getBoundingClientRect()
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
        pointer = null
        return
      }
      const sx = (e.clientX - r.left - ox) / a
      const sy = (2 * (e.clientY - r.top - oy)) / a
      pointer = [(sx + sy) / 2 + C + 0.5, (sy - sx) / 2 + C + 0.5]
    }

    const ro = new ResizeObserver(() => {
      const r = canvas.getBoundingClientRect()
      w = r.width
      h = r.height
      dpr = Math.min(2, window.devicePixelRatio || 1)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      const wide = w >= 768
      a = Math.max(18, Math.min(40, w * 0.034))
      ox = w * (wide ? 0.7 : 0.5)
      oy = h * (wide ? 0.56 : 0.76)
      if (reduced) draw(3)
    })

    let raf = 0
    let last = 0
    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      step(dt)
      draw(now / 1000)
      raf = requestAnimationFrame(loop)
    }
    // Only animate while the hero is on screen; reduced motion gets one still frame.
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf)
      if (entry.isIntersecting && !reduced) {
        last = performance.now()
        raf = requestAnimationFrame(loop)
      }
    })

    for (let i = 0; i < 240; i++) step(1 / 30) // start mid-flow, not on an empty board
    ro.observe(canvas)
    io.observe(canvas)
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      waveRef.current = null
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      window.removeEventListener('pointermove', onMove)
    }
  }, [waveRef])

  return <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 w-full h-full" />
}
