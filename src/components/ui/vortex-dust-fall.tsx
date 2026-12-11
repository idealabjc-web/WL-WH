/* eslint-disable */
// Speaker Wall Luminous Dual-Spectrum Funnel Plume — WebGL Analytic Particle Field

"use client"

import * as React from "react"
import { useEffect, useRef } from "react"

/* ---------------------------------------------------------------- constants */

const DPR_CAP = 1.5
const TAU = Math.PI * 2
const PTS_PER_DENSITY = 150
const LIFE_AT_50 = 4.6

/* ------------------------------------------------------------------ shaders */

const VERT_PLUME = `
precision highp float;

// x = angle seed 0..1, y = vertical phase offset 0..1,
// z = radial fill seed 0..1, w = turbulence & color-mix seed 0..1
attribute vec4 aA;
// x = size seed 0..1, y = brightness/color-jitter seed 0..1
attribute vec2 aB;

uniform vec2  uRes;
uniform float uDpr;
uniform float uPhase;
uniform float uCenterX;     // normalized screen X (0..1), e.g. 0.69 on desktop
uniform float uTopFrac;     // top edge in NDC (-1..1), 1.03
uniform float uBottomFrac;  // bottom edge in NDC (-1..1), -1.03
uniform float uNeckWidth;   // half-width at bottom neck
uniform float uFlareWidth;  // extra flared half-width at top
uniform float uSpinTurns;
uniform float uScatter;
uniform float uDotSize;     // CSS px base diameter
uniform vec3  uColorBottom; // luminous champagne gold
uniform vec3  uColorMid1;   // vivid amber / tangerine
uniform vec3  uColorMid2;   // rich crimson ember
uniform vec3  uColorTop;    // orchid magenta / violet
uniform vec3  uCoolBottom;  // bright emerald-teal base flank
uniform vec3  uCoolMid;     // mid teal stream
uniform vec3  uCoolTop;     // deep oceanic teal-cyan top dispersion

varying vec3  vColor;
varying float vAlpha;

const float TAU = 6.2831853;

void main() {
    // Slow calm upward flow from the very bottom edge (0) to the very top edge (1)
    float tau = fract(aA.y + uPhase);

    // Slight ease keeps denser sparkle near the lower throat
    float h = pow(tau, 1.08);

    // Wide V-flared trumpet silhouette extending from edge to edge
    float flare = pow(h, 1.48);
    float halfW = uNeckWidth + uFlareWidth * flare;

    // Area-uniform cross-section with organic starry edge dispersion
    float rNorm = sqrt(aA.z);
    float fringe = (aB.x - 0.5) * 0.22 * pow(h, 1.1);
    float r = halfW * clamp(rNorm + fringe, 0.0, 1.24);

    // Gentle swirl around the vertical funnel axis
    float ang = aA.x * TAU + uSpinTurns * TAU * (1.0 - exp(-2.2 * tau));
    float cosA = cos(ang);
    float sinA = sin(ang);

    // Organic gentle turbulence drift
    float seed = aA.w * TAU;
    float driftX = uScatter * (0.004 + 0.018 * h) * sin(seed * 3.7 + tau * 4.2);
    float driftY = uScatter * (0.003 + 0.012 * h) * cos(seed * 2.9 + tau * 3.6);

    float xCenterNdc = uCenterX * 2.0 - 1.0;
    float yNdc = mix(uBottomFrac, uTopFrac, h) + driftY;
    float xNdc = xCenterNdc + (r * cosA) * 2.0 + driftX;

    // Cylinder depth (-1 back .. +1 front)
    float depth = sinA;

    gl_Position = vec4(xNdc, yNdc, 0.0, 1.0);

    // Ultra-fine sparkling pinpoint dots (~1.1px - 2.5px CSS px)
    float sizeVar = 0.62 + 0.72 * aB.x;
    float depthScale = 0.85 + 0.25 * (depth * 0.5 + 0.5);
    gl_PointSize = clamp(uDotSize * sizeVar * depthScale * uDpr, 1.2, 6.5);

    // Warm main plume vertical color ramp
    float cPos = clamp(h + (aB.y - 0.5) * 0.14, 0.0, 1.0);
    vec3 warmCol;
    if (cPos < 0.28) {
        warmCol = mix(uColorBottom, uColorMid1, smoothstep(0.0, 0.28, cPos));
    } else if (cPos < 0.60) {
        warmCol = mix(uColorMid1, uColorMid2, smoothstep(0.28, 0.60, cPos));
    } else {
        warmCol = mix(uColorMid2, uColorTop, smoothstep(0.60, 1.0, cPos));
    }

    // Cool emerald-teal flank stream intertwined along the left wing
    float xLocal = rNorm * cosA;
    float coolMask = 1.0 - smoothstep(-0.78, -0.02, xLocal + (aA.w - 0.5) * 0.28);
    vec3 coolCol = mix(uCoolBottom, mix(uCoolMid, uCoolTop, smoothstep(0.35, 1.0, h)), smoothstep(0.0, 0.55, h));

    // Subtle golden sparkle highlights in the dense warm neck
    float highlight = pow(aB.y, 3.5) * (1.0 - smoothstep(0.0, 0.35, h)) * 0.45 * (1.0 - coolMask);
    vColor = mix(warmCol, coolCol, coolMask) * 1.22 + vec3(highlight * 1.0, highlight * 0.85, highlight * 0.5);

    // Clean fade-in at bottom & airy starry canopy dispersion at top
    float fadeBottom = smoothstep(0.0, 0.015, tau);
    float fadeTop = 1.0 - smoothstep(0.84, 1.0, tau);
    float depthAlpha = 0.58 + 0.42 * (depth * 0.5 + 0.5);
    float topAiriness = mix(1.0, 0.56, pow(h, 0.92));

    vAlpha = fadeBottom * fadeTop * depthAlpha * topAiriness * (0.62 + 0.38 * aB.y);
}
`

const FRAG_PLUME = `
precision highp float;
varying vec3  vColor;
varying float vAlpha;

void main() {
    vec2 d = gl_PointCoord - 0.5;
    float r2 = dot(d, d) * 4.0;
    if (r2 > 1.0) discard;
    // Crisp pinpoint core with anti-aliased edge
    float disc = smoothstep(1.0, 0.15, r2);
    float a = vAlpha * disc;
    gl_FragColor = vec4(vColor * a, a);
}
`

/* ------------------------------------------------------------------ helpers */

function hexToRgb01(hex: string): [number, number, number] {
    let x = String(hex || "#ffffff").trim().replace("#", "")
    if (x.length === 3) x = x.split("").map((c) => c + c).join("")
    if (x.length < 6) return [1, 1, 1]
    return [
        parseInt(x.slice(0, 2), 16) / 255,
        parseInt(x.slice(2, 4), 16) / 255,
        parseInt(x.slice(4, 6), 16) / 255,
    ]
}

function mulberry32(a: number) {
    return () => {
        a |= 0
        a = (a + 0x6d2b79f5) | 0
        let t = Math.imul(a ^ (a >>> 15), 1 | a)
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
}

function compile(gl: WebGLRenderingContext, type: number, src: string) {
    const sh = gl.createShader(type)!
    gl.shaderSource(sh, src)
    gl.compileShader(sh)
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS))
        console.warn("VortexDustFall shader:", gl.getShaderInfoLog(sh))
    return sh
}

function linkProg(gl: WebGLRenderingContext, vs: string, fs: string) {
    const prog = gl.createProgram()!
    gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, vs))
    gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, fs))
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS))
        console.warn("VortexDustFall link:", gl.getProgramInfoLog(prog))
    return prog
}

/* --------------------------------------------------------------------- props */

export interface Props {
    background?: string
    colorBottom?: string
    colorMid1?: string
    colorMid2?: string
    colorTop?: string
    coolBottom?: string
    coolMid?: string
    coolTop?: string
    density?: number
    /** Particle dot size dial (100 = crisp ~1.95px base CSS diameter) */
    dotSize?: number
    /** Flow speed dial (0 = frozen; 6 = calm slow drift) */
    speed?: number
    /** Horizontal center of the funnel (0..1; 0.69 places it on the right like the reference) */
    centerX?: number
    /** Swirl intensity */
    spin?: number
    /** Gentle organic turbulence */
    scatter?: number
    style?: React.CSSProperties
}

/* ----------------------------------------------------------------- component */

export default function VortexDustFall(props: Props & Record<string, unknown>) {
    const {
        background = "transparent",
        colorBottom = "#FFE08A",
        colorMid1 = "#F06E1F",
        colorMid2 = "#C92446",
        colorTop = "#8C1B62",
        coolBottom = "#1CE8B5",
        coolMid = "#0FA892",
        coolTop = "#0D6369",
        density = 175,
        dotSize = 100,
        speed = 6,
        centerX = 0.69,
        spin = 8,
        scatter = 85,
        style,
    } = props

    const hostRef = useRef<HTMLDivElement>(null)
    const canvasRef = useRef<HTMLCanvasElement>(null)

    const live = useRef({
        colorBottom,
        colorMid1,
        colorMid2,
        colorTop,
        coolBottom,
        coolMid,
        coolTop,
        density,
        dotSize,
        speed,
        centerX,
        spin,
        scatter,
    })
    live.current = {
        colorBottom,
        colorMid1,
        colorMid2,
        colorTop,
        coolBottom,
        coolMid,
        coolTop,
        density,
        dotSize,
        speed,
        centerX,
        spin,
        scatter,
    }

    useEffect(() => {
        const host = hostRef.current
        const canvas = canvasRef.current
        if (!host || !canvas) return

        const gl = canvas.getContext("webgl", {
            alpha: true,
            antialias: false,
            premultipliedAlpha: true,
            depth: false,
        }) as WebGLRenderingContext | null
        if (!gl) return

        const prog = linkProg(gl, VERT_PLUME, FRAG_PLUME)
        const U = (n: string) => gl.getUniformLocation(prog, n)

        const attribs = {
            a: gl.getAttribLocation(prog, "aA"),
            b: gl.getAttribLocation(prog, "aB"),
        }
        const uniforms = {
            res: U("uRes"),
            dpr: U("uDpr"),
            phase: U("uPhase"),
            centerX: U("uCenterX"),
            topFrac: U("uTopFrac"),
            bottomFrac: U("uBottomFrac"),
            neckWidth: U("uNeckWidth"),
            flareWidth: U("uFlareWidth"),
            spinTurns: U("uSpinTurns"),
            scatter: U("uScatter"),
            dotSize: U("uDotSize"),
            colorBottom: U("uColorBottom"),
            colorMid1: U("uColorMid1"),
            colorMid2: U("uColorMid2"),
            colorTop: U("uColorTop"),
            coolBottom: U("uCoolBottom"),
            coolMid: U("uCoolMid"),
            coolTop: U("uCoolTop"),
        }

        const aBuf = gl.createBuffer()!
        const bBuf = gl.createBuffer()!
        let builtDensity = -1
        let count = 0

        const buildParticles = (d: number) => {
            count = Math.max(2000, Math.round(d * PTS_PER_DENSITY))
            const arrA = new Float32Array(count * 4)
            const arrB = new Float32Array(count * 2)
            const rnd = mulberry32(0x51dd0c7)
            for (let i = 0; i < count; i++) {
                arrA[i * 4] = rnd()
                arrA[i * 4 + 1] = rnd()
                arrA[i * 4 + 2] = rnd()
                arrA[i * 4 + 3] = rnd()
                arrB[i * 2] = rnd()
                arrB[i * 2 + 1] = rnd()
            }
            gl.bindBuffer(gl.ARRAY_BUFFER, aBuf)
            gl.bufferData(gl.ARRAY_BUFFER, arrA, gl.STATIC_DRAW)
            gl.bindBuffer(gl.ARRAY_BUFFER, bBuf)
            gl.bufferData(gl.ARRAY_BUFFER, arrB, gl.STATIC_DRAW)
            builtDensity = d
        }

        // Standard premultiplied alpha preserves crisp individual pinpoint dots
        // with clear dark obsidian contrast between specks
        gl.disable(gl.DEPTH_TEST)
        gl.enable(gl.BLEND)
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

        let dpr = 1
        const resize = () => {
            dpr = Math.min(window.devicePixelRatio || 1, DPR_CAP)
            const cssW = canvas.clientWidth || host.clientWidth || 1
            const cssH = canvas.clientHeight || host.clientHeight || 1
            const w = Math.max(1, Math.round(cssW * dpr))
            const h = Math.max(1, Math.round(cssH * dpr))
            if (canvas.width !== w || canvas.height !== h) {
                canvas.width = w
                canvas.height = h
            }
            gl.viewport(0, 0, w, h)
        }
        resize()
        const ro = new ResizeObserver(resize)
        ro.observe(canvas)

        let phase = 0
        let last = performance.now()
        let raf = 0

        const frame = (now: number) => {
            raf = requestAnimationFrame(frame)
            const dt = Math.min((now - last) / 1000, 0.05)
            last = now
            const L = live.current

            if (L.density !== builtDensity) buildParticles(L.density)
            if (count === 0) return

            // Calm, steady flow with zero mouse/hover interference
            phase = (phase + (dt * (L.speed / 50)) / LIFE_AT_50) % 1

            const w = canvas.width
            const h = canvas.height
            const cssW = w / dpr
            const isNarrow = cssW < 820

            const effCenterX = isNarrow ? 0.52 : L.centerX
            const effNeckW = isNarrow ? 0.10 : 0.056
            const effFlareW = isNarrow ? 0.38 : 0.275

            const [bR, bG, bB] = hexToRgb01(L.colorBottom)
            const [m1R, m1G, m1B] = hexToRgb01(L.colorMid1)
            const [m2R, m2G, m2B] = hexToRgb01(L.colorMid2)
            const [tR, tG, tB] = hexToRgb01(L.colorTop)
            const [cbR, cbG, cbB] = hexToRgb01(L.coolBottom)
            const [cmR, cmG, cmB] = hexToRgb01(L.coolMid)
            const [ctR, ctG, ctB] = hexToRgb01(L.coolTop)

            gl.clearColor(0, 0, 0, 0)
            gl.clear(gl.COLOR_BUFFER_BIT)

            gl.useProgram(prog)
            gl.uniform2f(uniforms.res, w, h)
            gl.uniform1f(uniforms.dpr, dpr)
            gl.uniform1f(uniforms.phase, phase)
            gl.uniform1f(uniforms.centerX, effCenterX)
            gl.uniform1f(uniforms.topFrac, 1.03)
            gl.uniform1f(uniforms.bottomFrac, -1.03)
            gl.uniform1f(uniforms.neckWidth, effNeckW)
            gl.uniform1f(uniforms.flareWidth, effFlareW)
            gl.uniform1f(uniforms.spinTurns, (L.spin / 100) * 0.45)
            gl.uniform1f(uniforms.scatter, L.scatter / 100)
            gl.uniform1f(uniforms.dotSize, (L.dotSize / 100) * 1.95)
            gl.uniform3f(uniforms.colorBottom, bR, bG, bB)
            gl.uniform3f(uniforms.colorMid1, m1R, m1G, m1B)
            gl.uniform3f(uniforms.colorMid2, m2R, m2G, m2B)
            gl.uniform3f(uniforms.colorTop, tR, tG, tB)
            gl.uniform3f(uniforms.coolBottom, cbR, cbG, cbB)
            gl.uniform3f(uniforms.coolMid, cmR, cmG, cmB)
            gl.uniform3f(uniforms.coolTop, ctR, ctG, ctB)

            gl.bindBuffer(gl.ARRAY_BUFFER, aBuf)
            gl.enableVertexAttribArray(attribs.a)
            gl.vertexAttribPointer(attribs.a, 4, gl.FLOAT, false, 0, 0)
            gl.bindBuffer(gl.ARRAY_BUFFER, bBuf)
            gl.enableVertexAttribArray(attribs.b)
            gl.vertexAttribPointer(attribs.b, 2, gl.FLOAT, false, 0, 0)
            gl.drawArrays(gl.POINTS, 0, count)
        }
        raf = requestAnimationFrame(frame)

        return () => {
            cancelAnimationFrame(raf)
            ro.disconnect()
        }
    }, [])

    return (
        <div
            ref={hostRef}
            style={{
                width: "100%",
                height: "100%",
                position: "relative",
                overflow: "hidden",
                background,
                pointerEvents: "none",
                ...style,
            }}
        >
            <canvas
                ref={canvasRef}
                style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    display: "block",
                }}
            />
        </div>
    )
}
