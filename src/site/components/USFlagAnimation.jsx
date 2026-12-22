import React from "react";

// 3D waving United States National Flag animation with pole, gold finial, 13 stripes, and starry canton.
export default function USFlagAnimation({ width = 320, height = 160 }) {
    const ribbons = 12;
    const stripes = 13;

    // 5-row staggered star grid for crisp miniature readability inside the canton
    const starPositions = [];
    for (let row = 0; row < 5; row++) {
        const cols = row % 2 === 0 ? 6 : 5;
        const offsetX = row % 2 === 0 ? 8 : 16;
        for (let col = 0; col < cols; col++) {
            starPositions.push({
                cx: offsetX + col * 16.5,
                cy: 11 + row * 19,
            });
        }
    }

    return (
        <div className="sc-flag-stage" style={{ width: "fit-content", margin: "0 auto" }}>
            <div className="sc-flag-pole" style={{ height: `${height + 32}px` }}>
                <div
                    style={{
                        position: "absolute",
                        top: "14px",
                        right: "-2px",
                        width: "6px",
                        height: "6px",
                        borderRadius: "50%",
                        border: "1px solid #d4af37",
                    }}
                />
                <div
                    style={{
                        position: "absolute",
                        top: `${height + 12}px`,
                        right: "-2px",
                        width: "6px",
                        height: "6px",
                        borderRadius: "50%",
                        border: "1px solid #d4af37",
                    }}
                />
            </div>

            <div
                className="sc-flag"
                style={{
                    width: `${width}px`,
                    height: `${height}px`,
                    display: "flex",
                    overflow: "hidden",
                    borderRadius: "0 8px 8px 0",
                    position: "relative",
                }}
            >
                <div
                    style={{
                        flex: 1,
                        height: "100%",
                        display: "flex",
                        position: "relative",
                        overflow: "hidden",
                    }}
                >
                    {Array.from({ length: ribbons }).map((_, i) => {
                        const delay = (i * 0.14).toFixed(2);
                        const amp = (5 + i * 1.5).toFixed(1);
                        const inCantonCols = i < 5;

                        return (
                            <div
                                key={i}
                                className="sc-flag-strip"
                                style={{
                                    left: `${(i / ribbons) * 100}%`,
                                    width: `${100 / ribbons + 0.6}%`,
                                    animationDelay: `-${delay}s`,
                                    "--amp": `${amp}px`,
                                    display: "flex",
                                    flexDirection: "column",
                                }}
                            >
                                {Array.from({ length: stripes }).map((__, sIdx) => {
                                    const isCanton = inCantonCols && sIdx < 7;
                                    const bg = isCanton
                                        ? "#0A3161"
                                        : sIdx % 2 === 0
                                            ? "#B31942"
                                            : "#FFFFFF";
                                    return (
                                        <i
                                            key={sIdx}
                                            style={{
                                                backgroundColor: bg,
                                                flex: 1,
                                                width: "100%",
                                            }}
                                        />
                                    );
                                })}

                                {/* Fabric fold lighting */}
                                <div
                                    style={{
                                        position: "absolute",
                                        inset: 0,
                                        background: `linear-gradient(90deg, 
                                            rgba(0,0,0,${0.16 + Math.sin(i * 0.8) * 0.1}) 0%, 
                                            rgba(255,255,255,${0.2 + Math.cos(i * 0.8) * 0.12}) 50%, 
                                            rgba(0,0,0,${0.14 + Math.sin(i * 0.8) * 0.08}) 100%)`,
                                        mixBlendMode: "overlay",
                                        pointerEvents: "none",
                                    }}
                                />
                            </div>
                        );
                    })}
                </div>

                {/* Starry Union Canton Overlay */}
                <div
                    style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        width: "41.8%",
                        height: "53.85%",
                        pointerEvents: "none",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                    }}
                >
                    <svg
                        viewBox="0 0 100 100"
                        width="100%"
                        height="100%"
                        preserveAspectRatio="none"
                    >
                        {starPositions.map((st, idx) => (
                            <circle
                                key={idx}
                                cx={st.cx}
                                cy={st.cy}
                                r="2.6"
                                fill="#FFFFFF"
                                opacity="0.95"
                            />
                        ))}
                    </svg>
                </div>

                <div
                    style={{
                        position: "absolute",
                        inset: 0,
                        background:
                            "linear-gradient(135deg, rgba(255,255,255,0.18) 0%, transparent 40%, rgba(0,0,0,0.28) 100%)",
                        pointerEvents: "none",
                        mixBlendMode: "soft-light",
                    }}
                />
            </div>
        </div>
    );
}
