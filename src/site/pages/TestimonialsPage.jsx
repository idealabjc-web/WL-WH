import React, { useState, useEffect, useMemo } from "react";
import { Link } from "../router";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";
import {
    Sparkles,
    Star,
    ZoomIn,
    ZoomOut,
    X,
    ChevronLeft,
    ChevronRight,
    CheckCircle2,
    Search,
    Globe2,
    LayoutGrid,
    Columns,
    Award,
    Users,
    ArrowUpRight,
} from "lucide-react";
import {
    getFrontendTestimonials,
    getUniqueWallSpeakers,
    normalizeSpeakerMatchKey,
} from "../testimonialsData";
import { fetchPublicSpeakers, speakerSlug } from "../publicApi";
import { getCountryFlagUrl } from "../../utils/countryFlags";
import VortexDustFall from "@/components/ui/vortex-dust-fall";

export default function TestimonialsPage({ onAdminClick }) {
    const [searchTerm, setSearchTerm] = useState("");
    const [viewMode, setViewMode] = useState("masonry"); // "masonry" | "contain"
    const [activeIndex, setActiveIndex] = useState(null);
    const [isZoomed, setIsZoomed] = useState(false);
    const [registeredSpeakers, setRegisteredSpeakers] = useState([]);

    const rawWallItems = useMemo(() => getFrontendTestimonials(), []);
    const uniqueSpeakers = useMemo(() => getUniqueWallSpeakers(rawWallItems), [rawWallItems]);

    // Ensure page always starts from the top
    useEffect(() => {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }, []);

    // Enrich Speaker Wall cards with registered speaker portraits & flags when matched
    useEffect(() => {
        let mounted = true;
        fetchPublicSpeakers("all")
            .then((list) => {
                if (mounted && Array.isArray(list)) {
                    setRegisteredSpeakers(list);
                }
            })
            .catch(() => { });
        return () => {
            mounted = false;
        };
    }, []);

    const enrichedItems = useMemo(() => {
        if (registeredSpeakers.length === 0) return rawWallItems;

        const lookup = registeredSpeakers.map((s) => ({
            ...s,
            normName: normalizeSpeakerMatchKey(s.name),
        }));

        return rawWallItems.map((item) => {
            if (!item.hasCustomName || !item.normKey) return item;
            const match = lookup.find(
                (s) =>
                    s.normName === item.normKey ||
                    (s.normName.length > 5 &&
                        item.normKey.length > 5 &&
                        (s.normName.includes(item.normKey) || item.normKey.includes(s.normName)))
            );
            if (!match) return item;

            const portalBase = match.eventSlug === "paris" ? "/paris-series" : "/dubai-series";
            const slug = match.slug || speakerSlug(match);
            return {
                ...item,
                photoUrl: match.photoUrl || null,
                country: item.country || match.country || "",
                flagUrl: getCountryFlagUrl(item.country || match.country || "", "w40"),
                affiliation: match.tag || item.affiliation,
                portalUrl: `${portalBase}/${slug}`,
                chapterBadge: match.eventSlug === "paris" ? "Paris Chapter" : "Dubai Chapter",
            };
        });
    }, [rawWallItems, registeredSpeakers]);

    const filtered = useMemo(() => {
        if (!searchTerm.trim()) return enrichedItems;
        const q = searchTerm.toLowerCase().trim();
        return enrichedItems.filter(
            (item) =>
                item.speakerName.toLowerCase().includes(q) ||
                item.affiliation.toLowerCase().includes(q) ||
                (item.country && item.country.toLowerCase().includes(q)) ||
                (item.chapterBadge && item.chapterBadge.toLowerCase().includes(q))
        );
    }, [enrichedItems, searchTerm]);

    // Reset zoom when switching active image
    useEffect(() => {
        setIsZoomed(false);
    }, [activeIndex]);

    // Keyboard navigation for Lightbox
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (activeIndex === null || filtered.length === 0) return;
            if (e.key === "Escape") setActiveIndex(null);
            if (e.key === "ArrowRight") setActiveIndex((prev) => (prev + 1) % filtered.length);
            if (e.key === "ArrowLeft") setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [activeIndex, filtered.length]);

    const activeItem = activeIndex !== null ? filtered[activeIndex] : null;

    return (
        <div className="sc-site sc-page">
            <SiteHeader activePage="speaker-wall" onAdminClick={onAdminClick} />

            {/* ─── EDITORIAL FUNNEL PLUME HERO ────────────────────── */}
            <section className="sc-wall-hero">
                {/* WebGL Luminous Dual-Spectrum Funnel Plume */}
                <VortexDustFall
                    background="transparent"
                    colorBottom="#FFF0B3"
                    colorMid1="#FF8B2E"
                    colorMid2="#E0325A"
                    colorTop="#B82A82"
                    coolBottom="#33FFD0"
                    coolMid="#18C9AE"
                    coolTop="#128A91"
                    density={175}
                    dotSize={112}
                    speed={6}
                    centerX={0.69}
                    spin={8}
                    scatter={85}
                    style={{
                        position: "absolute",
                        inset: 0,
                        width: "100%",
                        height: "100%",
                        zIndex: 0,
                    }}
                />

                {/* Ultra-subtle far-left edge vignette so the full V-flared emerald-teal & crimson plume remains clearly visible behind the headline */}
                <div
                    aria-hidden="true"
                    style={{
                        position: "absolute",
                        inset: 0,
                        zIndex: 1,
                        pointerEvents: "none",
                        background:
                            "linear-gradient(90deg, rgba(4, 6, 13, 0.65) 0%, rgba(4, 6, 13, 0.25) 24%, transparent 45%)",
                    }}
                />

                <div
                    className="sc-container"
                    style={{
                        position: "relative",
                        zIndex: 2,
                    }}
                >
                    <div style={{ maxWidth: "740px", textAlign: "left" }}>
                        {/* Top Technical Eyebrow */}
                        <div
                            style={{
                                fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
                                fontSize: "12px",
                                fontWeight: 600,
                                letterSpacing: "0.22em",
                                textTransform: "uppercase",
                                color: "#a3a9c7",
                                marginBottom: "10px",
                            }}
                        >
                            SPEAKER CHAPTERS &nbsp;·&nbsp; GLOBAL VOICES &nbsp;·&nbsp; OFFICIAL ARCHIVE
                        </div>

                        {/* Secondary Gold Telemetry Line */}
                        <div
                            style={{
                                fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
                                fontSize: "12px",
                                fontWeight: 700,
                                letterSpacing: "0.18em",
                                textTransform: "uppercase",
                                color: "var(--sc-gold)",
                                display: "flex",
                                flexWrap: "wrap",
                                alignItems: "center",
                                gap: "18px",
                                marginBottom: "28px",
                            }}
                        >
                            <span>{enrichedItems.length} VERIFIED SPOTLIGHTS</span>
                            <span style={{ color: "#a3a9c7", fontWeight: 500 }}>
                                {uniqueSpeakers.length}+ DISTINGUISHED SPEAKERS
                            </span>
                        </div>

                        {/* Bold Editorial Hero Headline overlapping the glowing plume */}
                        <h1
                            className="sc-display"
                            style={{
                                fontSize: "clamp(46px, 6.8vw, 88px)",
                                lineHeight: 1.03,
                                letterSpacing: "-0.02em",
                                margin: "0 0 24px",
                                color: "#f6f7fb",
                                textShadow: "0 6px 30px rgba(4, 6, 13, 0.85)",
                            }}
                        >
                            Voices that shape{" "}
                            <span className="sc-gold-text">The Speaker Wall.</span>
                        </h1>

                        {/* Editorial Subtitle */}
                        <p
                            style={{
                                maxWidth: "510px",
                                fontSize: "17.5px",
                                color: "#b6bdd9",
                                lineHeight: 1.68,
                                margin: "0 0 34px",
                            }}
                        >
                            Authentic keynote reflections, stage announcements, and summit stories shared directly by speakers, chairs, and global pioneers across every Speaker Chapters edition.
                        </p>

                        {/* Action Buttons */}
                        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "14px" }}>
                            <a
                                href="#speaker-wall-grid"
                                onClick={(e) => {
                                    e.preventDefault();
                                    const el = document.getElementById("speaker-wall-grid");
                                    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
                                }}
                                className="sc-btn sc-btn-gold"
                                style={{
                                    height: "48px",
                                    padding: "0 26px",
                                    borderRadius: "10px",
                                    fontSize: "13px",
                                    fontWeight: 700,
                                    letterSpacing: "0.12em",
                                    textTransform: "uppercase",
                                }}
                            >
                                <span>Explore Speaker Wall</span>
                            </a>

                            <Link
                                to="/dubai-series"
                                className="sc-btn sc-btn-ghost"
                                style={{
                                    height: "48px",
                                    padding: "0 24px",
                                    borderRadius: "10px",
                                    fontSize: "13px",
                                    fontWeight: 600,
                                    letterSpacing: "0.12em",
                                    textTransform: "uppercase",
                                    background: "rgba(6, 9, 26, 0.65)",
                                }}
                            >
                                <span>Dubai Series Portal</span>
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Subtle Bottom-Right Micro-Caption mirroring reference framing */}
                <div
                    aria-hidden="true"
                    className="hidden lg:block"
                    style={{
                        position: "absolute",
                        right: "42px",
                        bottom: "24px",
                        zIndex: 2,
                        fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
                        fontSize: "11px",
                        letterSpacing: "0.2em",
                        textTransform: "uppercase",
                        color: "rgba(182, 189, 217, 0.6)",
                        pointerEvents: "none",
                    }}
                >
                    100% AUTHENTIC SPEAKER REFLECTIONS
                </div>
            </section>

            {/* ─── INTERACTIVE SPEAKER RIBBON MARQUEE ─────────────── */}
            {uniqueSpeakers.length > 0 && (
                <div
                    style={{
                        borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
                        background: "rgba(9, 13, 36, 0.85)",
                        padding: "13px 0",
                    }}
                >
                    <div className="sc-wall-marquee-wrap">
                        <div className="sc-wall-marquee-track">
                            {uniqueSpeakers.concat(uniqueSpeakers).map((name, idx) => {
                                const isSelected = searchTerm.toLowerCase() === name.toLowerCase();
                                return (
                                    <button
                                        key={`${name}-${idx}`}
                                        type="button"
                                        onClick={() =>
                                            setSearchTerm((prev) =>
                                                prev.toLowerCase() === name.toLowerCase() ? "" : name
                                            )
                                        }
                                        style={{
                                            display: "inline-flex",
                                            alignItems: "center",
                                            gap: "10px",
                                            background: isSelected
                                                ? "rgba(226, 184, 92, 0.22)"
                                                : "transparent",
                                            border: isSelected
                                                ? "1px solid rgba(226, 184, 92, 0.6)"
                                                : "1px solid transparent",
                                            borderRadius: "999px",
                                            padding: "4px 12px",
                                            color: isSelected ? "#fff" : "#c7cde6",
                                            fontSize: "12px",
                                            fontWeight: 700,
                                            letterSpacing: "0.14em",
                                            textTransform: "uppercase",
                                            cursor: "pointer",
                                            whiteSpace: "nowrap",
                                            transition: "all 0.2s ease",
                                        }}
                                        title={`Filter spotlights by ${name}`}
                                    >
                                        <span style={{ color: "var(--sc-gold)", fontSize: "11px" }}>✦</span>
                                        <span>{name}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}

            {/* ─── COMMAND & FILTER BAR ───────────────────────────── */}
            {enrichedItems.length > 0 && (
                <section style={{ padding: "32px 0 0" }}>
                    <div className="sc-container">
                        <div
                            style={{
                                display: "flex",
                                flexWrap: "wrap",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: "16px",
                                padding: "16px 20px",
                                borderRadius: "20px",
                                background:
                                    "linear-gradient(145deg, rgba(16, 23, 62, 0.72), rgba(8, 12, 32, 0.88))",
                                border: "1px solid rgba(226, 184, 92, 0.22)",
                                backdropFilter: "blur(14px)",
                                boxShadow: "0 12px 34px -12px rgba(0,0,0,0.5)",
                            }}
                        >
                            {/* Search Input */}
                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "10px",
                                    background: "rgba(4, 7, 20, 0.65)",
                                    border: "1px solid rgba(255,255,255,0.14)",
                                    borderRadius: "12px",
                                    padding: "10px 16px",
                                    flex: "1 1 280px",
                                    maxWidth: "460px",
                                }}
                            >
                                <Search size={16} color="var(--sc-gold)" />
                                <input
                                    type="text"
                                    placeholder="Search speaker name or chapter..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    style={{
                                        background: "transparent",
                                        border: "none",
                                        outline: "none",
                                        color: "#fff",
                                        fontSize: "13.5px",
                                        width: "100%",
                                    }}
                                />
                                {searchTerm && (
                                    <button
                                        type="button"
                                        onClick={() => setSearchTerm("")}
                                        style={{
                                            background: "rgba(255,255,255,0.1)",
                                            border: "none",
                                            borderRadius: "999px",
                                            padding: "2px 8px",
                                            color: "#fff",
                                            fontSize: "11px",
                                            fontWeight: 700,
                                            cursor: "pointer",
                                            display: "inline-flex",
                                            alignItems: "center",
                                            gap: "4px",
                                        }}
                                    >
                                        <span>Clear</span>
                                        <X size={12} />
                                    </button>
                                )}
                            </div>

                            <div style={{ display: "flex", alignItems: "center", gap: "16px", flexWrap: "wrap" }}>
                                <span style={{ fontSize: "13px", color: "var(--sc-muted)", fontWeight: 600 }}>
                                    Displaying <b style={{ color: "var(--sc-gold)" }}>{filtered.length}</b> of{" "}
                                    <b style={{ color: "#fff" }}>{enrichedItems.length}</b> spotlights
                                </span>

                                {/* Layout Mode Toggle */}
                                <div className="inline-flex items-center p-1 rounded-xl bg-black/50 border border-white/12">
                                    <button
                                        type="button"
                                        onClick={() => setViewMode("masonry")}
                                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${viewMode === "masonry"
                                            ? "bg-amber-400 text-black shadow"
                                            : "text-slate-300 hover:text-white"
                                            }`}
                                    >
                                        <Columns size={13} />
                                        <span>Speaker Wall</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setViewMode("contain")}
                                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${viewMode === "contain"
                                            ? "bg-amber-400 text-black shadow"
                                            : "text-slate-300 hover:text-white"
                                            }`}
                                    >
                                        <LayoutGrid size={13} />
                                        <span>Framed Grid</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            )}

            {/* ─── THE SPEAKER WALL SHOWCASE ──────────────────────── */}
            <section id="speaker-wall-grid" className="sc-section" style={{ minHeight: "60vh", paddingTop: "38px" }}>
                <div className="sc-container">
                    {enrichedItems.length === 0 ? (
                        <div
                            className="sc-card"
                            style={{
                                textAlign: "center",
                                padding: "72px 24px",
                                maxWidth: "640px",
                                margin: "0 auto",
                                background: "rgba(11, 16, 48, 0.55)",
                                borderColor: "rgba(226, 184, 92, 0.25)",
                            }}
                        >
                            <Sparkles size={42} color="var(--sc-gold)" style={{ margin: "0 auto 16px" }} />
                            <h3 className="sc-display" style={{ color: "#fff", fontSize: "28px", margin: "0 0 10px" }}>
                                The Speaker Wall
                            </h3>
                            <p style={{ color: "var(--sc-muted)", fontSize: "15px", lineHeight: 1.65, margin: 0 }}>
                                Speaker spotlights and summit reflections are being curated and will appear here shortly.
                            </p>
                        </div>
                    ) : filtered.length === 0 ? (
                        <div style={{ textAlign: "center", padding: "80px 20px" }}>
                            <Sparkles size={40} color="var(--sc-gold)" style={{ margin: "0 auto 16px", opacity: 0.6 }} />
                            <h3 style={{ color: "#fff", fontSize: "22px", marginBottom: "8px" }}>
                                No speaker spotlights match &ldquo;{searchTerm}&rdquo;
                            </h3>
                            <p style={{ color: "var(--sc-muted)", fontSize: "14px", marginBottom: "20px" }}>
                                Try searching another speaker name or view the complete wall.
                            </p>
                            <button
                                type="button"
                                onClick={() => setSearchTerm("")}
                                className="sc-btn sc-btn-gold"
                                style={{ height: "42px", padding: "0 22px", fontSize: "13px" }}
                            >
                                Show All {enrichedItems.length} Spotlights
                            </button>
                        </div>
                    ) : viewMode === "masonry" ? (
                        /* Mode A: Uncropped Museum Masonry Wall */
                        <div className="columns-1 sm:columns-2 lg:columns-3 gap-7 space-y-7">
                            {filtered.map((t, idx) => (
                                <article
                                    key={t.id}
                                    onClick={() => setActiveIndex(idx)}
                                    className="sc-wall-card break-inside-avoid group"
                                >
                                    <div className="sc-wall-card-crest" />

                                    {/* Executive Speaker Header */}
                                    <div
                                        style={{
                                            padding: "14px 16px 12px",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "space-between",
                                            gap: "12px",
                                        }}
                                    >
                                        <div style={{ display: "flex", alignItems: "center", gap: "12px", minWidth: 0 }}>
                                            <div className="sc-wall-avatar">
                                                <div className="sc-wall-avatar-inner">
                                                    {t.photoUrl ? (
                                                        <img
                                                            src={t.photoUrl}
                                                            alt={t.speakerName}
                                                            loading="lazy"
                                                            style={{
                                                                width: "100%",
                                                                height: "100%",
                                                                objectFit: "cover",
                                                                objectPosition: "top center",
                                                            }}
                                                            onError={(e) => {
                                                                e.currentTarget.style.display = "none";
                                                            }}
                                                        />
                                                    ) : (
                                                        <span>{t.initials}</span>
                                                    )}
                                                </div>
                                                {t.flagUrl && (
                                                    <img
                                                        src={t.flagUrl}
                                                        alt={t.country}
                                                        style={{
                                                            position: "absolute",
                                                            right: "-3px",
                                                            bottom: "-2px",
                                                            width: "16px",
                                                            height: "12px",
                                                            borderRadius: "2px",
                                                            objectFit: "cover",
                                                            border: "1px solid rgba(255,255,255,0.8)",
                                                            boxShadow: "0 2px 6px rgba(0,0,0,0.6)",
                                                        }}
                                                    />
                                                )}
                                            </div>

                                            <div style={{ minWidth: 0 }}>
                                                <div
                                                    style={{
                                                        fontSize: "15px",
                                                        fontWeight: 700,
                                                        color: "#ffffff",
                                                        whiteSpace: "nowrap",
                                                        overflow: "hidden",
                                                        textOverflow: "ellipsis",
                                                        display: "flex",
                                                        alignItems: "center",
                                                        gap: "6px",
                                                    }}
                                                >
                                                    <span className="truncate">{t.speakerName}</span>
                                                </div>
                                                <div
                                                    style={{
                                                        fontSize: "11.5px",
                                                        color: "var(--sc-muted)",
                                                        display: "flex",
                                                        alignItems: "center",
                                                        gap: "6px",
                                                        marginTop: "2px",
                                                    }}
                                                >
                                                    <span className="truncate">
                                                        {t.country ? `${t.affiliation} · ${t.country}` : t.affiliation}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Right Seal / Post Edition */}
                                        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "4px", flexShrink: 0 }}>
                                            <div style={{ display: "flex", gap: "1.5px" }}>
                                                {Array.from({ length: 5 }).map((_, i) => (
                                                    <Star key={i} size={10} fill="#e2b85c" color="#e2b85c" />
                                                ))}
                                            </div>
                                            <span
                                                style={{
                                                    fontSize: "10px",
                                                    fontWeight: 700,
                                                    letterSpacing: "0.08em",
                                                    textTransform: "uppercase",
                                                    color: t.editionNum > 1 ? "var(--sc-gold)" : "#4ade80",
                                                    background:
                                                        t.editionNum > 1
                                                            ? "rgba(226, 184, 92, 0.14)"
                                                            : "rgba(74, 222, 128, 0.1)",
                                                    border:
                                                        t.editionNum > 1
                                                            ? "1px solid rgba(226, 184, 92, 0.35)"
                                                            : "1px solid rgba(74, 222, 128, 0.25)",
                                                    padding: "2px 8px",
                                                    borderRadius: "999px",
                                                }}
                                            >
                                                {t.editionNum > 1 ? `Spotlight #${t.editionNum}` : "Verified"}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Matted Uncropped Post Image */}
                                    <div className="sc-wall-frame">
                                        <img
                                            src={t.image}
                                            alt={`${t.speakerName} — Speaker Wall Spotlight`}
                                            loading="lazy"
                                            decoding="async"
                                            className="w-full h-auto block transition-transform duration-500 group-hover:scale-[1.015]"
                                        />

                                        {/* Hover Inspect Pill */}
                                        <div className="absolute inset-0 bg-gradient-to-t from-[#06091a]/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-between p-3.5 pointer-events-none">
                                            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1a1205] bg-gradient-to-r from-[#f6dea0] to-[#e2b85c] px-3.5 py-1.5 rounded-full shadow-lg">
                                                <ZoomIn size={13} />
                                                <span>Read Full Spotlight</span>
                                            </span>
                                            {t.chapterBadge && (
                                                <span className="text-[10.5px] font-bold text-amber-200 bg-black/75 px-2.5 py-1 rounded-full border border-amber-400/35 backdrop-blur-md">
                                                    {t.chapterBadge}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    ) : (
                        /* Mode B: Uniform Framed Gallery Grid */
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
                            {filtered.map((t, idx) => (
                                <article
                                    key={t.id}
                                    onClick={() => setActiveIndex(idx)}
                                    className="sc-wall-card group flex flex-col"
                                >
                                    <div className="sc-wall-card-crest" />

                                    <div
                                        style={{
                                            padding: "14px 16px 12px",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "space-between",
                                            gap: "10px",
                                        }}
                                    >
                                        <div style={{ display: "flex", alignItems: "center", gap: "11px", minWidth: 0 }}>
                                            <div className="sc-wall-avatar" style={{ width: "38px", height: "38px" }}>
                                                <div className="sc-wall-avatar-inner" style={{ fontSize: "13px" }}>
                                                    {t.photoUrl ? (
                                                        <img
                                                            src={t.photoUrl}
                                                            alt={t.speakerName}
                                                            loading="lazy"
                                                            style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top center" }}
                                                            onError={(e) => {
                                                                e.currentTarget.style.display = "none";
                                                            }}
                                                        />
                                                    ) : (
                                                        <span>{t.initials}</span>
                                                    )}
                                                </div>
                                            </div>
                                            <div style={{ minWidth: 0 }}>
                                                <div className="text-sm font-bold text-white truncate">{t.speakerName}</div>
                                                <div className="text-[11px] text-slate-400 truncate">
                                                    {t.country || t.affiliation}
                                                </div>
                                            </div>
                                        </div>
                                        <span className="inline-flex items-center gap-1 text-[10.5px] font-bold text-emerald-400 shrink-0">
                                            <CheckCircle2 size={13} />
                                            <span>Verified</span>
                                        </span>
                                    </div>

                                    <div className="relative h-96 mx-3 mb-3 rounded-xl overflow-hidden bg-[#06091a] border border-white/10 flex items-center justify-center">
                                        <img
                                            src={t.image}
                                            alt=""
                                            aria-hidden="true"
                                            className="absolute inset-0 w-full h-full object-cover blur-xl opacity-25 scale-110 pointer-events-none"
                                        />
                                        <img
                                            src={t.image}
                                            alt={`${t.speakerName} — Speaker Wall Spotlight`}
                                            loading="lazy"
                                            decoding="async"
                                            className="relative z-10 max-w-full max-h-full object-contain p-2 transition-transform duration-300 group-hover:scale-[1.03]"
                                        />
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* ─── FULLSCREEN CINEMA LIGHTBOX ──────────────────────── */}
            {activeItem && (
                <div
                    style={{
                        position: "fixed",
                        inset: 0,
                        zIndex: 9999,
                        background: "rgba(4, 7, 20, 0.95)",
                        backdropFilter: "blur(16px)",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        padding: "16px",
                    }}
                    onClick={() => setActiveIndex(null)}
                >
                    {/* Top Speaker Action Bar */}
                    <div
                        style={{
                            width: "100%",
                            maxWidth: "1080px",
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            marginBottom: "12px",
                            color: "#fff",
                            gap: "12px",
                            flexWrap: "wrap",
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div style={{ display: "flex", alignItems: "center", gap: "12px", minWidth: 0 }}>
                            <div className="sc-wall-avatar" style={{ width: "40px", height: "40px" }}>
                                <div className="sc-wall-avatar-inner">
                                    {activeItem.photoUrl ? (
                                        <img
                                            src={activeItem.photoUrl}
                                            alt={activeItem.speakerName}
                                            style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top center" }}
                                        />
                                    ) : (
                                        <span>{activeItem.initials}</span>
                                    )}
                                </div>
                            </div>
                            <div style={{ minWidth: 0 }}>
                                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                    <span
                                        style={{
                                            fontSize: "16px",
                                            fontWeight: 800,
                                            color: "var(--sc-gold)",
                                            overflow: "hidden",
                                            textOverflow: "ellipsis",
                                            whiteSpace: "nowrap",
                                        }}
                                    >
                                        {activeItem.speakerName}
                                    </span>
                                    <span style={{ fontSize: "12px", color: "var(--sc-muted)", flexShrink: 0 }}>
                                        ({activeIndex + 1} of {filtered.length})
                                    </span>
                                </div>
                                <div style={{ fontSize: "12px", color: "#a3a9c7" }}>
                                    {activeItem.country
                                        ? `${activeItem.affiliation} · ${activeItem.country}`
                                        : activeItem.affiliation}
                                </div>
                            </div>
                        </div>

                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            {activeItem.portalUrl && (
                                <Link
                                    to={activeItem.portalUrl}
                                    onClick={() => setActiveIndex(null)}
                                    style={{
                                        background: "rgba(226, 184, 92, 0.16)",
                                        border: "1px solid rgba(226, 184, 92, 0.45)",
                                        borderRadius: "999px",
                                        padding: "0 14px",
                                        height: "38px",
                                        display: "inline-flex",
                                        alignItems: "center",
                                        gap: "6px",
                                        color: "#f9e3a8",
                                        fontSize: "12px",
                                        fontWeight: 700,
                                    }}
                                >
                                    <span>Speaker Profile</span>
                                    <ArrowUpRight size={14} />
                                </Link>
                            )}

                            <button
                                type="button"
                                onClick={() => setIsZoomed((z) => !z)}
                                title={isZoomed ? "Fit to screen" : "Zoom in to read"}
                                style={{
                                    background: "rgba(255, 255, 255, 0.12)",
                                    border: "1px solid rgba(255, 255, 255, 0.2)",
                                    borderRadius: "999px",
                                    padding: "0 14px",
                                    height: "38px",
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "6px",
                                    color: "#fff",
                                    fontSize: "12px",
                                    fontWeight: 700,
                                    cursor: "pointer",
                                }}
                            >
                                {isZoomed ? <ZoomOut size={15} /> : <ZoomIn size={15} />}
                                <span>{isZoomed ? "Fit" : "Zoom 150%"}</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => setActiveIndex(null)}
                                aria-label="Close preview"
                                style={{
                                    background: "rgba(255, 255, 255, 0.14)",
                                    border: "none",
                                    borderRadius: "50%",
                                    width: "38px",
                                    height: "38px",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    color: "#fff",
                                    cursor: "pointer",
                                }}
                            >
                                <X size={20} />
                            </button>
                        </div>
                    </div>

                    {/* High-Resolution Image Stage */}
                    <div
                        style={{
                            position: "relative",
                            width: "100%",
                            maxWidth: "1080px",
                            maxHeight: "82vh",
                            borderRadius: "18px",
                            overflow: isZoomed ? "auto" : "hidden",
                            boxShadow: "0 25px 60px rgba(0, 0, 0, 0.85)",
                            border: "1px solid rgba(226, 184, 92, 0.42)",
                            background: "#080b1e",
                            display: "flex",
                            alignItems: isZoomed ? "flex-start" : "center",
                            justifyContent: "center",
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <img
                            src={activeItem.image}
                            alt={activeItem.speakerName}
                            onDoubleClick={() => setIsZoomed((z) => !z)}
                            style={
                                isZoomed
                                    ? {
                                        width: "150%",
                                        maxWidth: "none",
                                        height: "auto",
                                        display: "block",
                                        cursor: "zoom-out",
                                    }
                                    : {
                                        maxWidth: "100%",
                                        maxHeight: "80vh",
                                        width: "auto",
                                        height: "auto",
                                        objectFit: "contain",
                                        display: "block",
                                        cursor: "zoom-in",
                                    }
                            }
                        />

                        {filtered.length > 1 && (
                            <>
                                <button
                                    type="button"
                                    aria-label="Previous spotlight"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
                                    }}
                                    style={{
                                        position: "fixed",
                                        left: "24px",
                                        top: "50%",
                                        transform: "translateY(-50%)",
                                        background: "rgba(6, 9, 26, 0.82)",
                                        border: "1px solid rgba(226, 184, 92, 0.4)",
                                        color: "#fff",
                                        borderRadius: "50%",
                                        width: "48px",
                                        height: "48px",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        cursor: "pointer",
                                        zIndex: 10,
                                    }}
                                >
                                    <ChevronLeft size={26} />
                                </button>

                                <button
                                    type="button"
                                    aria-label="Next spotlight"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setActiveIndex((prev) => (prev + 1) % filtered.length);
                                    }}
                                    style={{
                                        position: "fixed",
                                        right: "24px",
                                        top: "50%",
                                        transform: "translateY(-50%)",
                                        background: "rgba(6, 9, 26, 0.82)",
                                        border: "1px solid rgba(226, 184, 92, 0.4)",
                                        color: "#fff",
                                        borderRadius: "50%",
                                        width: "48px",
                                        height: "48px",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        cursor: "pointer",
                                        zIndex: 10,
                                    }}
                                >
                                    <ChevronRight size={26} />
                                </button>
                            </>
                        )}
                    </div>
                </div>
            )}

            <SiteFooter onAdminClick={onAdminClick} />
        </div>
    );
}
