import React, { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "../router";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";
import USFlagAnimation from "../components/USFlagAnimation";
import HeroCinemaSlideshow from "../components/HeroCinemaSlideshow";
import { MiamiEntryIntro, MiamiOceanHeroCanvas } from "../components/MiamiVibesAnimation";
import SeriesAbstractModal from "../components/SeriesAbstractModal";
import SeriesSpeakersDirectory from "../components/SeriesSpeakersDirectory";
import { VaporCountdown } from "@/components/ui/countdown-vapor-digits";
import { MIAMI_EVENT } from "../seriesData";
import {
    Calendar,
    MapPin,
    Hotel,
    Utensils,
    Plane,
    Award,
    BadgeCheck,
    Camera,
    Users,
    Compass,
    ArrowRight,
    Sparkles,
    CheckCircle2,
    X,
    FileText,
    Waves,
    Clock,
} from "lucide-react";

const ICON_MAP = {
    Hotel,
    Utensils,
    Plane,
    Award,
    BadgeCheck,
    Camera,
    Users,
    Compass,
};

const MIAMI_DAYS_AGENDA = [
    {
        day: 1,
        expeditionTag: "BISCAYNE OPENING",
        date: "Wednesday, September 8, 2027",
        title: "Pan-American Opening Convocation & Clinical Leadership",
        theme: "Bridging Healthcare Excellence Across the Americas & Beyond",
        rooms: "Biscayne Plenary Hall & Room 1",
        highlights: [
            "Presidential Welcome & International Keynote Opening Address",
            "Pan-American Hospital Executive & Health Systems Leadership Forum",
            "Longevity Science, Cellular Healthspan & Preventive Medicine Track",
            "Evening: Oceanfront Welcome Reception along Miami Beach",
        ],
        eveningEvent: "Miami Beach Oceanfront Welcome Reception 🌴",
        badge: "DAY 1 · SEPTEMBER 8, 2027",
    },
    {
        day: 2,
        expeditionTag: "INNOVATION & BAY GALA",
        date: "Thursday, September 9, 2027",
        title: "AI MedTech, Cardiovascular Breakthroughs & Biscayne Gala",
        theme: "Connected Biosensors, Interventional Care & Biotech Ventures",
        rooms: "Room 1 (AI & MedTech) & Room 2 (Cardio & Ventures)",
        highlights: [
            "AI Clinical Decision Support, Wearable Telemetry & Digital Therapeutics",
            "Cardiovascular, Metabolic & Structural Heart Interventional Symposia",
            "Cross-Border US–Latin America–Europe Life Sciences Venture Showcase",
            "Evening: Private Biscayne Bay Sunset Cruise & Faculty Gala Dinner",
        ],
        eveningEvent: "Biscayne Bay Sunset Cruise & Faculty Gala ✨",
        badge: "DAY 2 · SEPTEMBER 9, 2027",
    },
    {
        day: 3,
        expeditionTag: "FLORIDA ACCORD",
        date: "Friday, September 10, 2027",
        title: "Global Health Resilience, Awards & Closing Conferment",
        theme: "Sustainable Care Delivery, Keynote Honors & Certification",
        rooms: "Biscayne Plenary Hall",
        highlights: [
            "Global Health, Climate Resilience & Tropical Medicine Plenaries",
            "Emerging Investigator & Distinguished Keynote Award Presentations",
            "Official Verified CME / Digital Certificate Conferment Ceremony",
            "Farewell Coastal Brunch & MIA Airport Departure Concierge",
        ],
        eveningEvent: "Art Deco District Cultural Walk & Farewell Brunch 🌊",
        badge: "DAY 3 · SEPTEMBER 10, 2027",
    },
];

function getMiamiTime() {
    try {
        return new Intl.DateTimeFormat("en-US", {
            timeZone: "America/New_York",
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
        }).format(new Date());
    } catch {
        return "EDT UTC-4";
    }
}

export default function MiamiSeriesPage({ onAdminClick }) {
    const [showLandingIntro, setShowLandingIntro] = useState(
        () => typeof window === "undefined" || !window.location.hash
    );
    const [activeDay, setActiveDay] = useState(1);
    const [miamiClock, setMiamiClock] = useState(getMiamiTime);
    const [lightboxImage, setLightboxImage] = useState(null);
    const [abstractModalOpen, setAbstractModalOpen] = useState(false);
    const [selectedModalTrack, setSelectedModalTrack] = useState(MIAMI_EVENT.tracks[0]?.id || "");
    const pageRef = useRef(null);

    const handleIntroDismiss = useCallback(() => {
        setShowLandingIntro(false);
    }, []);

    useEffect(() => {
        const handleNav = () => {
            const currentPath = window.location.pathname.replace(/\/+$/, "") || "/";
            if (currentPath === "/miami-series" && !window.location.hash) {
                setShowLandingIntro(true);
            }
        };
        window.addEventListener("sc:navigate", handleNav);
        return () => window.removeEventListener("sc:navigate", handleNav);
    }, []);

    useEffect(() => {
        const id = setInterval(() => setMiamiClock(getMiamiTime()), 30_000);
        return () => clearInterval(id);
    }, []);

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                    }
                });
            },
            { threshold: 0.1 }
        );
        const elms = pageRef.current?.querySelectorAll(".sc-reveal");
        elms?.forEach((el) => observer.observe(el));
        return () => observer.disconnect();
    }, []);

    return (
        <div ref={pageRef} className="sc-site sc-page">
            {showLandingIntro && <MiamiEntryIntro onComplete={handleIntroDismiss} />}
            <SiteHeader activeSeries="miami-series" onAdminClick={onAdminClick} />

            {/* ─── HERO WITH MIAMI BISCAYNE SKYLINE, OCEAN CANVAS & US FLAG ─── */}
            <section className="sc-miami-hero">
                <HeroCinemaSlideshow
                    accentColor="#22d3ee"
                    slides={[
                        { src: "/images/site/miami_series_cover.jpg", label: "Miami & Biscayne Bay", alt: "Miami skyline over Biscayne Bay at sunset" },
                        { src: "/images/site/miami_hero_art_deco.jpg", label: "Miami Beach Art Deco", alt: "Miami Beach Art Deco oceanfront promenade at dusk" },
                    ]}
                />
                <div className="sc-hero-shade" />
                <div className="sc-hero-grid" />
                <MiamiOceanHeroCanvas />

                <div className="sc-container" style={{ position: "relative", zIndex: 10 }}>
                    <div className="sc-dubai-hero-grid">
                        {/* Left Column */}
                        <div>
                            <div style={{ display: "inline-flex", alignItems: "center", gap: "10px", marginBottom: "14px" }}>
                                <span
                                    style={{
                                        display: "inline-flex",
                                        width: "36px",
                                        height: "5px",
                                        borderRadius: "999px",
                                        overflow: "hidden",
                                        boxShadow: "0 0 12px rgba(6, 182, 212, 0.55)",
                                    }}
                                >
                                    <i style={{ flex: 1, background: "#06B6D4" }} />
                                    <i style={{ flex: 1, background: "#FFFFFF" }} />
                                    <i style={{ flex: 1, background: "#FB7185" }} />
                                </span>
                                <span className="sc-eyebrow" style={{ color: "#a5f3fc", letterSpacing: "0.18em", margin: 0 }}>
                                    SPEAKER CHAPTERS · MIAMI / FLORIDA SERIES · AMERICAS SUMMIT
                                </span>
                            </div>

                            <h1 className="sc-hero-title sc-display" style={{ margin: "10px 0 0", fontSize: "clamp(36px, 5.2vw, 68px)", lineHeight: 1.15 }}>
                                Miami Series <br />
                                <span className="sc-miami-text">{MIAMI_EVENT.dates}</span>
                            </h1>

                            <p className="sc-section-lead" style={{ marginTop: "16px", fontSize: "18px" }}>
                                {MIAMI_EVENT.headline}
                            </p>

                            {/* Feature Chips */}
                            <div className="sc-meta-row" style={{ marginTop: "18px" }}>
                                <div className="sc-meta-chip">
                                    <Calendar size={17} style={{ color: "#22d3ee" }} />
                                    <span><b>Dates:</b> {MIAMI_EVENT.dates}</span>
                                </div>
                                <div className="sc-meta-chip">
                                    <MapPin size={17} style={{ color: "#fb7185" }} />
                                    <span><b>Location:</b> Miami / Florida, USA</span>
                                </div>
                                <div className="sc-meta-chip">
                                    <Clock size={16} style={{ color: "#22d3ee" }} />
                                    <span><b>Miami Time:</b> {miamiClock}</span>
                                </div>
                                <div className="sc-meta-chip">
                                    <Waves size={16} style={{ color: "#fb7185" }} />
                                    <span><b>Coast:</b> Miami Beach · Biscayne Bay</span>
                                </div>
                            </div>

                            {/* Miami Countdown Timer */}
                            <div className="sc-miami-timer">
                                <div className="sc-paris-timer-header" style={{ borderBottomColor: "rgba(34, 211, 238, 0.24)" }}>
                                    <div className="sc-paris-timer-badge" style={{ color: "#a5f3fc" }}>
                                        <span
                                            className="sc-paris-timer-beacon"
                                            style={{ background: "#22d3ee", boxShadow: "0 0 10px #22d3ee" }}
                                        />
                                        <span>Miami / Florida Summit Countdown · 2027</span>
                                    </div>
                                    <div className="sc-paris-timer-target">{MIAMI_EVENT.dates}</div>
                                </div>

                                <div className="flex justify-center items-center py-4 my-1 w-full" style={{ color: "#cffafe" }}>
                                    <VaporCountdown
                                        targetDate="2027-09-08T09:00:00-04:00"
                                        labels={["DAYS", "HOURS", "MINS", "SECS"]}
                                        className="text-cyan-100"
                                    />
                                </div>

                                <div className="sc-paris-timer-footer">
                                    <span>
                                        <Waves size={13} style={{ color: "#fb7185" }} />
                                        <span>Miami Beach · Florida, USA</span>
                                    </span>
                                    <span>Miami Summit 2027 🇺🇸</span>
                                </div>
                            </div>
                        </div>

                        {/* Right Column: Waving US Flag + Miami Coastal Host Card */}
                        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", position: "relative" }}>
                            <div
                                className="sc-hero-halo-pulse"
                                style={{ background: "conic-gradient(from 40deg, rgba(6, 182, 212, 0.34), rgba(251, 113, 133, 0.26), rgba(251, 146, 60, 0.22), rgba(6, 182, 212, 0.34))" }}
                                aria-hidden="true"
                            />

                            <div
                                className="sc-aurora-card"
                                style={{
                                    padding: "26px 26px 24px",
                                    borderRadius: "24px",
                                    background: "linear-gradient(160deg, rgba(6, 182, 212, 0.12), rgba(8, 12, 28, 0.92))",
                                    border: "1px solid rgba(34, 211, 238, 0.38)",
                                    backdropFilter: "blur(24px)",
                                    boxShadow: "0 30px 80px -20px rgba(0,0,0,0.85), 0 0 50px -12px rgba(6, 182, 212, 0.28)",
                                    textAlign: "center",
                                    overflow: "hidden",
                                    maxWidth: "390px",
                                    width: "100%",
                                }}
                            >
                                <div style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "4px 12px", borderRadius: "999px", background: "rgba(6, 182, 212, 0.18)", border: "1px solid rgba(34, 211, 238, 0.38)", marginBottom: "16px", fontSize: "11px", fontWeight: 700, letterSpacing: "0.14em", color: "#a5f3fc" }}>
                                    <Waves size={12} style={{ color: "#fb7185" }} />
                                    <span>🇺🇸 MIAMI / FLORIDA · AMERICAS FLAGSHIP</span>
                                </div>

                                <USFlagAnimation width={240} height={130} />

                                <div style={{ marginTop: "14px" }}>
                                    <div style={{ fontFamily: "var(--sc-display)", fontSize: "24px", fontWeight: 700, color: "#ffffff" }}>
                                        Miami, Florida USA
                                    </div>
                                    <div style={{ fontSize: "12px", color: "#cbd5e1", marginTop: "4px", letterSpacing: "0.05em" }}>
                                        25.7617° N, 80.1918° W · Miami Beach
                                    </div>

                                    <div
                                        style={{
                                            display: "grid",
                                            gridTemplateColumns: "repeat(3, 1fr)",
                                            gap: "8px",
                                            marginTop: "16px",
                                            padding: "12px 8px",
                                            borderRadius: "14px",
                                            background: "rgba(255, 255, 255, 0.04)",
                                            border: "1px solid rgba(34, 211, 238, 0.25)",
                                        }}
                                    >
                                        <div>
                                            <div style={{ fontSize: "15px", fontWeight: 800, color: "#67e8f9" }}>3 Days</div>
                                            <div style={{ fontSize: "10px", color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.08em" }}>Summit</div>
                                        </div>
                                        <div style={{ borderLeft: "1px solid rgba(255,255,255,0.1)", borderRight: "1px solid rgba(255,255,255,0.1)" }}>
                                            <div style={{ fontSize: "15px", fontWeight: 800, color: "#fda4af" }}>140+</div>
                                            <div style={{ fontSize: "10px", color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.08em" }}>Speakers</div>
                                        </div>
                                        <div>
                                            <div style={{ fontSize: "15px", fontWeight: 800, color: "#67e8f9" }}>Sep 8–10</div>
                                            <div style={{ fontSize: "10px", color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.08em" }}>2027</div>
                                        </div>
                                    </div>

                                    <div style={{ marginTop: "16px", display: "flex", gap: "8px", justifyContent: "center" }}>
                                        <button
                                            type="button"
                                            onClick={() => setAbstractModalOpen(true)}
                                            className="sc-btn sc-btn-miami"
                                            style={{ flex: 1, justifyContent: "center", height: "40px", padding: "0 14px", fontSize: "12px", borderRadius: "10px" }}
                                        >
                                            <span>Submit Abstract</span>
                                        </button>
                                        <Link
                                            to="/miami-series/agenda"
                                            style={{
                                                display: "inline-flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                gap: "6px",
                                                height: "40px",
                                                padding: "0 14px",
                                                borderRadius: "10px",
                                                background: "rgba(251, 113, 133, 0.16)",
                                                border: "1px solid rgba(251, 113, 133, 0.36)",
                                                fontSize: "12px",
                                                color: "#fda4af",
                                                fontWeight: 600,
                                                textDecoration: "none",
                                                whiteSpace: "nowrap",
                                            }}
                                        >
                                            <span>Live Agenda →</span>
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ─── MIAMI SPEAKERS DIRECTORY (ISOLATED MIAMI TABLE) ─── */}
            <SeriesSpeakersDirectory
                eventSlug="miami"
                seriesSlug="miami-series"
                cityLabel="Miami"
                flagEmoji="🇺🇸"
                datesLabel={MIAMI_EVENT.dates}
                venueShortLabel="Miami Beach, Florida"
                themeClass="sc-miami-theme"
                titleHighlightClass="sc-miami-text"
                accentHex="#06B6D4"
                accentLightHex="#67e8f9"
                accentBorderRgba="rgba(34, 211, 238, 0.34)"
                eyebrowText="MIAMI / FLORIDA FACULTY · PAN-AMERICAN KEYNOTE DIRECTORY"
                onOpenAbstractModal={() => setAbstractModalOpen(true)}
            />

            {/* ─── RESEARCH PILLARS & TRACKS ─── */}
            <section id="tracks" className="sc-section">
                <div className="sc-container">
                    <div style={{ textAlign: "center", marginBottom: "40px" }} className="sc-reveal">
                        <span className="sc-eyebrow" style={{ color: "#fda4af" }}>MIAMI BEACH SYMPOSIA</span>
                        <h2 className="sc-section-title sc-display">
                            Miami Summit <span className="sc-miami-text">Focus Tracks</span>
                        </h2>
                        <p className="sc-section-lead" style={{ margin: "0 auto" }}>
                            Six dynamic streams connecting clinical leadership, longevity medicine, AI diagnostics, and cross-border health ventures in Florida.
                        </p>
                    </div>

                    <div className="sc-grid-3 sc-reveal">
                        {MIAMI_EVENT.tracks.map((track, idx) => (
                            <div key={track.id} className="sc-miami-track-card sc-aurora-card" style={{ overflow: "hidden" }}>
                                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
                                    <span
                                        style={{
                                            fontSize: "11px",
                                            fontWeight: 700,
                                            letterSpacing: "0.15em",
                                            textTransform: "uppercase",
                                            padding: "4px 10px",
                                            borderRadius: "999px",
                                            background: "rgba(6, 182, 212, 0.16)",
                                            color: "#a5f3fc",
                                            border: "1px solid rgba(34, 211, 238, 0.36)",
                                        }}
                                    >
                                        TRACK 0{idx + 1} · {track.tag}
                                    </span>
                                    <Sparkles size={16} style={{ color: "#fb7185" }} />
                                </div>
                                <h3 style={{ fontSize: "19px", lineHeight: "1.35", marginBottom: "10px", fontFamily: "var(--sc-display)" }}>
                                    {track.title}
                                </h3>
                                <p style={{ color: "var(--sc-muted)", fontSize: "14.5px", lineHeight: "1.6", flex: 1 }}>
                                    {track.desc}
                                </p>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSelectedModalTrack(track.id);
                                        setAbstractModalOpen(true);
                                    }}
                                    style={{
                                        marginTop: "18px",
                                        background: "none",
                                        border: "none",
                                        color: "#22d3ee",
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "8px",
                                        fontSize: "13px",
                                        fontWeight: 600,
                                        cursor: "pointer",
                                        padding: 0,
                                    }}
                                >
                                    <span>Submit proposal for this track</span>
                                    <ArrowRight size={14} />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ─── 3-DAY MIAMI SUMMIT ROADMAP ─── */}
            <section id="agenda" className="sc-section" style={{ background: "rgba(6, 18, 28, 0.55)", borderTop: "1px solid var(--sc-border)" }}>
                <div className="sc-container">
                    <div style={{ textAlign: "center", marginBottom: "36px" }} className="sc-reveal">
                        <span className="sc-eyebrow" style={{ color: "#67e8f9" }}>
                            3-DAY MIAMI PROGRAM · {MIAMI_EVENT.dates.toUpperCase()}
                        </span>
                        <h2 className="sc-section-title sc-display">
                            The Miami <span className="sc-miami-coral-text">3-Day Summit</span>
                        </h2>
                        <p className="sc-section-lead" style={{ margin: "0 auto" }}>
                            Explore plenary sessions, cross-border roundtables, and the Biscayne Bay sunset gala across September 8 – 10, 2027.
                        </p>
                    </div>

                    <div className="sc-paris-agenda-wrap sc-reveal">
                        <div className="sc-paris-day-tabs" style={{ gridTemplateColumns: "repeat(3, minmax(180px, 1fr))" }}>
                            {MIAMI_DAYS_AGENDA.map((d) => (
                                <button
                                    key={d.day}
                                    type="button"
                                    onClick={() => setActiveDay(d.day)}
                                    className={`sc-paris-day-tab ${activeDay === d.day ? "sc-miami-day-tab is-active" : ""}`}
                                >
                                    <span className="sc-paris-day-tab-num">DAY 0{d.day} · {d.expeditionTag}</span>
                                    <span className="sc-paris-day-tab-date">{d.date.split(",")[1]?.trim() || d.date}</span>
                                </button>
                            ))}
                        </div>

                        {(() => {
                            const cur = MIAMI_DAYS_AGENDA.find((d) => d.day === activeDay) || MIAMI_DAYS_AGENDA[0];
                            return (
                                <div key={cur.day} className="sc-paris-day-content">
                                    <div className="sc-paris-day-card">
                                        <div className="sc-paris-day-main">
                                            <div style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "4px 12px", borderRadius: "999px", background: "rgba(6, 182, 212, 0.16)", border: "1px solid rgba(34, 211, 238, 0.38)", fontSize: "11px", fontWeight: 700, letterSpacing: "0.15em", color: "#a5f3fc", marginBottom: "14px" }}>
                                                <span>{cur.badge}</span>
                                            </div>
                                            <h3 style={{ fontFamily: "var(--sc-display)", fontSize: "24px", color: "#ffffff", marginBottom: "8px" }}>
                                                {cur.title}
                                            </h3>
                                            <p style={{ color: "#94a3b8", fontSize: "15px", marginBottom: "20px", fontStyle: "italic" }}>
                                                Theme: {cur.theme}
                                            </p>

                                            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginBottom: "24px" }}>
                                                <span className="sc-meta-chip" style={{ fontSize: "13px", padding: "8px 14px" }}>
                                                    <Calendar size={14} style={{ color: "#22d3ee" }} />
                                                    <span>{cur.date}</span>
                                                </span>
                                                <span className="sc-meta-chip" style={{ fontSize: "13px", padding: "8px 14px" }}>
                                                    <MapPin size={14} style={{ color: "#fb7185" }} />
                                                    <span>{cur.rooms}</span>
                                                </span>
                                            </div>

                                            <h4 style={{ fontSize: "13px", textTransform: "uppercase", letterSpacing: "0.14em", color: "#cbd5e1", fontWeight: 700, marginBottom: "12px" }}>
                                                Program Highlights &amp; Plenaries
                                            </h4>
                                            <ul className="sc-check-list">
                                                {cur.highlights.map((h, i) => (
                                                    <li key={i}>
                                                        <CheckCircle2 size={18} style={{ color: "#22d3ee" }} />
                                                        <span>{h}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>

                                        <div className="sc-paris-day-side">
                                            <div>
                                                <div style={{ fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.16em", color: "#fda4af", marginBottom: "6px" }}>
                                                    SPECIAL EVENING PROGRAM
                                                </div>
                                                <h4 style={{ fontFamily: "var(--sc-display)", fontSize: "20px", color: "#ffffff", marginBottom: "12px" }}>
                                                    {cur.eveningEvent}
                                                </h4>
                                                <p style={{ color: "var(--sc-muted)", fontSize: "13.5px", lineHeight: "1.6" }}>
                                                    Curated exclusively for confirmed Miami Series speakers, research chairs, and accompanying guests.
                                                </p>
                                            </div>

                                            <div style={{ marginTop: "24px", paddingTop: "18px", borderTop: "1px solid rgba(255, 255, 255, 0.08)" }}>
                                                <button
                                                    type="button"
                                                    onClick={() => setAbstractModalOpen(true)}
                                                    className="sc-btn sc-btn-miami"
                                                    style={{ width: "100%", justifyContent: "center", height: "46px", fontSize: "13.5px" }}
                                                >
                                                    <FileText size={15} />
                                                    <span>Apply to Present in Miami</span>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })()}
                    </div>
                </div>
            </section>

            {/* ─── ABOUT MIAMI SERIES & VENUE ─── */}
            <section id="about" className="sc-section" style={{ borderTop: "1px solid var(--sc-border)" }}>
                <div className="sc-container">
                    <div className="sc-split sc-reveal">
                        <div>
                            <span className="sc-eyebrow" style={{ color: "#67e8f9" }}>SUMMIT OVERVIEW &amp; VENUE</span>
                            <h2 className="sc-section-title sc-display">
                                Miami Beach Venue &amp; <span className="sc-miami-text">Coastal Stay</span>
                            </h2>
                            {MIAMI_EVENT.about.map((p, idx) => (
                                <p key={idx} style={{ color: "#d2d6ea", fontSize: "16px", lineHeight: "1.75", marginBottom: "14px" }}>
                                    {p}
                                </p>
                            ))}

                            <ul className="sc-check-list" style={{ marginTop: "18px" }}>
                                {MIAMI_EVENT.hotel.highlights.map((h, i) => (
                                    <li key={i}>
                                        <CheckCircle2 size={18} style={{ color: "#22d3ee" }} />
                                        <span>{h}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div
                            className="sc-card"
                            style={{
                                background: "linear-gradient(145deg, rgba(6, 182, 212, 0.12), rgba(6, 14, 28, 0.9))",
                                borderColor: "rgba(34, 211, 238, 0.34)",
                                padding: "36px",
                            }}
                        >
                            <h3 style={{ fontFamily: "var(--sc-display)", fontSize: "24px", marginBottom: "22px" }}>
                                Miami Series at a Glance
                            </h3>
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "18px" }}>
                                {MIAMI_EVENT.stats.map((stat, i) => (
                                    <div key={i} style={{ padding: "16px", borderRadius: "16px", background: "rgba(255,255,255,0.04)", border: "1px solid var(--sc-border)" }}>
                                        <div style={{ fontFamily: "var(--sc-display)", fontSize: "38px", color: "#22d3ee", fontWeight: 700, lineHeight: 1 }}>
                                            {stat.value}{stat.suffix}
                                        </div>
                                        <div style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.14em", color: "var(--sc-muted)", marginTop: "8px" }}>
                                            {stat.label}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div style={{ marginTop: "24px", paddingTop: "18px", borderTop: "1px solid var(--sc-border)", display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "13px" }}>
                                <span style={{ color: "var(--sc-muted)" }}>Host Destination:</span>
                                <span style={{ fontWeight: 600, color: "#fff" }}>Miami / Florida, USA 🇺🇸</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ─── SPEAKER PROVISIONS ─── */}
            <section id="provided" className="sc-section" style={{ background: "rgba(6, 18, 28, 0.45)", borderTop: "1px solid var(--sc-border)" }}>
                <div className="sc-container">
                    <div style={{ textAlign: "center", marginBottom: "46px" }} className="sc-reveal">
                        <span className="sc-eyebrow" style={{ color: "#fda4af" }}>SPEAKER CONCIERGE PACKAGE</span>
                        <h2 className="sc-section-title sc-display">
                            What is <span className="sc-miami-text">Provided</span> in Miami
                        </h2>
                    </div>

                    <div className="sc-grid-4 sc-reveal">
                        {MIAMI_EVENT.provided.map((item, i) => {
                            const IconComp = ICON_MAP[item.icon] || Award;
                            return (
                                <div key={i} className="sc-card">
                                    <div className="sc-icon-bubble" style={{ color: "#22d3ee", background: "rgba(6, 182, 212, 0.14)" }}>
                                        <IconComp size={24} />
                                    </div>
                                    <h3>{item.title}</h3>
                                    <p>{item.text}</p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* ─── MIAMI EXPERIENCE GALLERY ─── */}
            <section id="gallery" className="sc-section">
                <div className="sc-container">
                    <div style={{ textAlign: "center", marginBottom: "40px" }} className="sc-reveal">
                        <span className="sc-eyebrow" style={{ color: "#67e8f9" }}>FLORIDA COASTAL LANDMARKS</span>
                        <h2 className="sc-section-title sc-display">
                            Experience <span className="sc-miami-coral-text">Miami &amp; Biscayne Bay</span>
                        </h2>
                    </div>

                    <div className="sc-gallery sc-reveal">
                        {MIAMI_EVENT.gallery.map((img, idx) => (
                            <figure key={idx} onClick={() => setLightboxImage(img)}>
                                <img src={img.src} alt={img.title} loading="lazy" />
                                <figcaption>
                                    <span>{img.title}</span>
                                </figcaption>
                            </figure>
                        ))}
                    </div>
                </div>
            </section>

            {lightboxImage && (
                <div className="sc-lightbox" onClick={() => setLightboxImage(null)}>
                    <button type="button" onClick={() => setLightboxImage(null)} className="sc-burger" style={{ background: "rgba(255,255,255,0.15)" }}>
                        <X size={22} />
                    </button>
                    <div onClick={(e) => e.stopPropagation()} style={{ textAlign: "center" }}>
                        <img src={lightboxImage.src} alt={lightboxImage.title} />
                        <h4 style={{ color: "#fff", marginTop: "16px", fontFamily: "var(--sc-display)", fontSize: "22px" }}>
                            {lightboxImage.title}
                        </h4>
                    </div>
                </div>
            )}

            <SeriesAbstractModal
                isOpen={abstractModalOpen}
                onClose={() => setAbstractModalOpen(false)}
                seriesLabel="Miami Series 2027"
                subtitle="Join the Pan-American & international faculty stage in Miami, Florida on September 8 – 10, 2027. Accepted keynotes receive Miami Beach accommodation, verified credentials, and Biscayne gala access."
                tracks={MIAMI_EVENT.tracks}
                defaultTrackId={selectedModalTrack}
                namePlaceholder="e.g. Dr. Carlos Mendoza, MD, FACC"
                emailPlaceholder="e.g. c.mendoza@med.miami.edu"
                institutionPlaceholder="e.g. University of Miami Miller School of Medicine"
                titlePlaceholder="e.g. Next-Generation Longevity & Regenerative Protocols"
                accentColor="#22d3ee"
                accentBorder="rgba(34, 211, 238, 0.42)"
                titleClass="sc-miami-text"
                buttonClass="sc-btn sc-btn-miami"
            />

            <SiteFooter onAdminClick={onAdminClick} />
        </div>
    );
}
