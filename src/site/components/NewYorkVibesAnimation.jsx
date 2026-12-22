import React, { useEffect, useRef, useState, useCallback } from "react";
import { X, Building2 } from "lucide-react";

/**
 * Live ambient Canvas inside New York hero:
 * Midnight Manhattan sky stars + warm golden skyline bokeh motes rising softly + subtle spotlight beams.
 */
export function ManhattanSkylineHeroCanvas() {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (reduced) return;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        let width = 0;
        let height = 0;
        let raf = 0;
        let last = performance.now();

        const moteColors = ["#38bdf8", "#fbbf24", "#93c5fd", "#fde68a"];
        const motes = Array.from({ length: 34 }, (_, i) => ({
            x: Math.random() * 1440,
            y: Math.random() * 760,
            vx: (Math.random() - 0.5) * 14,
            vy: -(12 + Math.random() * 22),
            r: 1.5 + Math.random() * 3.2,
            sway: Math.random() * Math.PI * 2,
            vsway: 1.0 + Math.random() * 1.4,
            color: moteColors[i % moteColors.length],
            alpha: 0.35 + Math.random() * 0.45,
        }));

        const stars = Array.from({ length: 44 }, () => ({
            x: Math.random(),
            y: Math.random() * 0.55,
            r: 0.7 + Math.random() * 1.3,
            phase: Math.random() * Math.PI * 2,
            speed: 1.1 + Math.random() * 2.0,
        }));

        const resize = () => {
            const parent = canvas.parentElement;
            if (!parent) return;
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            width = parent.clientWidth;
            height = parent.clientHeight;
            canvas.width = Math.max(1, Math.round(width * dpr));
            canvas.height = Math.max(1, Math.round(height * dpr));
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };

        resize();
        const ro = new ResizeObserver(resize);
        if (canvas.parentElement) ro.observe(canvas.parentElement);

        const tick = (now) => {
            const dt = Math.min((now - last) / 1000, 0.05);
            const t = now * 0.001;
            last = now;
            ctx.clearRect(0, 0, width, height);

            // Twinkling twilight stars
            for (const s of stars) {
                const alpha = 0.22 + 0.55 * Math.abs(Math.sin(t * s.speed + s.phase));
                ctx.globalAlpha = alpha;
                ctx.fillStyle = "#e0f2fe";
                ctx.beginPath();
                ctx.arc(s.x * width, s.y * height, s.r, 0, Math.PI * 2);
                ctx.fill();
            }

            // Subtle sweeping Manhattan spire searchlights
            ctx.save();
            ctx.globalCompositeOperation = "screen";
            const beamX1 = width * 0.22;
            const beamX2 = width * 0.78;
            const angle1 = -Math.PI / 2 + Math.sin(t * 0.4) * 0.22;
            const angle2 = -Math.PI / 2 + Math.cos(t * 0.35) * 0.2;

            [
                { bx: beamX1, ang: angle1, color: "rgba(56, 189, 248, 0.09)" },
                { bx: beamX2, ang: angle2, color: "rgba(251, 191, 36, 0.08)" },
            ].forEach(({ bx, ang, color }) => {
                ctx.save();
                ctx.translate(bx, height);
                ctx.rotate(ang + Math.PI / 2);
                const g = ctx.createLinearGradient(0, 0, 0, -height * 0.95);
                g.addColorStop(0, color);
                g.addColorStop(1, "rgba(0,0,0,0)");
                ctx.fillStyle = g;
                ctx.beginPath();
                ctx.moveTo(-18, 0);
                ctx.lineTo(-110, -height * 0.95);
                ctx.lineTo(110, -height * 0.95);
                ctx.lineTo(18, 0);
                ctx.closePath();
                ctx.fill();
                ctx.restore();
            });
            ctx.restore();

            // Rising Manhattan skyline light motes
            for (const m of motes) {
                m.sway += m.vsway * dt;
                m.x += (m.vx + Math.sin(m.sway) * 10) * dt;
                m.y += m.vy * dt;

                if (m.y < -20) {
                    m.y = height + 20;
                    m.x = Math.random() * width;
                }
                if (m.x < -20) m.x = width + 20;
                if (m.x > width + 20) m.x = -20;

                ctx.globalAlpha = m.alpha * (0.65 + 0.35 * Math.sin(t * 2 + m.sway));
                ctx.fillStyle = m.color;
                ctx.beginPath();
                ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.globalAlpha = 1;

            raf = requestAnimationFrame(tick);
        };

        raf = requestAnimationFrame(tick);
        return () => {
            cancelAnimationFrame(raf);
            ro.disconnect();
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            aria-hidden="true"
            style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                pointerEvents: "none",
                zIndex: 2,
            }}
        />
    );
}

/**
 * Brief cinematic New York welcome overlay when arriving at /newyork-series.
 */
export function NewYorkEntryIntro({ onComplete }) {
    const [phase, setPhase] = useState("enter");

    const dismiss = useCallback(() => {
        setPhase("exit");
        setTimeout(() => onComplete && onComplete(), 450);
    }, [onComplete]);

    useEffect(() => {
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (reduced) {
            onComplete && onComplete();
            return;
        }
        const t1 = setTimeout(() => setPhase("exit"), 2100);
        const t2 = setTimeout(() => onComplete && onComplete(), 2600);
        return () => {
            clearTimeout(t1);
            clearTimeout(t2);
        };
    }, [onComplete]);

    return (
        <div
            style={{
                position: "fixed",
                inset: 0,
                zIndex: 9999,
                display: "grid",
                placeItems: "center",
                background:
                    "radial-gradient(ellipse 80% 70% at 50% 45%, rgba(14, 165, 233, 0.24), rgba(4, 8, 22, 0.97) 70%)",
                backdropFilter: "blur(14px)",
                opacity: phase === "exit" ? 0 : 1,
                transition: "opacity 0.45s ease",
                pointerEvents: phase === "exit" ? "none" : "auto",
            }}
        >
            <button
                type="button"
                onClick={dismiss}
                aria-label="Skip New York intro"
                style={{
                    position: "absolute",
                    top: "24px",
                    right: "24px",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    padding: "8px 14px",
                    borderRadius: "999px",
                    background: "rgba(255,255,255,0.08)",
                    border: "1px solid rgba(56, 189, 248, 0.35)",
                    color: "#e0f2fe",
                    fontSize: "12px",
                    fontWeight: 600,
                    cursor: "pointer",
                }}
            >
                <span>Skip</span>
                <X size={14} />
            </button>

            <div style={{ textAlign: "center", padding: "0 24px", maxWidth: "620px" }}>
                <div
                    style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "8px",
                        padding: "6px 14px",
                        borderRadius: "999px",
                        background: "rgba(14, 165, 233, 0.16)",
                        border: "1px solid rgba(56, 189, 248, 0.4)",
                        color: "#bae6fd",
                        fontSize: "11px",
                        fontWeight: 700,
                        letterSpacing: "0.2em",
                        marginBottom: "18px",
                    }}
                >
                    <Building2 size={13} style={{ color: "#fbbf24" }} />
                    <span>🇺🇸 NEW YORK CITY · MANHATTAN SUMMIT</span>
                </div>

                <h2
                    className="sc-display"
                    style={{
                        fontSize: "clamp(34px, 6vw, 62px)",
                        lineHeight: 1.1,
                        margin: 0,
                        color: "#ffffff",
                    }}
                >
                    New York Series <span className="sc-ny-text">2027</span>
                </h2>

                <p
                    style={{
                        marginTop: "12px",
                        color: "#cbd5e1",
                        fontSize: "15px",
                        letterSpacing: "0.08em",
                    }}
                >
                    MARCH 8 – 9, 2027 · MIDTOWN MANHATTAN · USA
                </p>
            </div>
        </div>
    );
}
