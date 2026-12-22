import React, { useEffect, useRef, useState, useCallback } from "react";
import { X, Waves } from "lucide-react";

/**
 * Live ambient Canvas inside Miami hero:
 * Translucent Biscayne turquoise ocean light ribbons + warm coral sunset shimmer motes.
 */
export function MiamiOceanHeroCanvas() {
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

        const shimmerColors = ["#22d3ee", "#fb7185", "#fdba74", "#67e8f9"];
        const motes = Array.from({ length: 30 }, (_, i) => ({
            x: Math.random() * 1440,
            y: Math.random() * 760,
            vx: 14 + Math.random() * 20,
            vy: (Math.random() - 0.5) * 14,
            r: 1.6 + Math.random() * 3.0,
            sway: Math.random() * Math.PI * 2,
            vsway: 1.2 + Math.random() * 1.6,
            color: shimmerColors[i % shimmerColors.length],
            alpha: 0.38 + Math.random() * 0.42,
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

        const drawWaveRibbon = (t, baseY, amp, freq, phaseShift, cTop, cMid) => {
            const grad = ctx.createLinearGradient(0, baseY - 90, 0, baseY + 120);
            grad.addColorStop(0, "rgba(6, 182, 212, 0)");
            grad.addColorStop(0.45, cTop);
            grad.addColorStop(0.75, cMid);
            grad.addColorStop(1, "rgba(6, 182, 212, 0)");

            ctx.beginPath();
            const step = Math.max(24, Math.floor(width / 36));
            ctx.moveTo(-20, baseY - 90);
            for (let x = 0; x <= width + step; x += step) {
                const wave =
                    Math.sin(x * freq + t * 0.85 + phaseShift) * amp +
                    Math.cos(x * freq * 1.7 - t * 0.55) * (amp * 0.4);
                ctx.lineTo(x, baseY + wave);
            }
            ctx.lineTo(width + 20, baseY + 130);
            ctx.lineTo(-20, baseY + 130);
            ctx.closePath();

            ctx.fillStyle = grad;
            ctx.fill();
        };

        const tick = (now) => {
            const dt = Math.min((now - last) / 1000, 0.05);
            const t = now * 0.001;
            last = now;
            ctx.clearRect(0, 0, width, height);

            // Flowing Biscayne turquoise & coral sunset light waves
            ctx.save();
            ctx.globalCompositeOperation = "screen";
            drawWaveRibbon(t, height * 0.26, 28, 0.0038, 0, "rgba(34, 211, 238, 0.24)", "rgba(251, 113, 133, 0.14)");
            drawWaveRibbon(t * 0.9, height * 0.72, 24, 0.0044, 2.1, "rgba(6, 182, 212, 0.22)", "rgba(251, 146, 60, 0.12)");
            ctx.restore();

            // Coastal light motes drifting across the horizon
            for (const m of motes) {
                m.sway += m.vsway * dt;
                m.x += m.vx * dt;
                m.y += (m.vy + Math.sin(m.sway) * 14) * dt;

                if (m.x > width + 20) {
                    m.x = -20;
                    m.y = Math.random() * height;
                }
                if (m.y < -20) m.y = height + 20;
                if (m.y > height + 20) m.y = -20;

                ctx.globalAlpha = m.alpha * (0.65 + 0.35 * Math.sin(t * 2.2 + m.sway));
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
 * Brief cinematic Miami welcome overlay when arriving at /miami-series.
 */
export function MiamiEntryIntro({ onComplete }) {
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
                    "radial-gradient(ellipse 80% 70% at 50% 45%, rgba(6, 182, 212, 0.24), rgba(5, 10, 24, 0.97) 70%)",
                backdropFilter: "blur(14px)",
                opacity: phase === "exit" ? 0 : 1,
                transition: "opacity 0.45s ease",
                pointerEvents: phase === "exit" ? "none" : "auto",
            }}
        >
            <button
                type="button"
                onClick={dismiss}
                aria-label="Skip Miami intro"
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
                    border: "1px solid rgba(34, 211, 238, 0.38)",
                    color: "#cffafe",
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
                        background: "rgba(6, 182, 212, 0.16)",
                        border: "1px solid rgba(34, 211, 238, 0.42)",
                        color: "#a5f3fc",
                        fontSize: "11px",
                        fontWeight: 700,
                        letterSpacing: "0.2em",
                        marginBottom: "18px",
                    }}
                >
                    <Waves size={13} style={{ color: "#fb7185" }} />
                    <span>🇺🇸 MIAMI · FLORIDA AMERICAS SUMMIT</span>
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
                    Miami Series <span className="sc-miami-text">2027</span>
                </h2>

                <p
                    style={{
                        marginTop: "12px",
                        color: "#cbd5e1",
                        fontSize: "15px",
                        letterSpacing: "0.08em",
                    }}
                >
                    SEPTEMBER 8 – 10, 2027 · MIAMI / FLORIDA · USA
                </p>
            </div>
        </div>
    );
}
