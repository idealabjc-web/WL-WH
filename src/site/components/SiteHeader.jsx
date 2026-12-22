import React, { useState, useEffect } from "react";
import { Link, navigate } from "../router";
import { BRAND, SERIES } from "../seriesData";
import { ChevronDown, Sparkles, Menu, X, ArrowRight } from "lucide-react";
import AeroplaneAnimation from "./AeroplaneAnimation";

export default function SiteHeader({ activeSeries = null, activePage = null, onAdminClick }) {
    const [scrolled, setScrolled] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 30);
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    // Close menus on click outside
    useEffect(() => {
        const close = (e) => {
            if (!e.target.closest(".sc-dropdown-wrap")) setDropdownOpen(false);
        };
        document.addEventListener("click", close);
        return () => document.removeEventListener("click", close);
    }, []);

    const resolvedSeries = activeSeries || "dubai-series";
    const seriesSpeakersHref = `/${resolvedSeries}#speakers`;
    const seriesAgendaHref = `/${resolvedSeries}/agenda`;

    const handleNavigateToSpeakers = (e) => {
        e.preventDefault();
        setMobileOpen(false);
        const currentPath = window.location.pathname.replace(/\/+$/, "") || "/";
        const targetPath = `/${resolvedSeries}`;

        if (currentPath === targetPath) {
            const el = document.getElementById("speakers");
            if (el) {
                el.scrollIntoView({ behavior: "smooth", block: "start" });
                window.history.pushState({}, "", `${targetPath}#speakers`);
                return;
            }
        }
        navigate(`${targetPath}#speakers`);
    };

    const handleSectionNav = (hash) => (e) => {
        e.preventDefault();
        setMobileOpen(false);
        const currentPath = window.location.pathname.replace(/\/+$/, "") || "/";
        const basePath = activeSeries === "paris-series" ? "/paris-series" : "/dubai-series";
        if (currentPath === basePath) {
            const el = document.getElementById(hash);
            if (el) {
                el.scrollIntoView({ behavior: "smooth", block: "start" });
                window.history.pushState({}, "", `${basePath}#${hash}`);
                return;
            }
        }
        navigate(`${basePath}#${hash}`);
    };

    const handleGalleryNav = (e) => {
        e.preventDefault();
        setMobileOpen(false);
        const currentPath = window.location.pathname.replace(/\/+$/, "") || "/";
        if (currentPath === "/dubai-series") {
            const el = document.getElementById("conference-gallery") || document.getElementById("gallery");
            if (el) {
                el.scrollIntoView({ behavior: "smooth", block: "start" });
                window.history.pushState({}, "", "/dubai-series#conference-gallery");
                return;
            }
        }
        if (!activeSeries) {
            navigate("/gallery");
            return;
        }
        // Always open the dedicated gallery page for any series
        navigate(`/gallery?series=${encodeURIComponent(activeSeries)}`);
    };

    const handlePartnersNav = (e) => {
        e.preventDefault();
        setMobileOpen(false);
        const currentPath = window.location.pathname.replace(/\/+$/, "") || "/";
        if (currentPath === "/") {
            const el = document.getElementById("partners");
            if (el) {
                el.scrollIntoView({ behavior: "smooth", block: "start" });
                window.history.pushState({}, "", "/#partners");
                return;
            }
        }
        navigate("/#partners");
    };

    return (
        <>
            <header className={`sc-header ${scrolled ? "is-scrolled" : ""}`}>
                <div className="sc-container">
                    <div className="sc-header-inner">
                        {/* Brand Logo */}
                        <Link to="/" className="sc-logo" aria-label="Speaker Chapters Home" style={{ touchAction: "manipulation" }}>
                            <img
                                src="/Speaker%20Chapters%20Global%20Series%20Logo%20(2).png"
                                alt="Speaker Chapters Global Series"
                                className="sc-logo-img"
                            />
                        </Link>

                        {/* Desktop Navigation */}
                        <nav className="sc-nav" aria-label="Main Navigation">
                            <Link to="/" className="sc-nav-link">Home</Link>

                            {/* Series Dropdown */}
                            <div className={`sc-dropdown-wrap ${dropdownOpen ? "is-open" : ""}`}>
                                <button
                                    type="button"
                                    className="sc-nav-link"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setDropdownOpen(!dropdownOpen);
                                    }}
                                    aria-expanded={dropdownOpen}
                                >
                                    <span>Series</span>
                                    <ChevronDown size={14} />
                                </button>

                                <div className="sc-dropdown">
                                    <div style={{ padding: "8px 12px 6px", fontSize: "11px", fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--sc-gold)" }}>
                                        Global Destinations
                                    </div>
                                    {SERIES.map((s) => {
                                        const isCurrent = activeSeries === s.slug;
                                        return (
                                            <Link
                                                key={s.slug}
                                                to={`/${s.slug}`}
                                                className="sc-dd-item"
                                                onClick={() => {
                                                    setDropdownOpen(false);
                                                    if (window.location.pathname === `/${s.slug}` && !window.location.hash) {
                                                        window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
                                                    }
                                                }}
                                            >
                                                <div className="sc-dd-thumb">
                                                    <img src={s.cover} alt={s.city} loading="lazy" />
                                                </div>
                                                <div style={{ flex: 1, minWidth: 0 }}>
                                                    <div className="sc-dd-title">
                                                        <span>{s.city} Series</span>
                                                        <span>{s.flag}</span>
                                                        {s.status === "live" ? (
                                                            <span className="sc-pill sc-pill-live">Live</span>
                                                        ) : s.status === "upcoming" ? (
                                                            <span className="sc-pill sc-pill-upcoming">{s.badgeLabel || "Upcoming"}</span>
                                                        ) : (
                                                            <span className="sc-pill sc-pill-soon">Soon</span>
                                                        )}
                                                    </div>
                                                    <div className="sc-dd-sub">{s.dates} · {s.country}</div>
                                                </div>
                                            </Link>
                                        );
                                    })}
                                </div>
                            </div>

                            {activeSeries && (
                                <Link
                                    to={seriesSpeakersHref}
                                    className="sc-nav-link"
                                    onClick={handleNavigateToSpeakers}
                                >
                                    Speakers Directory
                                </Link>
                            )}

                            {activeSeries && (
                                <Link
                                    to={seriesAgendaHref}
                                    className={`sc-nav-link ${activePage === "agenda" ? "is-active" : ""}`}
                                    onClick={() => setMobileOpen(false)}
                                >
                                    Agenda
                                </Link>
                            )}

                            <a
                                href={!activeSeries ? "/gallery" : `/gallery?series=${activeSeries}`}
                                className={`sc-nav-link ${activePage === "gallery" ? "is-active" : ""}`}
                                onClick={handleGalleryNav}
                            >
                                Gallery
                            </a>

                            <Link
                                to="/speaker-wall"
                                className={`sc-nav-link sc-nav-speaker-wall ${
                                    activePage === "speaker-wall" || activePage === "testimonials" ? "is-active" : ""
                                }`}
                                onClick={() => setMobileOpen(false)}
                            >
                                <Sparkles size={14} style={{ color: "var(--sc-gold)" }} />
                                <span>Speaker Wall</span>
                            </Link>
                        </nav>

                        {/* Right Action: Aeroplane Animation */}
                        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                            <AeroplaneAnimation activeSeries={activeSeries} />

                            {/* Mobile burger */}
                            <button
                                type="button"
                                className="sc-burger"
                                onClick={() => setMobileOpen(!mobileOpen)}
                                aria-label="Toggle menu"
                            >
                                {mobileOpen ? <X size={20} /> : <Menu size={20} />}
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Mobile drawer */}
            <div className={`sc-mobile-menu ${mobileOpen ? "is-open" : ""}`}>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    <Link to="/" className="sc-nav-link" onClick={() => setMobileOpen(false)}>
                        Home
                    </Link>
                    <Link to="/dubai-series" className="sc-nav-link" onClick={() => {
                        setMobileOpen(false);
                        if (window.location.pathname === "/dubai-series" && !window.location.hash) {
                            window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
                        }
                    }}>
                        🇦🇪 Dubai Series (Live Event)
                    </Link>
                    <Link to="/paris-series" className="sc-nav-link" onClick={() => setMobileOpen(false)}>
                        🇫🇷 Paris Series (March 2027)
                    </Link>
                    <Link to="/newyork-series" className="sc-nav-link" onClick={() => setMobileOpen(false)}>
                        🇺🇸 New York Series (March 8–9, 2027)
                    </Link>
                    <Link to="/miami-series" className="sc-nav-link" onClick={() => setMobileOpen(false)}>
                        🇺🇸 Miami Series (Sept 8–10, 2027)
                    </Link>
                    <Link to="/canada-series" className="sc-nav-link" onClick={() => setMobileOpen(false)}>
                        🇨🇦 Canada Series (2027)
                    </Link>
                    <Link to="/japan-series" className="sc-nav-link" onClick={() => setMobileOpen(false)}>
                        🇯🇵 Japan Series (2027)
                    </Link>

                    <h4>Other Destinations</h4>
                    {SERIES.filter((s) => s.status === "soon").map((s) => (
                        <Link
                            key={s.slug}
                            to={`/${s.slug}`}
                            className="sc-nav-link"
                            style={{ display: "flex", justifyContent: "space-between" }}
                            onClick={() => setMobileOpen(false)}
                        >
                            <span>{s.flag} {s.city} Series</span>
                            <span className="sc-pill sc-pill-soon">{s.dates}</span>
                        </Link>
                    ))}

                    <h4>Event Navigation</h4>
                    <Link to="/paris-series#tracks" className="sc-nav-link" onClick={() => setMobileOpen(false)}>
                        Paris Summit Tracks & Focus
                    </Link>
                    <Link
                        to="/speaker-wall"
                        className="sc-nav-link"
                        style={{
                            color: "var(--sc-gold)",
                            fontWeight: 700,
                            background: "rgba(226, 184, 92, 0.1)",
                            border: "1px solid rgba(226, 184, 92, 0.32)",
                        }}
                        onClick={() => setMobileOpen(false)}
                    >
                        ✦ Speaker Wall
                    </Link>
                    <Link to="/dubai-series#event-details" className="sc-nav-link" onClick={handleSectionNav("event-details")}>
                        Event Details & What's Provided
                    </Link>
                    <Link to="/dubai-series#hotel" className="sc-nav-link" onClick={handleSectionNav("hotel")}>
                        Speaker Hotel & Stay
                    </Link>
                    {activeSeries && (
                        <Link
                            to={seriesSpeakersHref}
                            className="sc-nav-link"
                            onClick={handleNavigateToSpeakers}
                        >
                            Speakers Directory
                        </Link>
                    )}
                    <Link
                        to={activeSeries === "paris-series" ? "/paris-series/agenda" : "/dubai-series/agenda"}
                        className="sc-nav-link"
                        onClick={() => setMobileOpen(false)}
                    >
                        Agenda
                    </Link>
                    <Link to="/dubai-series#conference-gallery" className="sc-nav-link" onClick={handleSectionNav("conference-gallery")}>
                        Conference Gallery
                    </Link>
                    <Link to="/dubai-series#gallery" className="sc-nav-link" onClick={handleSectionNav("gallery")}>
                        Experience Gallery
                    </Link>
                    <a href="#partners" className="sc-nav-link" onClick={handlePartnersNav}>
                        Supporting Partners
                    </a>

                    <div style={{ marginTop: "24px", display: "flex", flexDirection: "column", gap: "10px" }}>
                        <Link to="/dubai-series" className="sc-btn sc-btn-gold" onClick={() => setMobileOpen(false)}>
                            Explore Dubai Series 🇦🇪 (Current Event)
                        </Link>
                        <Link to="/paris-series" className="sc-btn sc-btn-ghost" onClick={() => setMobileOpen(false)}>
                            Paris Series 🇫🇷 (March 2027)
                        </Link>
                    </div>
                </div>
            </div>
        </>
    );
}
