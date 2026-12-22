import React, { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "../router";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";
import USFlagAnimation from "../components/USFlagAnimation";
import HeroCinemaSlideshow from "../components/HeroCinemaSlideshow";
import { NewYorkEntryIntro, ManhattanSkylineHeroCanvas } from "../components/NewYorkVibesAnimation";
import SeriesAbstractModal from "../components/SeriesAbstractModal";
import SeriesSpeakersDirectory from "../components/SeriesSpeakersDirectory";
import { VaporCountdown } from "@/components/ui/countdown-vapor-digits";
import { NEWYORK_EVENT } from "../seriesData";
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
    Building2,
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

const NEWYORK_DAYS_AGENDA = [
    {
        day: 1,
        expeditionTag: "MIDTOWN OPENING",
        date: "Monday, March 8, 2027",
        title: "Manhattan Opening Convocation, Clinical AI & Biotech Ventures",
        theme: "Translating Breakthrough Science into Global Clinical Impact",
        rooms: "Manhattan Plenary Hall & Room 1",
        highlights: [
            "Opening Keynote Convocation & East Coast Academic Leadership Address",
            "Clinical AI Foundation Models, Automated Diagnostics & FDA Pathways",
            "Wall Street Biotech Ventures & Hospital Innovation Roundtable",
            "Evening: Midtown Skyline Welcome Reception & Faculty Networking",
        ],
        eveningEvent: "Manhattan Skyline Welcome Reception 🗽",
        badge: "DAY 1 · MARCH 8, 2027",
    },
    {
        day: 2,
        expeditionTag: "GLOBAL ACCORD",
        date: "Tuesday, March 9, 2027",
        title: "Precision Oncology, Surgical Robotics & New York Honors Gala",
        theme: "Next-Generation Therapeutics, Global Health Policy & Awards",
        rooms: "Manhattan Plenary Hall & Room 2",
        highlights: [
            "Precision Oncology, Genomics & Targeted Cell Therapy Symposia",
            "Robotic & Minimally Invasive Surgery Live Case Perspectives",
            "Global Health Equity & International Clinical Collaboration Panel",
            "Official ACCME / CPD Digital Certificate Conferment & Closing Awards",
        ],
        eveningEvent: "New York Executive Closing Dinner & Hudson Twilight Tour ✨",
        badge: "DAY 2 · MARCH 9, 2027",
    },
];

function getNewYorkTime() {
    try {
        return new Intl.DateTimeFormat("en-US", {
            timeZone: "America/New_York",
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
        }).format(new Date());
    } catch {
        return "EST UTC-5";
    }
}

export default function NewYorkSeriesPage({ onAdminClick }) {
    const [showLandingIntro, setShowLandingIntro] = useState(
        () => typeof window === "undefined" || !window.location.hash
    );
    const [activeDay, setActiveDay] = useState(1);
    const [nycClock, setNycClock] = useState(getNewYorkTime);
    const [lightboxImage, setLightboxImage] = useState(null);
    const [abstractModalOpen, setAbstractModalOpen] = useState(false);
    const [selectedModalTrack, setSelectedModalTrack] = useState(NEWYORK_EVENT.tracks[0]?.id || "");
    const pageRef = useRef(null);

    const handleIntroDismiss = useCallback(() => {
        setShowLandingIntro(false);
    }, []);

    useEffect(() => {
        const handleNav = () => {
            const currentPath = window.location.pathname.replace(/\/+$/, "") || "/";
            if (currentPath === "/newyork-series" && !window.location.hash) {
                setShowLandingIntro(true);
            }
        };
        window.addEventListener("sc:navigate", handleNav);
        return () => window.removeEventListener("sc:navigate", handleNav);
    }, []);

    useEffect(() => {
        const id = setInterval(() => setNycClock(getNewYorkTime()), 30_000);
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
            {showLandingIntro && <NewYorkEntryIntro onComplete={handleIntroDismiss} />}
            <SiteHeader activeSeries="newyork-series" onAdminClick={onAdminClick} />

            {/* ─── HERO WITH MANHATTAN TWILIGHT SKYLINE & US FLAG ─── */}
            <section className="sc-newyork-hero">
                <HeroCinemaSlideshow
                    accentColor="#38bdf8"
                    slides={[
                        { src: "/images/site/newyork_series_cover.jpg", label: "Manhattan Twilight Skyline", alt: "Manhattan skyline illuminated over the Hudson River at twilight" },
                        { src: "/images/site/newyork_hero_statue_liberty.jpg", label: "Statue of Liberty & Harbor", alt: "Statue of Liberty with Lower Manhattan financial district at dusk" },
                    ]}
                />
                <div className="sc-hero-shade" />
                <div className="sc-hero-grid" />
                <ManhattanSkylineHeroCanvas />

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
                                        boxShadow: "0 0 12px rgba(14, 165, 233, 0.55)",
                                    }}
                                >
                                    <i style={{ flex: 1, background: "#0A3161" }} />
                                    <i style={{ flex: 1, background: "#FFFFFF" }} />
                                    <i style={{ flex: 1, background: "#B31942" }} />
                                </span>
                                <span className="sc-eyebrow" style={{ color: "#bae6fd", letterSpacing: "0.18em", margin: 0 }}>
                                    SPEAKER CHAPTERS · NEW YORK SERIES · US EAST COAST SUMMIT
                                </span>
                            </div>

                            <h1 className="sc-hero-title sc-display" style={{ margin: "10px 0 0", fontSize: "clamp(36px, 5.2vw, 68px)", lineHeight: 1.15 }}>
                                New York Series <br />
                                <span className="sc-ny-text">{NEWYORK_EVENT.dates}</span>
                            </h1>

                            <p className="sc-section-lead" style={{ marginTop: "16px", fontSize: "18px" }}>
                                {NEWYORK_EVENT.headline}
                            </p>

                            {/* Feature Chips */}
                            <div className="sc-meta-row" style={{ marginTop: "18px" }}>
                                <div className="sc-meta-chip">
                                    <Calendar size={17} style={{ color: "#38bdf8" }} />
                                    <span><b>Dates:</b> {NEWYORK_EVENT.dates}</span>
                                </div>
                                <div className="sc-meta-chip">
                                    <MapPin size={17} style={{ color: "#fbbf24" }} />
                                    <span><b>Location:</b> New York, USA</span>
                                </div>
                                <div className="sc-meta-chip">
                                    <Clock size={16} style={{ color: "#38bdf8" }} />
                                    <span><b>New York Time:</b> {nycClock}</span>
                                </div>
                                <div className="sc-meta-chip">
                                    <Building2 size={16} style={{ color: "#fbbf24" }} />
                                    <span><b>Hub:</b> Midtown Manhattan</span>
                                </div>
                            </div>

                            {/* Manhattan Countdown Timer */}
                            <div className="sc-newyork-timer">
                                <div className="sc-paris-timer-header" style={{ borderBottomColor: "rgba(56, 189, 248, 0.24)" }}>
                                    <div className="sc-paris-timer-badge" style={{ color: "#bae6fd" }}>
                                        <span
                                            className="sc-paris-timer-beacon"
                                            style={{ background: "#38bdf8", boxShadow: "0 0 10px #38bdf8" }}
                                        />
                                        <span>New York Summit Countdown · 2027</span>
                                    </div>
                                    <div className="sc-paris-timer-target">{NEWYORK_EVENT.dates}</div>
                                </div>

                                <div className="flex justify-center items-center py-4 my-1 w-full" style={{ color: "#e0f2fe" }}>
                                    <VaporCountdown
                                        targetDate="2027-03-08T09:00:00-05:00"
                                        labels={["DAYS", "HOURS", "MINS", "SECS"]}
                                        className="text-sky-100"
                                    />
                                </div>

                                <div className="sc-paris-timer-footer">
                                    <span>
                                        <Building2 size={13} style={{ color: "#fbbf24" }} />
                                        <span>Midtown Manhattan · New York, USA</span>
                                    </span>
                                    <span>New York Summit 2027 🇺🇸</span>
                                </div>
                            </div>
                        </div>

                        {/* Right Column: Waving US Flag + Manhattan Host Card */}
                        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", position: "relative" }}>
                            <div
                                className="sc-hero-halo-pulse"
                                style={{ background: "conic-gradient(from 40deg, rgba(14, 165, 233, 0.34), rgba(251, 191, 36, 0.24), rgba(37, 99, 235, 0.28), rgba(14, 165, 233, 0.34))" }}
                                aria-hidden="true"
                            />

                            <div
                                className="sc-aurora-card"
                                style={{
                                    padding: "26px 26px 24px",
                                    borderRadius: "24px",
                                    background: "linear-gradient(160deg, rgba(14, 165, 233, 0.12), rgba(8, 12, 28, 0.92))",
                                    border: "1px solid rgba(56, 189, 248, 0.36)",
                                    backdropFilter: "blur(24px)",
                                    boxShadow: "0 30px 80px -20px rgba(0,0,0,0.85), 0 0 50px -12px rgba(14, 165, 233, 0.28)",
                                    textAlign: "center",
                                    overflow: "hidden",
                                    maxWidth: "390px",
                                    width: "100%",
                                }}
                            >
                                <div style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "4px 12px", borderRadius: "999px", background: "rgba(14, 165, 233, 0.18)", border: "1px solid rgba(56, 189, 248, 0.38)", marginBottom: "16px", fontSize: "11px", fontWeight: 700, letterSpacing: "0.14em", color: "#bae6fd" }}>
                                    <Building2 size={12} style={{ color: "#fbbf24" }} />
                                    <span>🇺🇸 NEW YORK · MANHATTAN FLAGSHIP</span>
                                </div>

                                <USFlagAnimation width={240} height={130} />

                                <div style={{ marginTop: "14px" }}>
                                    <div style={{ fontFamily: "var(--sc-display)", fontSize: "24px", fontWeight: 700, color: "#ffffff" }}>
                                        New York, USA
                                    </div>
                                    <div style={{ fontSize: "12px", color: "#cbd5e1", marginTop: "4px", letterSpacing: "0.05em" }}>
                                        40.7128° N, 74.0060° W · Midtown Manhattan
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
                                            border: "1px solid rgba(56, 189, 248, 0.25)",
                                        }}
                                    >
                                        <div>
                                            <div style={{ fontSize: "15px", fontWeight: 800, color: "#7dd3fc" }}>2 Days</div>
                                            <div style={{ fontSize: "10px", color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.08em" }}>Summit</div>
                                        </div>
                                        <div style={{ borderLeft: "1px solid rgba(255,255,255,0.1)", borderRight: "1px solid rgba(255,255,255,0.1)" }}>
                                            <div style={{ fontSize: "15px", fontWeight: 800, color: "#fde68a" }}>120+</div>
                                            <div style={{ fontSize: "10px", color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.08em" }}>Speakers</div>
                                        </div>
                                        <div>
                                            <div style={{ fontSize: "15px", fontWeight: 800, color: "#7dd3fc" }}>Mar 8–9</div>
                                            <div style={{ fontSize: "10px", color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.08em" }}>2027</div>
                                        </div>
                                    </div>

                                    <div style={{ marginTop: "16px", display: "flex", gap: "8px", justifyContent: "center" }}>
                                        <button
                                            type="button"
                                            onClick={() => setAbstractModalOpen(true)}
                                            className="sc-btn sc-btn-ny"
                                            style={{ flex: 1, justifyContent: "center", height: "40px", padding: "0 14px", fontSize: "12px", borderRadius: "10px" }}
                                        >
                                            <span>Submit Abstract</span>
                                        </button>
                                        <Link
                                            to="/newyork-series/agenda"
                                            style={{
                                                display: "inline-flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                gap: "6px",
                                                height: "40px",
                                                padding: "0 14px",
                                                borderRadius: "10px",
                                                background: "rgba(251, 191, 36, 0.14)",
                                                border: "1px solid rgba(251, 191, 36, 0.36)",
                                                fontSize: "12px",
                                                color: "#fde68a",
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

            {/* ─── NEW YORK SPEAKERS DIRECTORY (ISOLATED NEW YORK TABLE) ─── */}
            <SeriesSpeakersDirectory
                eventSlug="newyork"
                seriesSlug="newyork-series"
                cityLabel="New York"
                flagEmoji="🇺🇸"
                datesLabel={NEWYORK_EVENT.dates}
                venueShortLabel="Midtown Manhattan, NY"
                themeClass="sc-newyork-theme"
                titleHighlightClass="sc-ny-text"
                accentHex="#0EA5E9"
                accentLightHex="#7dd3fc"
                accentBorderRgba="rgba(56, 189, 248, 0.32)"
                eyebrowText="NEW YORK FACULTY · EAST COAST KEYNOTE DIRECTORY"
                onOpenAbstractModal={() => setAbstractModalOpen(true)}
            />

            {/* ─── RESEARCH PILLARS & TRACKS ─── */}
            <section id="tracks" className="sc-section">
                <div className="sc-container">
                    <div style={{ textAlign: "center", marginBottom: "40px" }} className="sc-reveal">
                        <span className="sc-eyebrow" style={{ color: "#fde68a" }}>MANHATTAN SYMPOSIA</span>
                        <h2 className="sc-section-title sc-display">
                            New York Summit <span className="sc-ny-text">Focus Tracks</span>
                        </h2>
                        <p className="sc-section-lead" style={{ margin: "0 auto" }}>
                            Six interdisciplinary streams uniting clinical AI, biotech ventures, oncology, and global health leadership in New York City.
                        </p>
                    </div>

                    <div className="sc-grid-3 sc-reveal">
                        {NEWYORK_EVENT.tracks.map((track, idx) => (
                            <div key={track.id} className="sc-newyork-track-card sc-aurora-card" style={{ overflow: "hidden" }}>
                                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
                                    <span
                                        style={{
                                            fontSize: "11px",
                                            fontWeight: 700,
                                            letterSpacing: "0.15em",
                                            textTransform: "uppercase",
                                            padding: "4px 10px",
                                            borderRadius: "999px",
                                            background: "rgba(14, 165, 233, 0.16)",
                                            color: "#bae6fd",
                                            border: "1px solid rgba(56, 189, 248, 0.34)",
                                        }}
                                    >
                                        TRACK 0{idx + 1} · {track.tag}
                                    </span>
                                    <Sparkles size={16} style={{ color: "#fbbf24" }} />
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
                                        color: "#38bdf8",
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

            {/* ─── 2-DAY NEW YORK SUMMIT ROADMAP ─── */}
            <section id="agenda" className="sc-section" style={{ background: "rgba(6, 14, 28, 0.55)", borderTop: "1px solid var(--sc-border)" }}>
                <div className="sc-container">
                    <div style={{ textAlign: "center", marginBottom: "36px" }} className="sc-reveal">
                        <span className="sc-eyebrow" style={{ color: "#7dd3fc" }}>
                            2-DAY NEW YORK PROGRAM · {NEWYORK_EVENT.dates.toUpperCase()}
                        </span>
                        <h2 className="sc-section-title sc-display">
                            The Manhattan <span className="sc-ny-gold-text">2-Day Summit</span>
                        </h2>
                        <p className="sc-section-lead" style={{ margin: "0 auto" }}>
                            Explore keynote plenaries, executive roundtables, and evening skyline receptions across March 8 – 9, 2027.
                        </p>
                    </div>

                    <div className="sc-paris-agenda-wrap sc-reveal">
                        <div className="sc-paris-day-tabs" style={{ gridTemplateColumns: "repeat(2, minmax(200px, 1fr))" }}>
                            {NEWYORK_DAYS_AGENDA.map((d) => (
                                <button
                                    key={d.day}
                                    type="button"
                                    onClick={() => setActiveDay(d.day)}
                                    className={`sc-paris-day-tab ${activeDay === d.day ? "sc-newyork-day-tab is-active" : ""}`}
                                >
                                    <span className="sc-paris-day-tab-num">DAY 0{d.day} · {d.expeditionTag}</span>
                                    <span className="sc-paris-day-tab-date">{d.date}</span>
                                </button>
                            ))}
                        </div>

                        {(() => {
                            const cur = NEWYORK_DAYS_AGENDA.find((d) => d.day === activeDay) || NEWYORK_DAYS_AGENDA[0];
                            return (
                                <div key={cur.day} className="sc-paris-day-content">
                                    <div className="sc-paris-day-card">
                                        <div className="sc-paris-day-main">
                                            <div style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "4px 12px", borderRadius: "999px", background: "rgba(14, 165, 233, 0.16)", border: "1px solid rgba(56, 189, 248, 0.38)", fontSize: "11px", fontWeight: 700, letterSpacing: "0.15em", color: "#bae6fd", marginBottom: "14px" }}>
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
                                                    <Calendar size={14} style={{ color: "#38bdf8" }} />
                                                    <span>{cur.date}</span>
                                                </span>
                                                <span className="sc-meta-chip" style={{ fontSize: "13px", padding: "8px 14px" }}>
                                                    <MapPin size={14} style={{ color: "#fbbf24" }} />
                                                    <span>{cur.rooms}</span>
                                                </span>
                                            </div>

                                            <h4 style={{ fontSize: "13px", textTransform: "uppercase", letterSpacing: "0.14em", color: "#cbd5e1", fontWeight: 700, marginBottom: "12px" }}>
                                                Program Highlights &amp; Plenaries
                                            </h4>
                                            <ul className="sc-check-list">
                                                {cur.highlights.map((h, i) => (
                                                    <li key={i}>
                                                        <CheckCircle2 size={18} style={{ color: "#38bdf8" }} />
                                                        <span>{h}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>

                                        <div className="sc-paris-day-side">
                                            <div>
                                                <div style={{ fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.16em", color: "#fde68a", marginBottom: "6px" }}>
                                                    SPECIAL EVENING PROGRAM
                                                </div>
                                                <h4 style={{ fontFamily: "var(--sc-display)", fontSize: "20px", color: "#ffffff", marginBottom: "12px" }}>
                                                    {cur.eveningEvent}
                                                </h4>
                                                <p style={{ color: "var(--sc-muted)", fontSize: "13.5px", lineHeight: "1.6" }}>
                                                    Curated exclusively for confirmed New York Series speakers, session chairs, and accompanying guests.
                                                </p>
                                            </div>

                                            <div style={{ marginTop: "24px", paddingTop: "18px", borderTop: "1px solid rgba(255, 255, 255, 0.08)" }}>
                                                <button
                                                    type="button"
                                                    onClick={() => setAbstractModalOpen(true)}
                                                    className="sc-btn sc-btn-ny"
                                                    style={{ width: "100%", justifyContent: "center", height: "46px", fontSize: "13.5px" }}
                                                >
                                                    <FileText size={15} />
                                                    <span>Apply to Present in New York</span>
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

            {/* ─── ABOUT NEW YORK SERIES & VENUE ─── */}
            <section id="about" className="sc-section" style={{ borderTop: "1px solid var(--sc-border)" }}>
                <div className="sc-container">
                    <div className="sc-split sc-reveal">
                        <div>
                            <span className="sc-eyebrow" style={{ color: "#7dd3fc" }}>SUMMIT OVERVIEW &amp; VENUE</span>
                            <h2 className="sc-section-title sc-display">
                                Manhattan Venue &amp; <span className="sc-ny-text">Executive Stay</span>
                            </h2>
                            {NEWYORK_EVENT.about.map((p, idx) => (
                                <p key={idx} style={{ color: "#d2d6ea", fontSize: "16px", lineHeight: "1.75", marginBottom: "14px" }}>
                                    {p}
                                </p>
                            ))}

                            <ul className="sc-check-list" style={{ marginTop: "18px" }}>
                                {NEWYORK_EVENT.hotel.highlights.map((h, i) => (
                                    <li key={i}>
                                        <CheckCircle2 size={18} style={{ color: "#38bdf8" }} />
                                        <span>{h}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div
                            className="sc-card"
                            style={{
                                background: "linear-gradient(145deg, rgba(14, 165, 233, 0.12), rgba(6, 12, 26, 0.9))",
                                borderColor: "rgba(56, 189, 248, 0.32)",
                                padding: "36px",
                            }}
                        >
                            <h3 style={{ fontFamily: "var(--sc-display)", fontSize: "24px", marginBottom: "22px" }}>
                                New York Series at a Glance
                            </h3>
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "18px" }}>
                                {NEWYORK_EVENT.stats.map((stat, i) => (
                                    <div key={i} style={{ padding: "16px", borderRadius: "16px", background: "rgba(255,255,255,0.04)", border: "1px solid var(--sc-border)" }}>
                                        <div style={{ fontFamily: "var(--sc-display)", fontSize: "38px", color: "#38bdf8", fontWeight: 700, lineHeight: 1 }}>
                                            {stat.value}{stat.suffix}
                                        </div>
                                        <div style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.14em", color: "var(--sc-muted)", marginTop: "8px" }}>
                                            {stat.label}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div style={{ marginTop: "24px", paddingTop: "18px", borderTop: "1px solid var(--sc-border)", display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "13px" }}>
                                <span style={{ color: "var(--sc-muted)" }}>Host City:</span>
                                <span style={{ fontWeight: 600, color: "#fff" }}>New York, USA 🇺🇸</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ─── SPEAKER PROVISIONS ─── */}
            <section id="provided" className="sc-section" style={{ background: "rgba(6, 14, 28, 0.45)", borderTop: "1px solid var(--sc-border)" }}>
                <div className="sc-container">
                    <div style={{ textAlign: "center", marginBottom: "46px" }} className="sc-reveal">
                        <span className="sc-eyebrow" style={{ color: "#fde68a" }}>SPEAKER CONCIERGE PACKAGE</span>
                        <h2 className="sc-section-title sc-display">
                            What is <span className="sc-ny-text">Provided</span> in New York
                        </h2>
                    </div>

                    <div className="sc-grid-4 sc-reveal">
                        {NEWYORK_EVENT.provided.map((item, i) => {
                            const IconComp = ICON_MAP[item.icon] || Award;
                            return (
                                <div key={i} className="sc-card">
                                    <div className="sc-icon-bubble" style={{ color: "#38bdf8", background: "rgba(14, 165, 233, 0.14)" }}>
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

            {/* ─── NEW YORK EXPERIENCE GALLERY ─── */}
            <section id="gallery" className="sc-section">
                <div className="sc-container">
                    <div style={{ textAlign: "center", marginBottom: "40px" }} className="sc-reveal">
                        <span className="sc-eyebrow" style={{ color: "#7dd3fc" }}>NEW YORK LANDMARKS</span>
                        <h2 className="sc-section-title sc-display">
                            Experience <span className="sc-ny-gold-text">New York City</span>
                        </h2>
                    </div>

                    <div className="sc-gallery sc-reveal">
                        {NEWYORK_EVENT.gallery.map((img, idx) => (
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
                seriesLabel="New York Series 2027"
                subtitle="Join the international faculty stage in Midtown Manhattan on March 8 – 9, 2027. Accepted keynotes receive hotel accommodation, verified credentials, and executive networking access."
                tracks={NEWYORK_EVENT.tracks}
                defaultTrackId={selectedModalTrack}
                namePlaceholder="e.g. Dr. Elena Vance, MD, PhD"
                emailPlaceholder="e.g. elena.vance@columbia.edu"
                institutionPlaceholder="e.g. Mount Sinai / Columbia University Medical Center"
                titlePlaceholder="e.g. Foundation AI Models in Clinical Diagnostics"
                accentColor="#38bdf8"
                accentBorder="rgba(56, 189, 248, 0.42)"
                titleClass="sc-ny-text"
                buttonClass="sc-btn sc-btn-ny"
            />

            <SiteFooter onAdminClick={onAdminClick} />
        </div>
    );
}
