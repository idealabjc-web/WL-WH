import React, { useState, useEffect, useRef, useMemo } from "react";
import { Link, navigate } from "../router";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";
import DubaiFlagAnimation from "../components/DubaiFlagAnimation";
import { VaporCountdown } from "@/components/ui/countdown-vapor-digits";
import SpeakerFolderGallery from "../components/SpeakerFolderGallery";
import { DUBAI_EVENT, BRAND } from "../seriesData";
import { fetchPublicSpeakers, speakerSlug } from "../publicApi";
import { fetchGalleryItems } from "../../api/galleryApi";
import { getCountryFlagUrl, getCountryName } from "../../utils/countryFlags";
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
    Search,
    Lock,
    ExternalLink,
    ArrowRight,
    Sparkles,
    CheckCircle2,
    X,
    Star,
    Layers,
    Share2,
    Phone,
    Video,
    Play,
    Image as ImageIcon,
    Film,
    RefreshCw,
    Globe,
    ChevronDown,
} from "lucide-react";

// Icon lookup for the "What is Provided" cards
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

export default function DubaiSeriesPage({ onAdminClick }) {
    const [speakers, setSpeakers] = useState([]);
    const [loadingSpeakers, setLoadingSpeakers] = useState(true);
    const [search, setSearch] = useState("");
    const [selectedCountry, setSelectedCountry] = useState("all");
    const [lightboxImage, setLightboxImage] = useState(null);

    // Conference Gallery state
    const [galleryItems, setGalleryItems] = useState([]);
    const [loadingGallery, setLoadingGallery] = useState(true);

    // Event countdown timer to Nov 25, 2026
    const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });

    useEffect(() => {
        const target = new Date("2026-11-25T09:00:00+04:00").getTime();
        const update = () => {
            const diff = target - Date.now();
            if (diff <= 0) return;
            setTimeLeft({
                days: Math.floor(diff / (1000 * 60 * 60 * 24)),
                hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
                mins: Math.floor((diff / (1000 * 60)) % 60),
                secs: Math.floor((diff / 1000) % 60),
            });
        };
        update();
        const interval = setInterval(update, 1000);
        return () => clearInterval(interval);
    }, []);

    // Load speakers from Supabase
    useEffect(() => {
        let mounted = true;
        fetchPublicSpeakers()
            .then((list) => {
                if (mounted) {
                    setSpeakers(list);
                    setLoadingSpeakers(false);
                }
            })
            .catch((err) => {
                console.error("Failed to load public speakers:", err);
                if (mounted) setLoadingSpeakers(false);
            });
        return () => {
            mounted = false;
        };
    }, []);

    // Load conference gallery media from Supabase only when user scrolls near #conference-gallery
    const galleryLoadedRef = useRef(false);
    const loadConferenceGallery = (forceRefresh = false) => {
        galleryLoadedRef.current = true;
        setLoadingGallery(true);
        return fetchGalleryItems("dubai", { forceRefresh })
            .then((res) => {
                if (res.success && res.data && res.data.length > 0) {
                    setGalleryItems(res.data);
                } else {
                    const fallbackItems = (DUBAI_EVENT.gallery || []).map((g, i) => ({
                        id: `dubai-fallback-${i}`,
                        url: g.src,
                        caption: g.title,
                        filename: g.title,
                        media_type: "photo",
                        event_slug: "dubai",
                        category: "highlights"
                    }));
                    setGalleryItems(fallbackItems);
                }
            })
            .catch((err) => {
                console.error("Failed to load conference gallery:", err);
                const fallbackItems = (DUBAI_EVENT.gallery || []).map((g, i) => ({
                    id: `dubai-fallback-${i}`,
                    url: g.src,
                    caption: g.title,
                    filename: g.title,
                    media_type: "photo",
                    event_slug: "dubai",
                    category: "highlights"
                }));
                setGalleryItems(fallbackItems);
            })
            .finally(() => {
                setLoadingGallery(false);
            });
    };

    useEffect(() => {
        const hash = window.location.hash;
        if (!hash) {
            window.scrollTo({ top: 0, left: 0, behavior: "instant" });
        }
        if (hash === "#conference-gallery" || hash === "#gallery") {
            loadConferenceGallery();
            return;
        }
        const sectionEl = document.getElementById("conference-gallery");
        if (!sectionEl || typeof IntersectionObserver === "undefined") {
            loadConferenceGallery();
            return;
        }
        const obs = new IntersectionObserver(
            (entries) => {
                if (entries.some((e) => e.isIntersecting) && !galleryLoadedRef.current) {
                    loadConferenceGallery();
                    obs.disconnect();
                }
            },
            { rootMargin: "300px 0px" }
        );
        obs.observe(sectionEl);
        return () => obs.disconnect();
    }, []);

    // Smooth scroll to anchor section if hash present in URL (e.g. #speakers)
    useEffect(() => {
        const scrollToHash = () => {
            const hash = window.location.hash;
            if (hash) {
                const targetId = hash.startsWith("#") ? hash.slice(1) : hash;
                const attemptScroll = (attemptsLeft = 12) => {
                    const el = document.getElementById(targetId);
                    if (el) {
                        el.scrollIntoView({ behavior: "smooth", block: "start" });
                        return;
                    }
                    if (attemptsLeft > 0) {
                        setTimeout(() => attemptScroll(attemptsLeft - 1), 60);
                    }
                };
                attemptScroll();
            } else {
                window.scrollTo({ top: 0, left: 0, behavior: "instant" });
            }
        };

        scrollToHash();
        window.addEventListener("hashchange", scrollToHash);
        return () => window.removeEventListener("hashchange", scrollToHash);
    }, []);

    // Scroll reveal observer
    const pageRef = useRef(null);
    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                    }
                });
            },
            { threshold: 0.12 }
        );

        const elms = pageRef.current?.querySelectorAll(".sc-reveal");
        elms?.forEach((el) => observer.observe(el));
        return () => observer.disconnect();
    }, []);

    // Extract countries only from registered speakers
    const registeredCountries = useMemo(() => {
        const counts = {};
        speakers.forEach((s) => {
            const raw = s.country ? s.country.trim() : "";
            if (raw) {
                counts[raw] = (counts[raw] || 0) + 1;
            }
        });
        return Object.keys(counts)
            .sort((a, b) => a.localeCompare(b))
            .map((name) => ({
                name,
                count: counts[name],
                flagUrl: getCountryFlagUrl(name, "w40")
            }));
    }, [speakers]);

    const filteredSpeakers = useMemo(() => {
        return speakers.filter((s) => {
            if (selectedCountry !== "all") {
                const spkCountry = (s.country || "").trim().toLowerCase();
                if (spkCountry !== selectedCountry.toLowerCase()) {
                    return false;
                }
            }
            const q = search.toLowerCase().trim();
            if (!q) return true;
            return (
                s.name.toLowerCase().includes(q) ||
                (s.talk && s.talk.toLowerCase().includes(q)) ||
                (s.country && s.country.toLowerCase().includes(q))
            );
        });
    }, [speakers, selectedCountry, search]);

    return (
        <div ref={pageRef} className="sc-site sc-page">
            <SiteHeader activeSeries="dubai-series" onAdminClick={onAdminClick} />

            {/* ─── HERO WITH DUBAI SKYLINE & FLAG ANIMATION ─────── */}
            <section className="sc-dubai-hero">
                <div className="sc-hero-bg">
                    <img src="/dubai_bg.jpg" alt="Dubai Downtown Skyline" />
                </div>
                <div className="sc-hero-shade" />
                <div className="sc-hero-grid" />

                <div className="sc-container" style={{ position: "relative", zIndex: 10 }}>
                    <div className="sc-dubai-hero-grid">
                        {/* Left column: Event Headline & Details */}
                        <div>
                            {/* UAE Colors Bar */}
                            <div className="sc-uae-bar">
                                <i style={{ background: "#e4002b" }} />
                                <i style={{ background: "#00843d" }} />
                                <i style={{ background: "#ffffff" }} />
                                <i style={{ background: "#000000" }} />
                            </div>

                            <span className="sc-eyebrow">SPEAKER CHAPTERS</span>

                            <h1 className="sc-hero-title sc-display" style={{ margin: "14px 0 0", fontSize: "clamp(42px, 6vw, 76px)" }}>
                                Dubai Series <span className="sc-gold-text">2026</span>
                            </h1>

                            <p className="sc-section-lead" style={{ marginTop: "18px", fontSize: "19px" }}>
                                {DUBAI_EVENT.headline}
                            </p>

                            {/* Event Metadata Chips */}
                            <div className="sc-meta-row">
                                <div className="sc-meta-chip">
                                    <Calendar size={17} />
                                    <span><b>Dates:</b> {DUBAI_EVENT.dates}</span>
                                </div>
                                <div className="sc-meta-chip">
                                    <MapPin size={17} />
                                    <span><b>Venue:</b> {DUBAI_EVENT.venue}</span>
                                </div>
                            </div>

                            {/* Ultra-Luxury Dubai Horology Timer */}
                            <div className="sc-dubai-timer">
                                <div className="sc-dubai-timer-header">
                                    <div className="sc-dubai-timer-badge">
                                        <span className="sc-dubai-timer-beacon" />
                                        <span>Official Countdown · Live</span>
                                    </div>
                                    <div className="sc-dubai-timer-target">
                                        November 25, 2026
                                    </div>
                                </div>

                                <div className="flex justify-center items-center py-4 my-1 w-full" style={{ color: "#f7e5b2" }}>
                                    <VaporCountdown
                                        targetDate="2026-11-25T09:00:00"
                                        labels={["DAYS", "HOURS", "MINS", "SECS"]}
                                        className="text-amber-200"
                                    />
                                </div>

                                <div className="sc-dubai-timer-footer">
                                    <span>
                                        <MapPin size={13} style={{ color: "var(--sc-gold)" }} />
                                        <span>Le Méridien Dubai Hotel & Conference Centre</span>
                                    </span>
                                    <span>United Arab Emirates 🇦🇪</span>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div style={{ marginTop: "32px", display: "flex", flexWrap: "wrap", gap: "12px" }}>
                                <a
                                    href="#speakers"
                                    className="sc-btn sc-btn-gold"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        const el = document.getElementById("speakers");
                                        if (el) {
                                            el.scrollIntoView({ behavior: "smooth", block: "start" });
                                            window.history.pushState({}, "", "#speakers");
                                        }
                                    }}
                                >
                                    <span>Speakers Directory & Login</span>
                                    <ArrowRight size={16} className="sc-arrow" />
                                </a>
                                <a
                                    href="#event-details"
                                    className="sc-btn sc-btn-ghost"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        const el = document.getElementById("event-details");
                                        if (el) {
                                            el.scrollIntoView({ behavior: "smooth", block: "start" });
                                            window.history.pushState({}, "", "#event-details");
                                        }
                                    }}
                                >
                                    <span>Event Details & Stay</span>
                                </a>
                            </div>
                        </div>

                        {/* Right column: 3D Animated UAE Flag */}
                        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                            <div
                                style={{
                                    padding: "24px 28px",
                                    borderRadius: "28px",
                                    background: "rgba(255, 255, 255, 0.04)",
                                    border: "1px solid var(--sc-border-strong)",
                                    backdropFilter: "blur(20px)",
                                    boxShadow: "0 30px 80px -20px rgba(0,0,0,0.7)",
                                    textAlign: "center",
                                }}
                            >
                                <DubaiFlagAnimation width={300} height={160} />
                                <div style={{ marginTop: "18px" }}>
                                    <div style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.22em", textTransform: "uppercase", color: "var(--sc-gold)" }}>
                                        HOST NATION
                                    </div>
                                    <div style={{ fontFamily: "var(--sc-display)", fontSize: "22px", fontWeight: 700, marginTop: "2px" }}>
                                        United Arab Emirates
                                    </div>
                                    <div style={{ fontSize: "12.5px", color: "var(--sc-muted)", marginTop: "4px" }}>
                                        Holiday Inn Express Dubai Airport · DXB Terminal 3
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ─── CONFIRMED SPEAKERS DIRECTORY & LOGIN ────────── */}
            <section id="speakers" className="sc-section">
                <div className="sc-container">
                    <div style={{ textAlign: "center", marginBottom: "30px" }} className="sc-reveal">
                        <span className="sc-eyebrow">SPEAKERS DIRECTORY · KEYNOTE VOICES</span>
                        <h2 className="sc-section-title sc-display">
                            Confirmed <span className="sc-gold-text">Speakers</span>
                        </h2>
                        <p className="sc-section-lead" style={{ margin: "0 auto" }}>
                            Click on your speaker card to open your dedicated individual portal. Sign in with the
                            credentials provided by our team to view your presentation slot timings, hotel room number,
                            presentation abstract, and digital credentials.
                        </p>
                    </div>

                    {/* Unified Filter Bar with Search, Country Select & Quick Chips */}
                    <div className="sc-directory-filter-bar">
                        <div className="sc-directory-filter-top">
                            <div className="sc-directory-search-country">
                                <div className="sc-search">
                                    <Search size={18} />
                                    <input
                                        type="text"
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        placeholder="Search by speaker name, topic, or country..."
                                    />
                                </div>

                                {registeredCountries.length > 0 && (
                                    <div className="sc-country-filter-wrap">
                                        <Globe size={16} />
                                        <select
                                            value={selectedCountry}
                                            onChange={(e) => setSelectedCountry(e.target.value)}
                                            className="sc-country-select"
                                            title="Filter directory by country"
                                        >
                                            <option value="all">All Countries ({speakers.length})</option>
                                            {registeredCountries.map((c) => (
                                                <option key={c.name} value={c.name}>
                                                    {c.name} ({c.count})
                                                </option>
                                            ))}
                                        </select>
                                        <ChevronDown size={14} className="sc-country-chevron" />
                                    </div>
                                )}

                                {(selectedCountry !== "all" || search) && (
                                    <button
                                        type="button"
                                        onClick={() => { setSelectedCountry("all"); setSearch(""); }}
                                        className="sc-btn sc-btn-ghost"
                                        style={{ height: "46px", padding: "0 18px", fontSize: "13px", borderRadius: "999px" }}
                                    >
                                        Reset Filters
                                    </button>
                                )}
                            </div>

                            <div className="sc-directory-stats">
                                <span>Showing</span>
                                <b>{filteredSpeakers.length}</b>
                                <span>of {speakers.length} confirmed speakers</span>
                            </div>
                        </div>

                        {/* Quick Country Pills Strip (Only registered speakers' countries) */}
                        {registeredCountries.length > 0 && (
                            <div className="sc-country-chips-row" aria-label="Country Filter Quick Pills">
                                <span className="sc-country-chips-label">Country:</span>
                                <button
                                    type="button"
                                    onClick={() => setSelectedCountry("all")}
                                    className={`sc-country-pill ${selectedCountry === "all" ? "is-active" : ""}`}
                                >
                                    <Globe size={13} />
                                    <span>All</span>
                                    <span style={{ opacity: 0.7, fontSize: "11px" }}>({speakers.length})</span>
                                </button>
                                {registeredCountries.map((c) => {
                                    const isActive = selectedCountry.toLowerCase() === c.name.toLowerCase();
                                    return (
                                        <button
                                            key={c.name}
                                            type="button"
                                            onClick={() => setSelectedCountry(isActive ? "all" : c.name)}
                                            className={`sc-country-pill ${isActive ? "is-active" : ""}`}
                                        >
                                            {c.flagUrl && (
                                                <img
                                                    src={c.flagUrl}
                                                    alt=""
                                                    className="sc-country-pill-flag"
                                                    loading="lazy"
                                                />
                                            )}
                                            <span>{c.name}</span>
                                            <span style={{ opacity: 0.7, fontSize: "11px" }}>({c.count})</span>
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Speaker Cards Grid */}
                    {loadingSpeakers ? (
                        <div className="sc-speakers">
                            {Array.from({ length: 8 }).map((_, i) => (
                                <div key={i} className="sc-skeleton" />
                            ))}
                        </div>
                    ) : filteredSpeakers.length === 0 ? (
                        <div className="sc-empty">
                            <Users size={36} style={{ color: "var(--sc-gold)", margin: "0 auto 12px" }} />
                            <h3>No speakers match {selectedCountry !== "all" && search ? `"${search}" in ${selectedCountry}` : selectedCountry !== "all" ? `country "${selectedCountry}"` : `"${search}"`}</h3>
                            <p>Try searching with another keyword or clear the active filters.</p>
                            <button
                                type="button"
                                onClick={() => { setSearch(""); setSelectedCountry("all"); }}
                                className="sc-btn sc-btn-ghost"
                                style={{ marginTop: "16px", height: "40px", padding: "0 20px", fontSize: "13px" }}
                            >
                                Clear Filters
                            </button>
                        </div>
                    ) : (
                        <div className="sc-speakers">
                            {filteredSpeakers.map((spk) => {
                                const slug = spk.slug || speakerSlug(spk);
                                const initials = spk.name
                                    .split(" ")
                                    .map((n) => n[0])
                                    .slice(0, 2)
                                    .join("")
                                    .toUpperCase();

                                return (
                                    <div
                                        key={spk.id}
                                        className="sc-speaker"
                                        onClick={() => navigate(`/dubai-series/${slug}`)}
                                        title={`Open portal for ${spk.name}`}
                                    >
                                        <div className="sc-speaker-photo">
                                            {spk.photoUrl ? (
                                                <img
                                                    src={spk.photoUrl}
                                                    alt={spk.name}
                                                    loading="lazy"
                                                />
                                            ) : (
                                                <div className="sc-speaker-initials">{initials}</div>
                                            )}

                                            {/* Country flag pill */}
                                            {spk.country && (
                                                <div className="sc-speaker-flag" title={getCountryName(spk.country)}>
                                                    <img
                                                        src={getCountryFlagUrl(spk.country, "w80")}
                                                        alt={spk.country}
                                                    />
                                                </div>
                                            )}

                                            {/* Hover lock badge */}
                                            <div className="sc-speaker-lock">
                                                <Lock size={12} />
                                                <span>Access Portal</span>
                                            </div>
                                        </div>

                                        <div className="sc-speaker-body">
                                            <div className="sc-speaker-name">{spk.name}</div>
                                            <div className="sc-speaker-talk">
                                                {spk.talk || "Confirmed Keynote Presentation"}
                                            </div>

                                            <div style={{ marginTop: "12px", display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "12px", color: "var(--sc-gold)", fontWeight: 600 }}>
                                                <span>Personal Portal</span>
                                                <ArrowRight size={13} />
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </section>

            {/* ─── ABOUT THE EVENT ─────────────────────────────── */}
            <section id="event-details" className="sc-section">
                <div className="sc-container">
                    <div className="sc-split sc-reveal">
                        <div>
                            <span className="sc-eyebrow">SUMMIT OVERVIEW</span>
                            <h2 className="sc-section-title sc-display">
                                What the <span className="sc-gold-text">Dubai Series</span> is About
                            </h2>
                            {DUBAI_EVENT.about.map((p, idx) => (
                                <p key={idx} style={{ color: "#d2d6ea", fontSize: "16.5px", lineHeight: "1.8", marginBottom: "14px" }}>
                                    {p}
                                </p>
                            ))}

                            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginTop: "22px" }}>
                                <span className="sc-meta-chip" style={{ fontSize: "13.5px" }}>
                                    <CheckCircle2 size={16} style={{ color: "#4ade80" }} /> Multidisciplinary Keynotes
                                </span>
                                <span className="sc-meta-chip" style={{ fontSize: "13.5px" }}>
                                    <CheckCircle2 size={16} style={{ color: "#4ade80" }} /> Global Research Exchange
                                </span>
                                <span className="sc-meta-chip" style={{ fontSize: "13.5px" }}>
                                    <CheckCircle2 size={16} style={{ color: "#4ade80" }} /> Academic Networking
                                </span>
                            </div>
                        </div>

                        {/* Interactive Stats Panel */}
                        <div
                            className="sc-card"
                            style={{
                                background: "linear-gradient(145deg, rgba(226, 184, 92, 0.08), rgba(6, 9, 26, 0.8))",
                                borderColor: "rgba(226, 184, 92, 0.3)",
                                padding: "36px",
                            }}
                        >
                            <h3 style={{ fontFamily: "var(--sc-display)", fontSize: "24px", marginBottom: "24px" }}>
                                Dubai Series at a Glance
                            </h3>
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
                                {DUBAI_EVENT.stats.map((stat, i) => (
                                    <div key={i} style={{ padding: "16px", borderRadius: "16px", background: "rgba(255,255,255,0.04)", border: "1px solid var(--sc-border)" }}>
                                        <div style={{ fontFamily: "var(--sc-display)", fontSize: "40px", color: "var(--sc-gold)", fontWeight: 700, lineHeight: 1 }}>
                                            {stat.value}{stat.suffix}
                                        </div>
                                        <div style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.14em", color: "var(--sc-muted)", marginTop: "8px" }}>
                                            {stat.label}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div style={{ marginTop: "26px", paddingTop: "20px", borderTop: "1px solid var(--sc-border)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                                <span style={{ fontSize: "13px", color: "var(--sc-muted)" }}>Host Destination:</span>
                                <span style={{ fontWeight: 600, color: "var(--sc-text)" }}>Dubai, United Arab Emirates 🇦🇪</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ─── WHAT IS PROVIDED FOR THE SPEAKERS ───────────── */}
            <section className="sc-section" style={{ background: "rgba(11, 16, 48, 0.35)", borderTop: "1px solid var(--sc-border)" }}>
                <div className="sc-container">
                    <div style={{ textAlign: "center", marginBottom: "50px" }} className="sc-reveal">
                        <span className="sc-eyebrow">COMPREHENSIVE PROVISIONS</span>
                        <h2 className="sc-section-title sc-display">
                            What is <span className="sc-gold-text">Provided</span> for You
                        </h2>
                        <p className="sc-section-lead" style={{ margin: "0 auto" }}>
                            From arrival at DXB Airport to your official digital certificate, every aspect of your
                            speaker journey is prepared and fully supported.
                        </p>
                    </div>

                    <div className="sc-grid-4 sc-reveal">
                        {DUBAI_EVENT.provided.map((item, i) => {
                            const IconComp = ICON_MAP[item.icon] || Award;
                            return (
                                <div key={i} className="sc-card">
                                    <div className="sc-icon-bubble">
                                        <IconComp size={24} />
                                    </div>
                                    <h3>{item.title}</h3>
                                    <p>{item.text}</p>
                                    {item.phone && (
                                        <div style={{ marginTop: "16px", paddingTop: "14px", borderTop: "1px solid rgba(255,255,255,0.08)", display: "flex", flexDirection: "column", gap: "8px" }}>
                                            <span style={{ fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--sc-gold)" }}>
                                                {item.phoneLabel || "On-Site & Photography Contact (DOP)"}
                                            </span>
                                            <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                                                <a 
                                                    href={`tel:${item.phone.replace(/\s+/g, '')}`} 
                                                    style={{ fontSize: "13px", fontWeight: 700, color: "#fff", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "6px" }}
                                                    title="Call DOP"
                                                >
                                                    <Phone size={13} style={{ color: "var(--sc-gold)" }} />
                                                    <span>{item.phone}</span>
                                                </a>
                                                <a 
                                                    href="https://wa.me/33754445418" 
                                                    target="_blank" 
                                                    rel="noopener noreferrer" 
                                                    style={{ fontSize: "11px", fontWeight: 700, color: "#4ade80", background: "rgba(74, 222, 128, 0.12)", border: "1px solid rgba(74, 222, 128, 0.3)", padding: "2px 8px", borderRadius: "6px", textDecoration: "none" }}
                                                >
                                                    WhatsApp
                                                </a>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* ─── HOTEL BOOKED FOR SPEAKER STAY ───────────────── */}
            <section id="hotel" className="sc-section">
                <div className="sc-container">
                    <div className="sc-split sc-reveal">
                        {/* Media image of hotel room stay */}
                        <div>
                            <div className="sc-media-frame">
                                <img
                                    src={DUBAI_EVENT.hotel.image}
                                    alt="Holiday Inn Express Dubai Airport Hotel Room"
                                />
                                <div className="sc-media-badge">
                                    <div style={{ display: "flex", gap: "3px", color: "#f59e0b", marginBottom: "4px" }}>
                                        {Array.from({ length: DUBAI_EVENT.hotel.stars }).map((_, i) => (
                                            <Star key={i} size={14} fill="#f59e0b" />
                                        ))}
                                    </div>
                                    <strong style={{ fontSize: "14px", display: "block" }}>
                                        Official Speaker Stay & Venue
                                    </strong>
                                    <span style={{ fontSize: "12px", color: "var(--sc-muted)" }}>
                                        Directly opposite DXB Terminal 3
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Hotel Details & Check-in Info */}
                        <div>
                            <span className="sc-eyebrow">ACCOMMODATION & VENUE</span>
                            <h2 className="sc-section-title sc-display">
                                Hotel Booked For <span className="sc-gold-text">Your Stay</span>
                            </h2>
                            <p style={{ color: "#d2d6ea", fontSize: "16.5px", lineHeight: "1.7" }}>
                                All confirmed keynote speakers are hosted at the official conference venue hotel,
                                <b> {DUBAI_EVENT.hotel.name}</b>. Your conference halls, dining lounges, and hotel
                                rooms are all located inside the same integrated property for effortless convenience.
                            </p>

                            <ul className="sc-check-list">
                                {DUBAI_EVENT.hotel.highlights.map((h, i) => (
                                    <li key={i}>
                                        <CheckCircle2 size={18} />
                                        <span>{h}</span>
                                    </li>
                                ))}
                            </ul>

                            <div style={{ marginTop: "26px", display: "flex", gap: "12px", flexWrap: "wrap" }}>
                                <a
                                    href={DUBAI_EVENT.mapsUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="sc-btn sc-btn-gold"
                                    style={{ height: "46px", padding: "0 22px", fontSize: "14px" }}
                                >
                                    <MapPin size={15} />
                                    <span>Get Directions on Google Maps</span>
                                    <ExternalLink size={13} />
                                </a>
                            </div>

                            {/* Dedicated On-Site & Photography Contact (DOP) Spotlight Card */}
                            {DUBAI_EVENT.onsiteContact && (
                                <div
                                    style={{
                                        marginTop: "26px",
                                        padding: "22px 24px",
                                        borderRadius: "18px",
                                        background: "linear-gradient(135deg, rgba(226, 184, 92, 0.12) 0%, rgba(11, 16, 48, 0.95) 100%)",
                                        border: "1px solid rgba(226, 184, 92, 0.35)",
                                        display: "flex",
                                        flexDirection: "column",
                                        gap: "12px",
                                        boxShadow: "0 12px 30px rgba(0, 0, 0, 0.35)",
                                    }}
                                >
                                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "8px" }}>
                                        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                                            <div style={{ width: "38px", height: "38px", borderRadius: "10px", background: "rgba(226, 184, 92, 0.2)", color: "var(--sc-gold)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                                <Camera size={20} />
                                            </div>
                                            <div>
                                                <div style={{ fontSize: "10.5px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--sc-gold)" }}>
                                                    {DUBAI_EVENT.onsiteContact.role}
                                                </div>
                                                <div style={{ fontSize: "15px", fontWeight: 800, color: "#fff" }}>
                                                    {DUBAI_EVENT.onsiteContact.title}
                                                </div>
                                            </div>
                                        </div>
                                        <span style={{ fontSize: "11px", fontWeight: 700, padding: "3px 9px", borderRadius: "999px", background: "rgba(74, 222, 128, 0.15)", color: "#4ade80", border: "1px solid rgba(74, 222, 128, 0.3)" }}>
                                            ● On-Site Direct Line
                                        </span>
                                    </div>

                                    <p style={{ fontSize: "13.5px", color: "#d2d6ea", margin: "2px 0 4px 0", lineHeight: "1.6" }}>
                                        {DUBAI_EVENT.onsiteContact.note}
                                    </p>

                                    <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap", paddingTop: "4px" }}>
                                        <a
                                            href={DUBAI_EVENT.onsiteContact.tel}
                                            className="sc-btn sc-btn-gold"
                                            style={{ height: "40px", padding: "0 20px", fontSize: "13.5px", fontWeight: 700 }}
                                        >
                                            <Phone size={14} />
                                            <span>Call: {DUBAI_EVENT.onsiteContact.phone}</span>
                                        </a>
                                        <a
                                            href={DUBAI_EVENT.onsiteContact.whatsapp}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="sc-btn sc-btn-outline"
                                            style={{ height: "40px", padding: "0 18px", fontSize: "13px", background: "rgba(255,255,255,0.04)" }}
                                        >
                                            <ExternalLink size={13} />
                                            <span>WhatsApp DOP</span>
                                        </a>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Interactive Google Maps iframe */}
                    <div className="sc-map sc-reveal" style={{ marginTop: "50px" }}>
                        <iframe
                            title="Holiday Inn Express Dubai Airport Google Maps"
                            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d720.915840596978!2d55.360557209372416!3d25.242778564800638!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3e5f5cf8c26f4ab3%3A0x285ae6aa75f7e0d2!2sHoliday%20Inn%20Express%20Dubai%20Airport%20by%20IHG!5e0!3m2!1sen!2sin!4v1790060837841!5m2!1sen!2sin"
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                        />
                    </div>
                </div>
            </section>

            {/* ─── CONFERENCE MEDIA GALLERY (UPLOADED BY STAFF) ─── */}
            <div id="gallery" />
            <section id="conference-gallery" className="sc-section" style={{ background: "rgba(11, 16, 48, 0.45)" }}>
                <div className="sc-container">
                    <div style={{ textAlign: "center", marginBottom: "36px" }}>
                        <span className="sc-eyebrow">CONFERENCE HIGHLIGHTS & SPEAKERS ALBUMS</span>
                        <h2 className="sc-section-title sc-display">
                            Dubai Series <span className="sc-gold-text">Conference Gallery</span>
                        </h2>
                        <p className="sc-section-lead" style={{ margin: "0 auto", maxWidth: "680px" }}>
                            Each keynote speaker has a dedicated photo album folder. Click on any speaker's card below to explore and download their on-stage keynote and award moments.
                        </p>
                    </div>

                    <SpeakerFolderGallery
                        galleryItems={galleryItems}
                        speakers={speakers}
                        loading={loadingGallery}
                        onRefresh={() => loadConferenceGallery(true)}
                    />
                </div>
            </section>

            <section className="sc-section" style={{ background: "rgba(11, 16, 48, 0.25)" }}>
                <div className="sc-container">
                    <div style={{ textAlign: "center", marginBottom: "40px" }}>
                        <span className="sc-eyebrow">ICONIC DESTINATIONS</span>
                        <h2 className="sc-section-title sc-display">
                            Experience the Wonders of <span className="sc-gold-text">Dubai</span>
                        </h2>
                        <p className="sc-section-lead" style={{ margin: "0 auto" }}>
                            Explore architectural marvels, heritage souks, golden desert dunes, and futuristic skyline
                            attractions during your stay in Dubai. Click any image to view in full resolution.
                        </p>
                    </div>

                    <div className="sc-gallery">
                        {DUBAI_EVENT.gallery.map((img, idx) => (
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

            {/* Lightbox Modal */}
            {lightboxImage && (
                <div className="sc-lightbox" onClick={() => setLightboxImage(null)}>
                    <button
                        type="button"
                        onClick={() => setLightboxImage(null)}
                        className="sc-burger"
                        style={{ background: "rgba(255,255,255,0.15)" }}
                    >
                        <X size={22} />
                    </button>
                    <div onClick={(e) => e.stopPropagation()} style={{ textAlign: "center", maxWidth: "92vw", maxHeight: "86vh" }}>
                        {lightboxImage.mediaType === "video" ? (
                            <video
                                src={lightboxImage.src}
                                controls
                                autoPlay
                                style={{ maxWidth: "100%", maxHeight: "76vh", borderRadius: "12px", background: "#000" }}
                            />
                        ) : (
                            <img src={lightboxImage.src} alt={lightboxImage.title} />
                        )}
                        <h4 style={{ color: "#fff", marginTop: "16px", fontFamily: "var(--sc-display)", fontSize: "22px" }}>
                            {lightboxImage.title}
                        </h4>
                    </div>
                </div>
            )}

            <SiteFooter onAdminClick={onAdminClick} />
        </div>
    );
}
