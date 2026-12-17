'use client'
import { useEffect, useRef } from 'react'

/*
 * Original hero background, inspired by Mosi-oa-Tunya, "the smoke that thunders":
 * slow mist rising through the dark background, with a soft curtain of falling light on the right
 * and spray glowing where it lands. Drawn on the GPU (WebGL).
 * - Rendered at reduced resolution (the mist is soft, so it looks the same) and cheaper on phones.
 * - Pauses when off-screen or when the tab is hidden; one still frame for reduced motion.
 * - Falls back to the plain navy background if WebGL is unavailable.
 * - Moving the cursor through it stirs the mist: a short trail of recent pointer positions pushes the
 *   smoke along the path, curls it into eddies on either side, and fades as the smoke rises and settles.
 */

const TRAIL = 16 // points kept in the trail
const TRAIL_STEP = 0.035 // seconds between trail points (so the trail spans about half a second of movement)
const TRAIL_LIFE = 1.1 // seconds for a disturbance to settle

const VERT = `
attribute vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }
`

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform float uDetail;
uniform vec3 uBase;    // dark background colour from the palette
uniform vec3 uAccent;  // accent colour
uniform vec3 uLight;   // light text colour
uniform vec4 uTrail[16]; // xy: where the pointer passed, zw: its velocity (already faded by age)
uniform float uAge[16];  // 0 = just now .. 1 = settled

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) {
    if (float(i) >= uDetail) break;
    v += a * noise(p);
    p = p * 2.03 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

void main() {
  float aspect = uRes.x / uRes.y;
  vec2 p = gl_FragCoord.xy / uRes.y;   // y: 0 (bottom) .. 1 (top)
  float tx = p.x / aspect;              // 0 (left) .. 1 (right)
  float t = uTime;

  // Cursor stirring: each recent pointer position drags the smoke along with it and spins
  // small eddies on either side of the path. Older points are wider and weaker, like a dissipating wake.
  vec2 disp = vec2(0.0);
  float stir = 0.0;
  for (int i = 0; i < 16; i++) {
    vec2 v = uTrail[i].zw;
    float sp = length(v);
    if (sp < 0.0005) continue;
    float r = 0.07 + 0.16 * uAge[i];
    vec2 d = p - uTrail[i].xy;
    float f = exp(-dot(d, d) / (r * r));
    float side = d.x * v.y - d.y * v.x;            // which side of the path we are on
    disp += v * f * 0.11;                          // pushed along the motion
    disp += vec2(-d.y, d.x) * side * f * 2.2;      // eddies curling on each side
    stir += f * min(sp, 2.5);
  }
  p -= disp;
  tx = p.x / aspect;

  // Mist: domain-warped noise drifting upward.
  vec2 q = vec2(fbm(p * 1.4 + vec2(0.0, -t * 0.05)), fbm(p * 1.4 + vec2(5.2, 1.3 - t * 0.04)));
  float mist = fbm(p * 1.2 + 1.8 * q + vec2(0.0, -t * 0.07));
  mist = smoothstep(0.42, 0.98, mist);

  // Light is strongest to the lower right, where the "falls" are; the left stays calm for the headline.
  float presence = smoothstep(0.05, 0.95, tx) * (0.55 + 0.45 * (1.0 - p.y));

  // Curtain of falling light: fine vertical strands moving down.
  float band = exp(-pow((tx - 0.8) / 0.11, 2.0));
  float strands = noise(vec2(tx * 160.0, p.y * 2.5 + t * 0.9)) * noise(vec2(tx * 55.0, p.y * 1.2 + t * 0.6));
  float curtain = band * (0.35 + 0.9 * strands) * smoothstep(0.0, 0.7, p.y + 0.15);

  // Spray glowing at the foot of the curtain.
  float spray = exp(-pow((tx - 0.8) / 0.22, 2.0)) * exp(-pow(p.y / 0.28, 2.0)) * (0.6 + 0.4 * mist);

  vec3 navy = uBase;
  vec3 indigo = mix(uBase, uAccent, 0.38);
  vec3 violet = uAccent;
  vec3 ice = mix(uLight, uAccent, 0.15);

  vec3 col = navy;
  col += indigo * mist * (0.25 + 0.75 * presence);
  col += violet * mist * mist * presence * 0.8;
  col += ice * curtain * 0.4;
  col += mix(violet, ice, 0.5) * spray * 0.55;
  // Disturbed smoke catches a little more light.
  col += mix(violet, ice, 0.35) * stir * (0.08 + 0.3 * mist) * 0.35;

  // Soft vignette and gentle tone-mapping keep highlights creamy.
  float vig = smoothstep(1.35, 0.35, length((gl_FragCoord.xy / uRes - 0.5) * vec2(1.25, 1.0)));
  col = mix(navy, col, 0.6 + 0.4 * vig);
  col = 1.0 - exp(-col * 1.6);
  gl_FragColor = vec4(col, 1.0);
}
`

export function HeroCanvas() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const gl = canvas.getContext('webgl', {
      antialias: false,
      alpha: false,
      powerPreference: 'low-power',
    })
    if (!gl) {
      canvas.style.display = 'none'
      return
    }

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!
      gl.shaderSource(s, src)
      gl.compileShader(s)
      return s
    }
    const prog = gl.createProgram()!
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT))
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.warn('Hero effect unavailable:', gl.getProgramInfoLog(prog))
      canvas.style.display = 'none'
      return
    }
    gl.useProgram(prog)

    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, 'p')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

    const uRes = gl.getUniformLocation(prog, 'uRes')
    const uTime = gl.getUniformLocation(prog, 'uTime')
    const uDetail = gl.getUniformLocation(prog, 'uDetail')
    const uTrail = gl.getUniformLocation(prog, 'uTrail')
    const uAge = gl.getUniformLocation(prog, 'uAge')

    // Colours come from the site palette (CSS variables set in Site settings → Colours).
    const css = getComputedStyle(document.documentElement)
    const rgb = (name: string, fallback: [number, number, number]): [number, number, number] => {
      let hex = css.getPropertyValue(name).trim().replace('#', '')
      if (hex.length === 3) hex = hex.replace(/./g, (c) => c + c)
      if (!/^[0-9a-f]{6}/i.test(hex)) return fallback
      return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [
        number,
        number,
        number,
      ]
    }
    gl.uniform3f(gl.getUniformLocation(prog, 'uBase'), ...rgb('--bg-dark', [0.03, 0.05, 0.05]))
    gl.uniform3f(gl.getUniformLocation(prog, 'uAccent'), ...rgb('--accent', [0.75, 0.85, 0.27]))
    gl.uniform3f(gl.getUniformLocation(prog, 'uLight'), ...rgb('--on-dark', [0.96, 0.96, 0.95]))

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const small = window.innerWidth < 760
    gl.uniform1f(uDetail, small ? 4 : 5)
    const scale = small ? 0.45 : 0.55

    const resize = () => {
      const r = canvas.getBoundingClientRect()
      canvas.width = Math.max(1, Math.round(r.width * scale))
      canvas.height = Math.max(1, Math.round(r.height * scale))
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(uRes, canvas.width, canvas.height)
    }

    // ---- Pointer trail (positions in the shader's units: 1 = canvas height, y up) ----
    type Point = { x: number; y: number; vx: number; vy: number; born: number }
    const trail: Point[] = []
    const trailData = new Float32Array(TRAIL * 4)
    const ageData = new Float32Array(TRAIL)
    const pointer = { x: 0, y: 0, vx: 0, vy: 0, has: false, moved: false }
    let lastSample = { x: 0, y: 0, t: 0 }
    let lastPush = 0

    const onPointer = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      if (e.clientY < r.top || e.clientY > r.bottom) return
      pointer.x = (e.clientX - r.left) / r.height
      pointer.y = 1 - (e.clientY - r.top) / r.height
      pointer.moved = true
      if (!pointer.has) {
        pointer.has = true
        lastSample = { x: pointer.x, y: pointer.y, t: performance.now() }
      }
    }

    const updateTrail = (now: number) => {
      if (pointer.moved) {
        const dt = Math.max(0.008, (now - lastSample.t) / 1000)
        // Smoothed velocity so a jittery mouse still gives a clean wake.
        const k = 0.45
        pointer.vx += ((pointer.x - lastSample.x) / dt - pointer.vx) * k
        pointer.vy += ((pointer.y - lastSample.y) / dt - pointer.vy) * k
        const sp = Math.hypot(pointer.vx, pointer.vy)
        if (sp > 3) {
          pointer.vx *= 3 / sp
          pointer.vy *= 3 / sp
        }
        lastSample = { x: pointer.x, y: pointer.y, t: now }
        pointer.moved = false
        if ((now - lastPush) / 1000 >= TRAIL_STEP && sp > 0.02) {
          trail.push({ x: pointer.x, y: pointer.y, vx: pointer.vx, vy: pointer.vy, born: now })
          if (trail.length > TRAIL) trail.shift()
          lastPush = now
        }
      } else {
        lastSample.t = now
        pointer.vx *= 0.85
        pointer.vy *= 0.85
      }
      trailData.fill(0)
      ageData.fill(1)
      trail.forEach((pt, i) => {
        const age = Math.min(1, (now - pt.born) / 1000 / TRAIL_LIFE)
        const life = (1 - age) * (1 - age) // eases out: strong at first, settles softly
        // The wake rises slowly with the smoke.
        trailData.set([pt.x, pt.y + age * 0.06, pt.vx * life, pt.vy * life], i * 4)
        ageData[i] = age
      })
      gl.uniform4fv(uTrail, trailData)
      gl.uniform1fv(uAge, ageData)
    }

    let raf = 0
    let running = false
    const start0 = performance.now()
    const draw = (now: number) => {
      gl.uniform1f(uTime, 20 + (now - start0) / 1000)
      if (!reduce) updateTrail(now)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    const loop = (now: number) => {
      draw(now)
      if (running) raf = requestAnimationFrame(loop)
    }
    const start = () => {
      if (running || reduce) return
      running = true
      raf = requestAnimationFrame(loop)
    }
    const stop = () => {
      running = false
      cancelAnimationFrame(raf)
    }

    resize()
    draw(performance.now())
    canvas.classList.add('is-ready')

    const ro = new ResizeObserver(() => {
      resize()
      draw(performance.now())
    })
    ro.observe(canvas)
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()))
    io.observe(canvas)
    const onVis = () => (document.hidden ? stop() : start())
    document.addEventListener('visibilitychange', onVis)
    if (!reduce) window.addEventListener('pointermove', onPointer, { passive: true })

    return () => {
      stop()
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      window.removeEventListener('pointermove', onPointer)
      gl.deleteProgram(prog)
      gl.deleteBuffer(buf)
    }
  }, [])

  return <canvas ref={ref} className="hero-canvas" aria-hidden="true" />
}
