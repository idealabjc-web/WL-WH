import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { 
    Camera, CameraOff, Search, SwitchCamera, BadgeCheck, 
    CheckCircle2, Clock, Calendar,
    QrCode as QrIcon, ChevronDown, ChevronUp, Sparkles, Send,
    Home, UserCheck, X, Users, Eye, ArrowRight, ShieldCheck,
    SlidersHorizontal, Check, AlertTriangle, Smartphone, ListFilter,
    LogOut, MessageSquare, RotateCcw, Wifi, Mic, Monitor, Globe
} from "lucide-react";
import jsQR from "jsqr";
import QRCode from "qrcode";
import { inputCls } from "../components/common/UIAtoms";
import ProfileCard from "../components/ProfileCard";
import SpeakerAvatar from "../components/common/SpeakerAvatar";

export function formatTimeAmPm(timeStr) {
    if (!timeStr) return "";
    if (/am|pm/i.test(timeStr)) return timeStr;
    return timeStr.replace(/(\b\d{1,2}):(\d{2})\b/g, (match, h, m) => {
        const hour = parseInt(h, 10);
        if (isNaN(hour)) return match;
        const ampm = hour >= 12 ? "PM" : "AM";
        const hour12 = hour % 12 === 0 ? 12 : hour % 12;
        const padHour = String(hour12).padStart(2, "0");
        return `${padHour}:${m} ${ampm}`;
    });
}

export function formatFullDate(d) {
    if (!d) return "";
    if (/^\d{4}-\d{2}-\d{2}$/.test(d)) {
        const [y, m, day] = d.split("-").map(Number);
        const dt = new Date(y, m - 1, day);
        return dt.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    }
    return d;
}

export function formatStayDates(inDate, outDate, accommodationStatus) {
    if (accommodationStatus === "Without Accommodation") {
        return "Without Accommodation";
    }
    const parse = (d) => {
        if (!d) return null;
        if (/^\d{4}-\d{2}-\d{2}$/.test(d)) {
            const [y, m, day] = d.split("-").map(Number);
            const dt = new Date(y, m - 1, day);
            const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
            return `${monthNames[dt.getMonth()]} ${dt.getDate()}`;
        }
        return d;
    };
    const checkinFormatted = parse(inDate);
    const checkoutFormatted = parse(outDate);

    if (checkinFormatted && checkoutFormatted) {
        return `${checkinFormatted} – ${checkoutFormatted}`;
    }
    if (checkinFormatted) return `In: ${checkinFormatted}`;
    if (checkoutFormatted) return `Out: ${checkoutFormatted}`;
    return "Nov 24 – Nov 27";
}

export default function CheckinPage({ 
    speakers, 
    onConfirm, 
    onCheckout,
    onUndoCheckout,
    onSaveNotes, 
    toast, 
    isSpeaker = false, 
    currentSpeaker = null, 
    forcedSubTab = null,
    onNavigateTab = null,
    currentEvent = null
}) {
    // Top subnav bar state: "home" | "qr"
    const [activeSubTabState, setActiveSubTabState] = useState("home");
    const activeSubTab = forcedSubTab || activeSubTabState;
    
    // Mobile station view toggle for QR Scan tab on phones (< md): "camera" | "directory"
    const [qrMobileView, setQrMobileView] = useState("camera");

    // Directory search & filter states
    const [query, setQuery] = useState("");
    const [matches, setMatches] = useState([]);
    const [selected, setSelected] = useState(null);
    const [selectedSource, setSelectedSource] = useState(null); // "directory" | "camera" | null
    const [filterStatus, setFilterStatus] = useState("all"); // "all" | "pending" | "checkedin"
    const [countryFilter, setCountryFilter] = useState("all");
    
    // Camera scanner states
    const [scanning, setScanning] = useState(false);
    const [facingMode, setFacingMode] = useState("environment");
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const streamRef = useRef(null);
    const rafRef = useRef(null);
    const speakersRef = useRef(speakers);

    const mySpeaker = currentSpeaker 
        ? (speakers.find(s => s.id === currentSpeaker.id) || currentSpeaker) 
        : null;

    const defaultEventDay = currentEvent?.days?.[0] || "November 25";
    const eventVenueShort = (!currentEvent || currentEvent.slug === "dubai")
        ? "Holiday Inn Express"
        : (currentEvent.venueShort && currentEvent.venueShort !== "Coming Soon"
            ? currentEvent.venueShort
            : `${currentEvent.city}, ${currentEvent.country}`);
    const eventWifiName = `WL-WH-${(currentEvent?.shortName || currentEvent?.city || "Dubai").replace(/\s+/g, "")}-VIP`;
    const eventYear = (currentEvent?.dates || "2026").match(/\d{4}/)?.[0] || "2026";

    const mySpeakerSessions = useMemo(() => {
        if (!mySpeaker) return [];
        if (Array.isArray(mySpeaker.sessions) && mySpeaker.sessions.length > 0) {
            return mySpeaker.sessions;
        }
        if (mySpeaker.day || mySpeaker.timeSlot || mySpeaker.time_slot || mySpeaker.conferenceRoom || mySpeaker.conference_room) {
            return [{
                id: 'primary',
                day: mySpeaker.day || defaultEventDay,
                timeSlot: mySpeaker.timeSlot || mySpeaker.time_slot || '10:30 – 10:55',
                conferenceRoom: mySpeaker.conferenceRoom || mySpeaker.conference_room || mySpeaker.room || 'Room 1',
                sessionTitle: mySpeaker.sessionTitle || mySpeaker.session_title
            }];
        }
        return [];
    }, [mySpeaker, defaultEventDay]);

    const [qrDataUrl, setQrDataUrl] = useState(mySpeaker?.qrUrl || "");
    const [noteInput, setNoteInput] = useState(mySpeaker?.concerns || "");

    const isMySpeakerCheckedIn = Boolean(mySpeaker?.checkedIn || mySpeaker?.checked_in);
    const isMySpeakerCheckedOut = Boolean(mySpeaker?.checkedOut || mySpeaker?.checked_out);
    const mySpeakerCheckedInAt = mySpeaker?.checkedInAt || mySpeaker?.checked_in_at;
    const mySpeakerCheckedOutAt = mySpeaker?.checkedOutAt || mySpeaker?.checked_out_at;

    // 3D Card Physics, Badge Flip & Live Countdown
    const [isBadgeFlipped, setIsBadgeFlipped] = useState(false);
    const [cardTilt, setCardTilt] = useState({ x: 0, y: 0, sheenX: 50, sheenY: 50 });
    const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

    useEffect(() => {
        const targetDate = new Date("2026-11-25T10:30:00+04:00").getTime();
        const updateCountdown = () => {
            const now = new Date().getTime();
            const diff = Math.max(0, targetDate - now);
            const days = Math.floor(diff / (1000 * 60 * 60 * 24));
            const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((diff % (1000 * 60)) / 1000);
            setCountdown({ days, hours, minutes, seconds });
        };
        updateCountdown();
        const interval = setInterval(updateCountdown, 1000);
        return () => clearInterval(interval);
    }, []);

    const handleCardMouseMove = (e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const rotX = ((y / rect.height) - 0.5) * -6; // -3 to +3 deg
        const rotY = ((x / rect.width) - 0.5) * 6;   // -3 to +3 deg
        setCardTilt({
            x: rotX,
            y: rotY,
            sheenX: (x / rect.width) * 100,
            sheenY: (y / rect.height) * 100,
        });
    };

    const handleCardMouseLeave = () => {
        setCardTilt({ x: 0, y: 0, sheenX: 50, sheenY: 50 });
    };

    useEffect(() => {
        if (mySpeaker?.id) {
            QRCode.toDataURL(mySpeaker.id, { width: 400, margin: 1, color: { dark: "#0f172a", light: "#ffffff" } })
                .then(url => setQrDataUrl(url))
                .catch(() => {});
        }
    }, [mySpeaker?.id]);

    useEffect(() => {
        if (mySpeaker?.concerns) {
            setNoteInput(mySpeaker.concerns);
        }
    }, [mySpeaker?.concerns]);

    useEffect(() => {
        speakersRef.current = speakers;
    }, [speakers]);

    // Close open dropdown on Escape key
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === "Escape" && selected) {
                setSelected(null);
                setSelectedSource(null);
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [selected]);

    const current = selected ? speakers.find((s) => s.id === selected.id) || selected : null;

    const matchSpeaker = (rawId) => {
        let val = rawId.trim();
        
        // Extract ID if the QR contains a full URL (e.g. https://.../check-in/SPEAKER-123 or Supabase URL)
        try {
            if (val.startsWith("http")) {
                const url = new URL(val);
                // Strip off query string and hash by using pathname
                const parts = url.pathname.split("/");
                val = parts[parts.length - 1]; // get the last part of the path
            } else {
                // If not http, it might still have query params if it was a weird string, strip them
                val = val.split('?')[0].split('#')[0];
            }
        } catch (e) {
            // ignore if not a valid URL
        }

        // Always remove .png or .jpg extension if present (whether from URL or raw string)
        val = val.replace(/\.(png|jpg|jpeg)$/i, "");

        const found = speakersRef.current.find((s) => s.id.toLowerCase() === val.toLowerCase());
        if (found) {
            if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
            setSelected(found);
            setSelectedSource("camera");
            toast(`Scanned badge: ${found.name}`);
        } else {
            if (navigator.vibrate) navigator.vibrate([400]);
            toast(`No speaker matches badge "${val}". They may not be registered yet.`);
        }
    };

    const handleSearchSubmit = () => {
        const q = query.trim().toLowerCase();
        if (!q) return;
        const exact = speakers.find((s) => s.id.toLowerCase() === q);
        if (exact) {
            setSelected(exact);
            setSelectedSource("directory");
            setMatches([]);
            return;
        }
        const found = speakers.filter((s) => 
            s.name.toLowerCase().includes(q) || 
            s.id.toLowerCase().includes(q) ||
            (s.sessionTitle && s.sessionTitle.toLowerCase().includes(q))
        );
        if (found.length === 1) {
            setSelected(found[0]);
            setSelectedSource("directory");
            setMatches([]);
        } else if (found.length > 1) {
            setMatches(found);
            setSelected(null);
            setSelectedSource(null);
        } else {
            setMatches([]);
            setSelected(null);
            setSelectedSource(null);
            toast(`No speaker found for "${query}".`);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter") {
            handleSearchSubmit();
        }
    };

    const stopScan = useCallback(() => {
        setScanning(false);
        if (rafRef.current) {
            cancelAnimationFrame(rafRef.current);
            rafRef.current = null;
        }
        if (streamRef.current) {
            streamRef.current.getTracks().forEach((t) => t.stop());
            streamRef.current = null;
        }
        if (videoRef.current) {
            videoRef.current.srcObject = null;
        }
    }, []);

    const startScan = async (targetMode = facingMode) => {
        // Stop any currently running stream first
        if (streamRef.current) {
            streamRef.current.getTracks().forEach((t) => t.stop());
            streamRef.current = null;
        }
        if (rafRef.current) {
            cancelAnimationFrame(rafRef.current);
            rafRef.current = null;
        }

        const video = videoRef.current;
        if (!video) {
            toast("Camera element not ready.");
            return;
        }

        let stream = null;
        try {
            // Priority 1: High resolution back/environment camera
            stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    facingMode: { ideal: targetMode },
                    width: { ideal: 1280 },
                    height: { ideal: 720 },
                },
                audio: false,
            });
        } catch (err1) {
            try {
                // Priority 2: Standard constraints without resolution requirements
                stream = await navigator.mediaDevices.getUserMedia({
                    video: { facingMode: targetMode },
                    audio: false,
                });
            } catch (err2) {
                try {
                    // Priority 3: Any available video device
                    stream = await navigator.mediaDevices.getUserMedia({
                        video: true,
                        audio: false,
                    });
                } catch (err3) {
                    console.error("Camera access failed:", err3);
                    toast("Camera unavailable — check browser permissions or use search.");
                    stopScan();
                    return;
                }
            }
        }

        streamRef.current = stream;

        // Essential iOS Safari WebKit configuration before playback
        video.srcObject = stream;
        video.setAttribute("playsinline", "true");
        video.setAttribute("webkit-playsinline", "true");
        video.muted = true;

        try {
            await video.play();
        } catch (playErr) {
            console.warn("video.play() warning:", playErr);
        }

        setScanning(true);

        // Continuous QR scanner loop
        const loop = () => {
            if (!streamRef.current) return;
            const canvas = canvasRef.current;
            if (video && canvas && video.readyState >= 2 && video.videoWidth > 0) {
                // Scale down for performance
                const scale = Math.min(1, 640 / video.videoWidth);
                canvas.width = video.videoWidth * scale;
                canvas.height = video.videoHeight * scale;
                const ctx = canvas.getContext("2d", { willReadFrequently: true });
                if (ctx) {
                    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                    const code = jsQR(imgData.data, imgData.width, imgData.height, {
                        inversionAttempts: "dontInvert",
                    });
                    if (code && code.data) {
                        stopScan();
                        matchSpeaker(code.data);
                        return;
                    }
                }
            }
            rafRef.current = requestAnimationFrame(loop);
        };

        rafRef.current = requestAnimationFrame(loop);
    };

    const toggleCamera = () => {
        const nextMode = facingMode === "environment" ? "user" : "environment";
        setFacingMode(nextMode);
        if (scanning) {
            startScan(nextMode);
        }
    };

    const handleSubTabChange = (nextTab) => {
        setActiveSubTabState(nextTab);
        if (nextTab !== "qr" && scanning) {
            stopScan();
        }
    };

    useEffect(() => () => stopScan(), [stopScan]);

    // Countries extracted only from registered speakers
    const registeredCountries = useMemo(() => {
        const counts = {};
        (speakers || []).forEach(s => {
            const c = (s.country || "").trim();
            if (c) counts[c] = (counts[c] || 0) + 1;
        });
        return Object.keys(counts).sort((a, b) => a.localeCompare(b)).map(name => ({
            name,
            count: counts[name]
        }));
    }, [speakers]);

    // Filtered speakers list for Directory Lookups in QR Scan
    const filteredSpeakers = useMemo(() => {
        const q = query.trim().toLowerCase();
        return (speakers || []).filter((s) => {
            const matchesQuery = !q || 
                (s.name && s.name.toLowerCase().includes(q)) || 
                (s.id && s.id.toLowerCase().includes(q)) || 
                (s.sessionTitle && s.sessionTitle.toLowerCase().includes(q)) ||
                (s.room && s.room.toLowerCase().includes(q)) ||
                (s.country && s.country.toLowerCase().includes(q));

            if (countryFilter !== "all") {
                const spkCountry = (s.country || "").trim().toLowerCase();
                if (spkCountry !== countryFilter.toLowerCase()) return false;
            }

            const isChecked = Boolean(s.checkedIn || s.checked_in);
            const isDeparted = Boolean(s.checkedOut || s.checked_out);
            const matchesStatus = 
                filterStatus === "all" ? true :
                filterStatus === "onsite" || filterStatus === "checkedin" ? (isChecked && !isDeparted) :
                filterStatus === "checkedout" ? isDeparted :
                filterStatus === "pending" ? !isChecked : true;

            return matchesQuery && matchesStatus;
        });
    }, [speakers, query, filterStatus, countryFilter]);

    const checkedOutCount = (speakers || []).filter(s => !!(s.checkedOut || s.checked_out)).length;
    const checkedInCount = (speakers || []).filter(s => !!(s.checkedIn || s.checked_in) && !(s.checkedOut || s.checked_out)).length;
    const pendingCount = (speakers || []).filter(s => !(s.checkedIn || s.checked_in)).length;

    return (
        <div className="space-y-4 sm:space-y-6">
            {/* Top Subnav / Filter Bar: Home vs QR Scan (Optimized for Mobile Touch & Tablet) */}
            {!forcedSubTab && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2.5 sm:pb-3 border-b border-slate-200/90">
                <div className="grid grid-cols-2 w-full sm:w-auto sm:flex items-center p-1 sm:p-1.5 bg-slate-200/75 dark:bg-slate-800/75 rounded-2xl border border-slate-300/70 shadow-xs backdrop-blur-xs">
                    <button
                        type="button"
                        id="checkin-subnav-home"
                        onClick={() => handleSubTabChange("home")}
                        className={`flex items-center justify-center gap-2 py-2 sm:py-2.5 px-3.5 sm:px-5 rounded-xl text-xs sm:text-sm font-semibold transition-all min-h-[44px] touch-manipulation ${
                            activeSubTab === "home"
                                ? "bg-white text-slate-900 dark:text-slate-100 shadow-sm border border-slate-200/80 font-bold"
                                : "text-slate-600 hover:text-slate-900 dark:text-slate-100 hover:bg-white/50"
                        }`}
                    >
                        <Home size={16} className={activeSubTab === "home" ? "text-amber-600 shrink-0" : "text-slate-500 shrink-0"} />
                        <span>Home</span>
                        {isSpeaker && (
                            <span className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded-md shrink-0 ${
                                activeSubTab === "home" ? "bg-amber-100 text-amber-600 dark:text-amber-500" : "bg-slate-300/60 text-slate-600"
                            }`}>
                                Pass
                            </span>
                        )}
                    </button>
                    
                    <button
                        type="button"
                        id="checkin-subnav-qr"
                        onClick={() => handleSubTabChange("qr")}
                        className={`flex items-center justify-center gap-2 py-2 sm:py-2.5 px-3.5 sm:px-5 rounded-xl text-xs sm:text-sm font-semibold transition-all min-h-[44px] touch-manipulation ${
                            activeSubTab === "qr"
                                ? "bg-white text-slate-900 dark:text-slate-100 shadow-sm border border-slate-200/80 font-bold"
                                : "text-slate-600 hover:text-slate-900 dark:text-slate-100 hover:bg-white/50"
                        }`}
                    >
                        <QrIcon size={16} className={activeSubTab === "qr" ? "text-amber-600 shrink-0" : "text-slate-500 shrink-0"} />
                        <span>QR Scan</span>
                        <span className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded-md shrink-0 ${
                            activeSubTab === "qr" ? "bg-amber-100 text-amber-600 dark:text-amber-500" : "bg-slate-300/60 text-slate-600"
                        }`}>
                            Scanner
                        </span>
                    </button>
                </div>

                {/* Subnav context hint (visible on tablet and desktop) */}
                <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${activeSubTab === "qr" ? "bg-amber-500 animate-pulse" : "bg-emerald-500"}`} />
                    <span className="font-medium truncate">
                        {activeSubTab === "home" 
                            ? (isSpeaker ? "Official Conference Speaker Pass & Arrival" : "Attendee Roster & Overview")
                            : "Reception Scanner & Attendee Verification Hub"}
                    </span>
                </div>
                </div>
            )}

            {/* Hidden canvas element for continuous QR decoding */}
            <canvas ref={canvasRef} style={{ display: "none" }} />

            {/* TAB 1: HOME VIEW (Keeps all current code) */}
            {activeSubTab === "home" && (
                <div className="animate-in fade-in duration-200 space-y-4 sm:space-y-6">
                    {/* Personal Digital Check-In Pass for Speaker with 3D Flip & Physics */}
                    {isSpeaker && mySpeaker && (
                        <div>
                            {/* 3D Perspective Card Flipper */}
                            <div 
                                className="perspective-container w-full"
                                onMouseMove={handleCardMouseMove}
                                onMouseLeave={handleCardMouseLeave}
                            >
                                <div 
                                    className={`card-flipper relative w-full ${isBadgeFlipped ? 'flipped' : ''}`}
                                    style={{
                                        transform: isBadgeFlipped 
                                            ? `rotateY(180deg)` 
                                            : `rotateX(${cardTilt.x}deg) rotateY(${cardTilt.y}deg)`,
                                        transition: isBadgeFlipped ? "transform 0.65s cubic-bezier(0.34, 1.2, 0.64, 1)" : "transform 0.15s ease-out",
                                    }}
                                >
                                    {/* FRONT FACE OF BADGE */}
                                    <div className="card-face-front bg-[#0A1233] border border-[#1E2A5A] rounded-3xl p-5 sm:p-6 shadow-2xl text-white relative overflow-hidden transition-all duration-300 hover:border-[#4457F5]/50">
                                        {/* Animated Gradient Accent Bar */}
                                        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#4457F5] via-[#3B6CF6] to-[#7A4DF0] animate-gradient-shift" />

                                        {/* Top Countdown Row */}
                                        <div className="flex flex-wrap items-center justify-start gap-3 pb-2.5 border-b border-[#1E2A5A]/80 text-xs">
                                            <div className="flex items-center gap-2">
                                                <span className="relative flex h-2 w-2">
                                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                                                </span>
                                                <span className="text-[#8B9BFF] font-semibold text-[11px] uppercase tracking-wider">Keynote Starts In:</span>
                                                <div className="flex items-center gap-1.5 font-mono text-white font-bold bg-[#050A1F] px-2.5 py-1 rounded-lg border border-[#1E2A5A]">
                                                    <span>{countdown.days}d</span>:
                                                    <span>{String(countdown.hours).padStart(2, '0')}h</span>:
                                                    <span>{String(countdown.minutes).padStart(2, '0')}m</span>:
                                                    <span className="text-emerald-400 font-black">{String(countdown.seconds).padStart(2, '0')}s</span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Pass Top Banner */}
                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-2.5 border-b border-[#1E2A5A]">
                                            <div className="min-w-0">
                                                <div className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] text-[#8B9BFF]">
                                                    OFFICIAL SPEAKER PASS
                                                </div>
                                                <div className="text-base sm:text-lg font-black font-mono text-white mt-0.5 tracking-wider">
                                                    BADGE ID: {mySpeaker.id}
                                                </div>
                                            </div>

                                            <div className={`inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full text-xs font-bold self-start sm:self-center shrink-0 border transition-all duration-300 ${
                                                isMySpeakerCheckedOut
                                                    ? "bg-purple-950/70 border-purple-500/50 text-purple-200 shadow-[0_0_15px_rgba(168,85,247,0.25)]"
                                                    : isMySpeakerCheckedIn
                                                    ? "bg-emerald-950/70 border-emerald-500/50 text-[#9FE0B9] shadow-[0_0_15px_rgba(16,185,129,0.3)] animate-pulse"
                                                    : "bg-amber-950/70 border-amber-500/50 text-amber-200 shadow-[0_0_15px_rgba(245,158,11,0.25)]"
                                            }`}>
                                                <span className="relative flex h-2 w-2">
                                                    {isMySpeakerCheckedIn && (
                                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#9FE0B9] opacity-75" />
                                                    )}
                                                    <span className={`relative inline-flex rounded-full h-2 w-2 ${
                                                        isMySpeakerCheckedOut
                                                            ? "bg-purple-400"
                                                            : isMySpeakerCheckedIn
                                                            ? "bg-[#9FE0B9] shadow-[0_0_8px_#10b981]"
                                                            : "bg-amber-400"
                                                    }`} />
                                                </span>
                                                <span>
                                                    {isMySpeakerCheckedOut 
                                                        ? "Officially Checked Out" 
                                                        : isMySpeakerCheckedIn 
                                                        ? "Officially Checked In · On-Site" 
                                                        : "Awaiting Arrival Check-In"}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Integrated Session Itinerary & Logistics Row */}
                                        <div className="py-2.5 border-b border-[#1E2A5A]/80 grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
                                            <div className="min-w-0 group cursor-default transition-all duration-300 hover:translate-x-1">
                                                <div className="text-[10px] font-bold uppercase tracking-wider text-[#8B9BFF] flex items-center gap-1.5 group-hover:text-white transition-colors">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-[#4457F5] shadow-[0_0_6px_#4457F5]" />
                                                    <span>{mySpeakerSessions.length > 1 ? `Allocated Slots (${mySpeakerSessions.length})` : "Day & Time"}</span>
                                                </div>
                                                <div 
                                                    className="text-xs sm:text-sm font-bold text-white mt-1 truncate"
                                                    title={mySpeakerSessions.length > 1 
                                                        ? mySpeakerSessions.map((s, i) => `Slot ${i + 1}: ${s.day} · ${formatTimeAmPm(s.timeSlot || s.time_slot)} (${s.conferenceRoom || s.conference_room || "Room 1"})`).join("\n")
                                                        : (mySpeaker.day ? `${mySpeaker.day}${mySpeaker.timeSlot || mySpeaker.time_slot ? ` · ${formatTimeAmPm(mySpeaker.timeSlot || mySpeaker.time_slot)}` : ""}` : `${defaultEventDay} · Schedule TBD`)
                                                    }
                                                >
                                                    {mySpeakerSessions.length > 1 
                                                        ? `${mySpeakerSessions.length} Confirmed Slots (${[...new Set(mySpeakerSessions.map(s => s.day?.replace('November ', 'Nov ')))].join(' & ')})` 
                                                        : (mySpeaker.day ? `${mySpeaker.day}${mySpeaker.timeSlot || mySpeaker.time_slot ? ` · ${formatTimeAmPm(mySpeaker.timeSlot || mySpeaker.time_slot)}` : ""}` : `${defaultEventDay} · Schedule TBD`)}
                                                </div>
                                            </div>

                                            <div className="min-w-0 md:border-l md:border-[#1E2A5A]/80 md:pl-5 group cursor-default transition-all duration-300 hover:translate-x-1">
                                                <div className="text-[10px] font-bold uppercase tracking-wider text-[#8B9BFF] flex items-center gap-1.5 group-hover:text-white transition-colors">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-[#3B6CF6] shadow-[0_0_6px_#3B6CF6]" />
                                                    <span>{mySpeakerSessions.length > 1 ? "Stages / Rooms" : "Venue / Stage"}</span>
                                                </div>
                                                <div 
                                                    className="text-xs sm:text-sm font-bold text-white mt-1 truncate" 
                                                    title={mySpeakerSessions.length > 1 
                                                        ? [...new Set(mySpeakerSessions.map(s => s.conferenceRoom || s.conference_room || s.room).filter(Boolean))].join(", ") + ` · ${eventVenueShort}` 
                                                        : `${mySpeaker.conferenceRoom || mySpeaker.room || "Room 1"} · ${eventVenueShort}`
                                                    }
                                                >
                                                    {mySpeakerSessions.length > 1 
                                                        ? `${[...new Set(mySpeakerSessions.map(s => s.conferenceRoom || s.conference_room || s.room).filter(Boolean))].join(" & ")} · ${eventVenueShort}` 
                                                        : `${mySpeaker.conferenceRoom || mySpeaker.room || "Room 1"} · ${eventVenueShort}`}
                                                </div>
                                            </div>

                                            <div className="min-w-0 border-t border-[#1E2A5A]/60 pt-2.5 sm:pt-0 sm:border-t-0 md:border-l md:border-[#1E2A5A]/80 md:pl-5 group cursor-default transition-all duration-300 hover:translate-x-1">
                                                <div className="text-[10px] font-bold uppercase tracking-wider text-[#8B9BFF] flex items-center gap-1.5 group-hover:text-white transition-colors">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-purple-400 shadow-[0_0_6px_#c084fc]" />
                                                    <span>Hotel Stay</span>
                                                </div>
                                                <div 
                                                    className="text-xs sm:text-sm font-bold text-white mt-1 truncate"
                                                    title={(() => {
                                                        if (mySpeaker.accommodationStatus === "Without Accommodation") return "Without Accommodation";
                                                        const rawRoom = mySpeaker.hotelRoom || mySpeaker.hotel_room;
                                                        const roomPart = rawRoom 
                                                            ? (rawRoom.toLowerCase().startsWith("room") ? rawRoom : `Room ${rawRoom}`)
                                                            : "Room Assigned at Check-in";
                                                        const stayPart = mySpeaker.nights ? `Stay: ${mySpeaker.nights} nights` : "Stay: Confirmed";
                                                        return `${roomPart} / ${stayPart}`;
                                                    })()}
                                                >
                                                    {(() => {
                                                        if (mySpeaker.accommodationStatus === "Without Accommodation") return "Without Accommodation";
                                                        const rawRoom = mySpeaker.hotelRoom || mySpeaker.hotel_room;
                                                        const roomPart = rawRoom 
                                                            ? (rawRoom.toLowerCase().startsWith("room") ? rawRoom : `Room ${rawRoom}`)
                                                            : "Room Assigned at Check-in";
                                                        const stayPart = mySpeaker.nights ? `Stay: ${mySpeaker.nights} nights` : "Stay: Confirmed";
                                                        return `${roomPart} / ${stayPart}`;
                                                    })()}
                                                </div>
                                            </div>

                                            <div className="min-w-0 border-t border-[#1E2A5A]/60 pt-2.5 sm:pt-0 sm:border-t-0 md:border-l md:border-[#1E2A5A]/80 md:pl-5 group cursor-default transition-all duration-300 hover:translate-x-1">
                                                <div className="text-[10px] font-bold uppercase tracking-wider text-[#8B9BFF] flex items-center gap-1.5 group-hover:text-white transition-colors">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_#34d399]" />
                                                    <span>Check-in / Check-out</span>
                                                </div>
                                                <div 
                                                    className="text-xs sm:text-sm font-bold text-white mt-1 truncate"
                                                    title={(() => {
                                                        if (mySpeaker.accommodationStatus === "Without Accommodation") return "Accommodation not included";
                                                        const inD = mySpeaker.checkinDate || mySpeaker.checkin_date;
                                                        const outD = mySpeaker.checkoutDate || mySpeaker.checkout_date;
                                                        if (inD || outD) {
                                                            return `Check-in: ${formatFullDate(inD) || "Nov 24, 2026"} · Check-out: ${formatFullDate(outD) || "Nov 27, 2026"}`;
                                                        }
                                                        return "Check-in: Nov 24, 2026 · Check-out: Nov 27, 2026";
                                                    })()}
                                                >
                                                    {formatStayDates(
                                                        mySpeaker.checkinDate || mySpeaker.checkin_date,
                                                        mySpeaker.checkoutDate || mySpeaker.checkout_date,
                                                        mySpeaker.accommodationStatus
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Multi-Slot Keynote Presentation Itinerary Grid */}
                                        {mySpeakerSessions.length > 0 && (
                                            <div className="py-3 border-b border-[#1E2A5A]/80">
                                                <div className="flex items-center justify-between mb-2.5">
                                                    <div className="flex items-center gap-2">
                                                        <span className="w-2 h-2 rounded-full bg-[#4457F5] animate-pulse" />
                                                        <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.14em] text-[#8B9BFF]">
                                                            {mySpeakerSessions.length > 1 
                                                                ? `CONFIRMED PRESENTATION SLOTS (${mySpeakerSessions.length} TOTAL)` 
                                                                : "CONFIRMED PRESENTATION SLOT"}
                                                        </span>
                                                    </div>
                                                    {mySpeakerSessions.length > 1 && (
                                                        <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#4457F5]/20 text-[#8B9BFF] border border-[#4457F5]/40 shadow-xs">
                                                            All {mySpeakerSessions.length} Keynote Sessions
                                                        </span>
                                                    )}
                                                </div>

                                                <div className={`grid gap-2.5 ${mySpeakerSessions.length > 1 ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4" : "grid-cols-1"}`}>
                                                    {mySpeakerSessions.map((sess, idx) => {
                                                        const sDay = sess.day || defaultEventDay;
                                                        const sTime = formatTimeAmPm(sess.timeSlot || sess.time_slot);
                                                        const sRoom = sess.conferenceRoom || sess.conference_room || sess.room || "Room 1";
                                                        const sTitle = sess.sessionTitle || sess.session_title || mySpeaker.sessionTitle;

                                                        return (
                                                            <div 
                                                                key={sess.id || idx}
                                                                className="p-3.5 rounded-2xl bg-[#050A1F]/90 border border-[#1E2A5A] hover:border-[#4457F5]/70 hover:bg-[#070e28] transition-all flex flex-col justify-between group shadow-sm"
                                                            >
                                                                <div>
                                                                    <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#1E2A5A]/70">
                                                                        <span className="text-[10px] font-black uppercase tracking-wider text-[#8B9BFF] flex items-center gap-1.5">
                                                                            <span className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-[#4457F5] to-purple-500" />
                                                                            Slot {idx + 1}
                                                                        </span>
                                                                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#0A1233] border border-[#1E2A5A] text-white font-mono shadow-xs">
                                                                            {sRoom}
                                                                        </span>
                                                                    </div>

                                                                    <div className="space-y-1">
                                                                        <div className="text-xs font-bold text-white flex items-center gap-1.5">
                                                                            <Calendar size={13} className="text-[#8B9BFF] shrink-0" />
                                                                            <span>{sDay}</span>
                                                                        </div>
                                                                        <div className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                                                                            <Clock size={13} className="shrink-0" />
                                                                            <span>{sTime}</span>
                                                                        </div>
                                                                    </div>
                                                                </div>

                                                                {sTitle && (
                                                                    <div className="mt-2.5 pt-2 border-t border-[#1E2A5A]/50 text-[11px] text-[#B4BEE6] line-clamp-1 group-hover:text-white transition-colors" title={sTitle}>
                                                                        {sTitle}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        )}

                                        {/* Pass Main Grid: Left Side: Actions & Notes, Right Side: QR Pass */}
                                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5 pt-3">
                                            {/* Left: Verification Status & Actions */}
                                            <div className="lg:col-span-2 space-y-4">
                                                {/* Self Check-in / Check-out Action Card */}
                                                <div>
                                                    {isMySpeakerCheckedOut ? (
                                                        <div className="p-4 sm:p-5 rounded-2xl bg-[#050A1F] border border-purple-500/30 shadow-lg space-y-3">
                                                            <div className="flex items-start gap-3">
                                                                <div className="w-10 h-10 rounded-xl bg-purple-600/30 border border-purple-500/40 text-purple-300 flex items-center justify-center shrink-0 shadow-sm">
                                                                    <CheckCircle2 size={22} />
                                                                </div>
                                                                <div className="min-w-0 flex-1">
                                                                    <div className="flex items-center gap-2">
                                                                        <span className="text-xs sm:text-sm font-bold text-white">
                                                                            You are officially checked out
                                                                        </span>
                                                                        <span className="text-[10px] font-bold uppercase tracking-wider text-purple-300 bg-purple-900/60 border border-purple-700/50 px-2 py-0.5 rounded-full">
                                                                            Departed
                                                                        </span>
                                                                    </div>
                                                                    <div className="text-[11px] sm:text-xs text-purple-300/80 mt-0.5 leading-relaxed">
                                                                        {mySpeakerCheckedOutAt 
                                                                            ? `Departure recorded on ${new Date(mySpeakerCheckedOutAt).toLocaleString()}`
                                                                            : "Departure recorded with conference operations."}
                                                                    </div>
                                                                    {mySpeaker?.checkoutNotes && (
                                                                        <div className="mt-2 text-xs bg-[#0A1233] p-3 rounded-xl border border-purple-500/30 text-white shadow-xs">
                                                                            <div className="flex items-center gap-1.5 font-semibold text-[10px] uppercase tracking-wider text-purple-300 mb-1">
                                                                                <Sparkles size={12} className="text-amber-400" />
                                                                                <span>Your Event Testimonial:</span>
                                                                            </div>
                                                                            <p className="italic text-[#B4BEE6] leading-relaxed">
                                                                                "{mySpeaker.checkoutNotes}"
                                                                            </p>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </div>

                                                            <p className="text-xs text-[#9AA5CC] leading-relaxed pt-1 border-t border-[#1E2A5A]">
                                                                Thank you for your valuable session and insights at {currentEvent?.fullName || "WL-WH Conference"}. We hope you had an extraordinary conference experience!
                                                            </p>

                                                            <div className="flex flex-wrap items-center gap-2.5 pt-1">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        if (onNavigateTab) onNavigateTab("checkout");
                                                                        else window.location.hash = "checkout";
                                                                    }}
                                                                    className="px-3.5 py-2 text-xs font-semibold text-purple-300 hover:bg-purple-900/40 rounded-xl border border-purple-500/40 transition-colors flex items-center gap-1.5 cursor-pointer"
                                                                >
                                                                    <LogOut size={13} />
                                                                    <span>View Departure Reflections</span>
                                                                </button>
                                                                {onNavigateTab && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => onNavigateTab("feedback")}
                                                                        className="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-bold rounded-xl shadow-md shadow-purple-600/30 transition-all flex items-center gap-1.5 touch-manipulation cursor-pointer btn-shimmer"
                                                                    >
                                                                        <MessageSquare size={14} />
                                                                        <span>Share Speaker Feedback</span>
                                                                    </button>
                                                                )}
                                                                {onUndoCheckout && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => onUndoCheckout(mySpeaker.id)}
                                                                        className="px-3.5 py-2 text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/10 rounded-xl border border-[#1E2A5A] transition-colors flex items-center gap-1 cursor-pointer"
                                                                        title="Re-open on-site check-in if you are still at the venue"
                                                                    >
                                                                        <RotateCcw size={13} />
                                                                        <span>Undo Check-Out</span>
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </div>
                                                    ) : isMySpeakerCheckedIn ? (
                                                        <div className="p-4 sm:p-5 rounded-2xl bg-[#050A1F] border border-emerald-500/30 shadow-lg space-y-3">
                                                            <div className="flex items-start gap-3">
                                                                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-[#9FE0B9] flex items-center justify-center shrink-0">
                                                                    <CheckCircle2 size={22} />
                                                                </div>
                                                                <div className="min-w-0 flex-1">
                                                                    <div className="text-xs sm:text-sm font-bold text-white">
                                                                        Welcome, you are checked in!
                                                                    </div>
                                                                    <div className="text-[11px] sm:text-xs text-[#9FE0B9] mt-0.5 leading-relaxed">
                                                                        {mySpeakerCheckedInAt
                                                                            ? `Arrival recorded on ${new Date(mySpeakerCheckedInAt).toLocaleString()} · Currently On-Site`
                                                                            : "Your presence has been confirmed on-site at the venue."}
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            {/* Check-Out trigger for the speaker */}
                                                            <div className="pt-3 border-t border-[#1E2A5A] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-[#0A1233] p-3.5 rounded-xl border border-[#1E2A5A]">
                                                                <div>
                                                                    <div className="text-xs font-bold text-white flex items-center gap-1.5">
                                                                        <LogOut size={14} className="text-purple-400" />
                                                                        <span>Departing the conference?</span>
                                                                    </div>
                                                                    <div className="text-[11px] text-[#9AA5CC] mt-0.5">
                                                                        Click here when concluding your session or leaving the venue to log your departure.
                                                                    </div>
                                                                </div>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
                                                                        if (document.documentElement) document.documentElement.scrollTop = 0;
                                                                        if (document.body) document.body.scrollTop = 0;
                                                                        if (onNavigateTab) {
                                                                            onNavigateTab("checkout");
                                                                        } else {
                                                                            window.location.hash = "checkout";
                                                                        }
                                                                    }}
                                                                    className="w-full sm:w-auto px-5 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 active:scale-[0.98] text-white text-xs sm:text-sm font-bold rounded-xl shadow-md shadow-purple-500/20 transition-all flex items-center justify-center gap-2 min-h-[42px] touch-manipulation shrink-0 cursor-pointer btn-shimmer"
                                                                >
                                                                    <LogOut size={16} />
                                                                    <span>Check Out of Event</span>
                                                                </button>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <div className="p-3 sm:p-4 rounded-2xl bg-[#050A1F] border border-amber-500/30 flex items-start sm:items-center gap-3 shadow-lg">
                                                            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 flex items-center justify-center shrink-0">
                                                                <Clock size={22} />
                                                            </div>
                                                            <div>
                                                                <div className="text-xs sm:text-sm font-bold text-white">
                                                                    Awaiting Arrival Check-In
                                                                </div>
                                                                <div className="text-[11px] sm:text-xs text-amber-300/80 mt-0.5 leading-relaxed">
                                                                    Please present your live QR pass below at the reception desk upon your arrival at {currentEvent?.venue || "the event venue"}.
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Speaker concerns / special requests note */}
                                                <div className="pt-2">
                                                    <label className="text-xs font-semibold text-[#8B9BFF] block mb-1.5">
                                                        Special On-Site Notes / AV Requests:
                                                    </label>
                                                    <div className="flex flex-col sm:flex-row gap-2">
                                                        <input
                                                            className="bg-[#050A1F] border border-[#1E2A5A] text-white rounded-xl px-4 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#4457F5] transition-all flex-1 min-h-[44px] placeholder-[#4E5877]"
                                                            placeholder="e.g., HDMI adapter needed, slide deck update..."
                                                            value={noteInput}
                                                            onChange={(e) => setNoteInput(e.target.value)}
                                                        />
                                                        <button
                                                            onClick={() => onSaveNotes(mySpeaker.id, noteInput)}
                                                            className="w-full sm:w-auto px-5 py-2.5 bg-[#4457F5] hover:bg-[#3B6CF6] active:scale-98 text-white text-xs sm:text-sm font-semibold rounded-xl shrink-0 transition-all flex items-center justify-center gap-1.5 min-h-[44px] touch-manipulation shadow-md shadow-blue-600/30 btn-shimmer"
                                                        >
                                                            <Send size={14} /> Save Note
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Digital QR Code Box */}
                                            <div className="flex flex-col items-center justify-center p-4 bg-[#050A1F] border border-[#1E2A5A] rounded-2xl text-center relative overflow-hidden group hover:border-[#4457F5]/70 transition-all duration-300 shadow-xl hover:shadow-[0_0_30px_rgba(68,87,245,0.25)]">
                                                <div className="bg-white p-3 rounded-xl shadow-xl border border-blue-500/30 mb-3 relative overflow-hidden group-hover:scale-105 transition-transform duration-300">
                                                    {qrDataUrl ? (
                                                        <img 
                                                            src={qrDataUrl} 
                                                            alt={`QR Badge for ${mySpeaker.name}`}
                                                            className="w-36 h-36 sm:w-44 sm:h-44 object-contain rounded-lg"
                                                        />
                                                    ) : (
                                                        <div className="w-36 h-36 sm:w-44 sm:h-44 flex items-center justify-center text-slate-400 bg-slate-100 rounded-lg text-xs font-mono">
                                                            Loading QR...
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="inline-flex items-center gap-1.5 text-xs font-black text-white uppercase tracking-widest">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-[#4457F5] animate-ping" />
                                                    <span>On-Site QR Pass</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* BACK FACE OF BADGE (STAGE & VIP ACCESS) */}
                                    <div className="card-face-back absolute inset-0 bg-[#0A1233] border border-[#1E2A5A] rounded-3xl p-6 sm:p-8 shadow-2xl text-white flex flex-col justify-between overflow-hidden">
                                        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-purple-500 via-[#4457F5] to-emerald-400 animate-gradient-shift" />

                                        <div>
                                            {/* Back Header & Flip Return button */}
                                            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#1E2A5A]">
                                                <div>
                                                    <div className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] text-[#8B9BFF]">
                                                        VIP BACKSTAGE ACCESS &amp; STAGE OPERATIONS
                                                    </div>
                                                    <div className="text-base sm:text-lg font-black text-white mt-0.5">
                                                        Stage 1 · Speaker Green Room Pass
                                                    </div>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => setIsBadgeFlipped(false)}
                                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#4457F5] hover:bg-[#3B6CF6] text-white text-xs font-bold transition-all shadow-md shadow-blue-600/30 cursor-pointer active:scale-95 btn-shimmer"
                                                >
                                                    <RotateCcw size={13} />
                                                    <span>Flip Back to Front Pass ↻</span>
                                                </button>
                                            </div>

                                            {/* Technical AV & Hospitality Specs Grid */}
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5">
                                                <div className="p-4 rounded-2xl bg-[#050A1F] border border-[#1E2A5A]">
                                                    <div className="flex items-center gap-2 text-xs font-bold text-[#8B9BFF] uppercase tracking-wider mb-1.5">
                                                        <Wifi size={15} className="text-emerald-400" />
                                                        <span>Backstage Dedicated Wi-Fi</span>
                                                    </div>
                                                    <div className="text-xs text-[#B4BEE6] space-y-1">
                                                        <div><strong className="text-white">Network:</strong> {eventWifiName}</div>
                                                        <div><strong className="text-white">Passkey:</strong> Keynote{eventYear}</div>
                                                        <div className="text-[11px] text-emerald-400 font-mono">1 Gbps Symmetric Fibre</div>
                                                    </div>
                                                </div>

                                                <div className="p-4 rounded-2xl bg-[#050A1F] border border-[#1E2A5A]">
                                                    <div className="flex items-center gap-2 text-xs font-bold text-[#8B9BFF] uppercase tracking-wider mb-1.5">
                                                        <Mic size={15} className="text-[#8B9BFF]" />
                                                        <span>Audio &amp; Mic Allocation</span>
                                                    </div>
                                                    <div className="text-xs text-[#B4BEE6] space-y-1">
                                                        <div><strong className="text-white">Primary:</strong> Wireless Shure Clip Lavalier #4</div>
                                                        <div><strong className="text-white">Backup:</strong> Podium Gooseneck Mic</div>
                                                        <div className="text-[11px] text-[#8B9BFF]">Pre-tested &amp; Sanitized</div>
                                                    </div>
                                                </div>

                                                <div className="p-4 rounded-2xl bg-[#050A1F] border border-[#1E2A5A]">
                                                    <div className="flex items-center gap-2 text-xs font-bold text-[#8B9BFF] uppercase tracking-wider mb-1.5">
                                                        <Monitor size={15} className="text-blue-400" />
                                                        <span>Stage AV &amp; Presentation Feed</span>
                                                    </div>
                                                    <div className="text-xs text-[#B4BEE6] space-y-1">
                                                        <div><strong className="text-white">Format:</strong> 16:9 4K UHD (60Hz)</div>
                                                        <div><strong className="text-white">Connectivity:</strong> Direct HDMI &amp; USB-C at Podium</div>
                                                        <div className="text-[11px] text-blue-300">Confidence monitor + countdown clock on stage</div>
                                                    </div>
                                                </div>

                                                <div className="p-4 rounded-2xl bg-[#050A1F] border border-[#1E2A5A]">
                                                    <div className="flex items-center gap-2 text-xs font-bold text-[#8B9BFF] uppercase tracking-wider mb-1.5">
                                                        <ShieldCheck size={15} className="text-purple-400" />
                                                        <span>Speaker Lounge &amp; Concierge</span>
                                                    </div>
                                                    <div className="text-xs text-[#B4BEE6] space-y-1">
                                                        <div><strong className="text-white">Location:</strong> Green Room Suite 104 (Level 1)</div>
                                                        <div><strong className="text-white">AV Hotline:</strong> +971 4 216 0000</div>
                                                        <div className="text-[11px] text-purple-300">Complimentary refreshments &amp; quiet workspace</div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="pt-4 border-t border-[#1E2A5A] flex flex-wrap items-center justify-between gap-3 text-xs text-[#9AA5CC]">
                                            <span>{currentEvent?.fullName || "WL-WH Conference"} · Official Operations Center</span>
                                            <button
                                                type="button"
                                                onClick={() => setIsBadgeFlipped(false)}
                                                className="text-[#8B9BFF] hover:text-white font-bold transition-colors cursor-pointer"
                                            >
                                                Return to Badge Front →
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Staff mode Home overview (when not logged in as individual speaker) */}
                    {!isSpeaker && (
                        <div className="space-y-4 sm:space-y-5">
                            {/* Summary metrics header */}
                            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                                <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
                                    <div className="flex items-center justify-between text-slate-500 mb-1.5">
                                        <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider">Total Speakers</span>
                                        <Users size={18} className="text-slate-400" />
                                    </div>
                                    <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-slate-100">{(speakers || []).length}</div>
                                    <div className="text-[11px] text-slate-500 mt-1">Indexed for conference entry</div>
                                </div>

                                <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 shadow-xs">
                                    <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-500 mb-1.5">
                                        <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider">On-Site Now</span>
                                        <CheckCircle2 size={18} className="text-emerald-600" />
                                    </div>
                                    <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-slate-100">{checkedInCount}</div>
                                    <div className="text-[11px] text-emerald-700 mt-1">Currently at venue</div>
                                </div>

                                <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 shadow-xs">
                                    <div className="flex items-center justify-between text-purple-600 dark:text-purple-500 mb-1.5">
                                        <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider">Checked Out</span>
                                        <LogOut size={18} className="text-purple-600" />
                                    </div>
                                    <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-slate-100">{checkedOutCount}</div>
                                    <div className="text-[11px] text-purple-700 mt-1">Departed conference</div>
                                </div>

                                <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 shadow-xs">
                                    <div className="flex items-center justify-between text-amber-600 dark:text-amber-500 mb-1.5">
                                        <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider">Pending Arrival</span>
                                        <Clock size={18} className="text-amber-600" />
                                    </div>
                                    <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-slate-100">{pendingCount}</div>
                                    <div className="text-[11px] text-amber-700 mt-1">Awaiting arrival check-in</div>
                                </div>
                            </div>

                            {/* Quick banner to switch to QR Scan */}
                            <div className="bg-gradient-to-r from-slate-900 to-slate-950 text-white rounded-2xl p-4 sm:p-6 border border-slate-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div>
                                    <div className="flex items-center gap-2 mb-1 text-amber-400 text-xs font-bold uppercase tracking-wider">
                                        <Sparkles size={14} />
                                        <span>Live Check-In Tools</span>
                                    </div>
                                    <h3 className="text-base sm:text-xl font-bold text-white">Need to scan badges or look up attendees?</h3>
                                    <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
                                        Switch to the <strong>QR Scan</strong> tab to start the live optical camera scanner or lookup badges.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => handleSubTabChange("qr")}
                                    className="px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-98 text-slate-950 font-bold text-xs sm:text-sm shrink-0 flex items-center justify-center gap-2 transition-all shadow-md shadow-amber-500/20 min-h-[46px] touch-manipulation"
                                >
                                    <QrIcon size={16} />
                                    <span>Open QR Scanner</span>
                                    <ArrowRight size={15} />
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* TAB 2: QR SCAN VIEW (Moved Reception Scanner & Directory with Rich Responsive UI) */}
            {activeSubTab === "qr" && (
                <div className="animate-in fade-in duration-200 space-y-4 sm:space-y-6">
                    {/* Header Hero Station */}
                    <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-amber-950 text-white rounded-2xl p-4 sm:p-6 border border-slate-800 shadow-md relative overflow-hidden">
                        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <span className={`w-2 h-2 rounded-full shrink-0 ${scanning ? "bg-emerald-400 animate-ping" : "bg-amber-400"}`} />
                                    <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-amber-400">
                                        Reception Lookup & Scanner
                                    </span>
                                </div>
                                <h2 className="text-lg sm:text-2xl font-black text-white tracking-tight">
                                    {isSpeaker ? "Speaker Badge Scanner & Directory" : "Reception Lookup & Live Scanner"}
                                </h2>
                                <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mt-0.5 leading-relaxed">
                                    Scan speaker physical badge QR codes with your device camera or search the verified conference directory by name or badge ID.
                                </p>
                            </div>

                            {/* Active scanner status badge */}
                            <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
                                <div className="px-3 py-1.5 rounded-xl bg-white/10 backdrop-blur-md border border-white/15 text-xs font-semibold text-slate-200 flex items-center gap-2">
                                    <span className={`w-2 h-2 rounded-full shrink-0 ${scanning ? "bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.9)]" : "bg-amber-400"}`} />
                                    <span>{scanning ? "Camera Scanning..." : "Scanner Ready"}</span>
                                </div>
                            </div>
                        </div>
                        <div className="absolute right-0 top-0 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4 pointer-events-none" />
                    </div>

                    {/* Mobile Station Toggle (< md screen widths like phones) */}
                    <div className="md:hidden flex items-center p-1 bg-slate-200/80 rounded-xl border border-slate-300/80 shadow-xs">
                        <button
                            type="button"
                            onClick={() => setQrMobileView("camera")}
                            className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-bold transition-all min-h-[42px] touch-manipulation ${
                                qrMobileView === "camera"
                                    ? "bg-slate-900 text-white shadow-xs"
                                    : "text-slate-600 hover:text-slate-900 dark:text-slate-100"
                            }`}
                        >
                            <Camera size={15} />
                            <span>Camera Scanner</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setQrMobileView("directory")}
                            className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-bold transition-all min-h-[42px] touch-manipulation ${
                                qrMobileView === "directory"
                                    ? "bg-slate-900 text-white shadow-xs"
                                    : "text-slate-600 hover:text-slate-900 dark:text-slate-100"
                            }`}
                        >
                            <Search size={15} />
                            <span>Directory Lookup</span>
                        </button>
                    </div>

                    {/* Dual-Station Responsive Layout:
                        - On Phone (< md): Active view is shown based on qrMobileView toggle.
                        - On Tablet (md: 768px-1024px): 2 columns side-by-side!
                        - On Desktop (lg: 1024px+): 5-col Scanner vs 7-col Directory!
                    */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4 sm:gap-6">
                        {/* Station 1: Live Camera QR Scanner */}
                        <div className={`md:col-span-1 lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col justify-between lg:self-start lg:sticky lg:top-24 ${
                            qrMobileView === "camera" ? "block" : "hidden md:flex"
                        }`}>
                            <div>
                                <div className="flex items-center justify-between pb-3 mb-3.5 border-b border-slate-100">
                                    <div className="flex items-center gap-2.5">
                                        <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-700 flex items-center justify-center font-bold shrink-0">
                                            <Camera size={17} />
                                        </div>
                                        <div>
                                            <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100">Live Camera Scanner</div>
                                            <div className="text-[11px] text-slate-500">Optical badge QR code detection</div>
                                        </div>
                                    </div>
                                    {scanning && (
                                        <button
                                            type="button"
                                            onClick={toggleCamera}
                                            className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors touch-manipulation min-h-[36px]"
                                            title="Switch camera"
                                        >
                                            <SwitchCamera size={14} />
                                            <span>Flip</span>
                                        </button>
                                    )}
                                </div>

                                {/* High-tech interactive viewfinder container */}
                                <div className="relative rounded-xl overflow-hidden bg-slate-950 border border-slate-800 aspect-[4/3] max-h-[260px] sm:max-h-[300px] flex flex-col items-center justify-center shadow-inner">
                                    <video
                                        ref={videoRef}
                                        playsInline
                                        webkit-playsinline="true"
                                        autoPlay
                                        muted
                                        className={`w-full h-full object-cover ${scanning ? "block" : "hidden"}`}
                                    />
                                    <canvas ref={canvasRef} className="hidden" />

                                    {scanning ? (
                                        <>
                                            {/* Reticle brackets & scanning laser */}
                                            <div className="absolute inset-4 sm:inset-6 border-2 border-dashed border-amber-400/80 rounded-xl pointer-events-none flex items-center justify-center">
                                                <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-amber-400 to-transparent shadow-[0_0_12px_rgba(251,191,36,0.9)] animate-pulse" />
                                            </div>
                                            <div className="absolute bottom-2.5 left-0 right-0 text-center">
                                                <span className="bg-black/85 backdrop-blur-sm text-amber-300 text-[11px] font-medium px-3 py-1 rounded-full border border-amber-500/40">
                                                    Point camera at speaker badge QR
                                                </span>
                                            </div>
                                        </>
                                    ) : (
                                        <div className="p-4 text-center flex flex-col items-center justify-center">
                                            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mb-2.5 shadow-inner">
                                                <QrIcon size={24} />
                                            </div>
                                            <div className="text-xs sm:text-sm font-bold text-white mb-1">Camera Scanner Idle</div>
                                            <p className="text-[11px] text-slate-400 max-w-[210px] leading-relaxed">
                                                {isSpeaker 
                                                    ? "Scan any speaker's badge QR to view their session details and conference schedule." 
                                                    : "Point camera at badge pass for instant on-site arrival check-in."}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Camera Action Control Button (Comfortable touch target) */}
                            <div className="mt-4">
                                {!scanning ? (
                                    <button
                                        type="button"
                                        onClick={() => startScan(facingMode)}
                                        className="w-full min-h-[48px] py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 active:scale-[0.98] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md shadow-slate-900/15 transition-all touch-manipulation"
                                    >
                                        <Camera size={16} />
                                        <span>Scan QR with camera</span>
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={stopScan}
                                        className="w-full min-h-[48px] py-3 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 active:scale-[0.98] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md shadow-rose-600/15 transition-all touch-manipulation"
                                    >
                                        <CameraOff size={16} />
                                        <span>Stop camera</span>
                                    </button>
                                )}
                                <div className="text-[10px] text-slate-400 text-center mt-2">
                                    Works with printed attendee badges and mobile device screens
                                </div>
                            </div>

                            {/* Camera-scanned badge result (shown immediately under camera viewfinder) */}
                            {selected && selectedSource === "camera" && (
                                <div className="mt-4 p-3.5 sm:p-4 rounded-2xl border-2 border-emerald-400/80 bg-emerald-50/60 shadow-sm animate-in fade-in slide-in-from-top-1 duration-200">
                                    <div className="flex items-center justify-between pb-2.5 border-b border-emerald-200/80 mb-2.5 min-w-0">
                                        <div className="flex items-center gap-2 min-w-0 flex-1">
                                            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0"></span>
                                            <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100 truncate">
                                                Camera Scanned Badge
                                            </span>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => { setSelected(null); setSelectedSource(null); }}
                                            className="shrink-0 text-xs font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-100 bg-white hover:bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200 shadow-2xs flex items-center gap-1 transition-colors"
                                        >
                                            <X size={13} />
                                            <span>Dismiss</span>
                                        </button>
                                    </div>
                                    <ProfileCard 
                                        speaker={current} 
                                        onConfirm={onConfirm} 
                                        onCheckout={onCheckout}
                                        onUndoCheckout={onUndoCheckout}
                                        onSaveNotes={onSaveNotes} 
                                        isSpeaker={isSpeaker} 
                                        currentSpeaker={currentSpeaker} 
                                    />
                                </div>
                            )}
                        </div>

                        {/* Station 2: Directory Lookup & Search */}
                        <div className={`md:col-span-1 lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col ${
                            qrMobileView === "directory" ? "block" : "hidden md:flex"
                        }`}>
                            <div className="flex items-center justify-between pb-3 mb-3.5 border-b border-slate-100">
                                <div className="flex items-center gap-2.5">
                                    <div className="w-8 h-8 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-700 flex items-center justify-center font-bold shrink-0">
                                        <Search size={17} />
                                    </div>
                                    <div>
                                        <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100">Directory & Badge ID Lookup</div>
                                        <div className="text-[11px] text-slate-500">{(speakers || []).length} registered speakers indexed</div>
                                    </div>
                                </div>
                            </div>

                            {/* Search input field (prevents mobile zoom with text-base sm:text-sm) */}
                            <div className="relative mb-3">
                                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                                <input
                                    className={`${inputCls} !pl-10 !pr-20 mb-0 !bg-white shadow-xs rounded-xl focus:!ring-amber-500 text-base sm:text-sm`}
                                    placeholder="Search by name, session title, room, or short ID..."
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                    onKeyDown={handleKeyDown}
                                />
                                <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
                                    {query && (
                                        <button
                                            type="button"
                                            onClick={() => { setQuery(""); setMatches([]); }}
                                            className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors min-h-[32px] min-w-[32px] flex items-center justify-center touch-manipulation"
                                            title="Clear search"
                                        >
                                            <X size={14} />
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        onClick={handleSearchSubmit}
                                        className="px-3.5 py-2 text-xs font-bold bg-slate-900 hover:bg-slate-800 active:scale-98 text-white rounded-lg transition-colors min-h-[36px] touch-manipulation"
                                    >
                                        Find
                                    </button>
                                </div>
                            </div>

                            {/* Quick Filter chips (Horizontally scrollable on mobile) */}
                            <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 mb-3 scrollbar-none touch-pan-x" style={{ scrollbarWidth: "none" }}>
                                <span className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider mr-1 shrink-0">Filter:</span>
                                <button
                                    type="button"
                                    onClick={() => setFilterStatus("all")}
                                    className={`text-xs px-2.5 py-1.5 rounded-lg font-medium transition-all shrink-0 whitespace-nowrap min-h-[32px] touch-manipulation ${
                                        filterStatus === "all" 
                                            ? "bg-slate-900 text-white font-semibold shadow-xs" 
                                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                    }`}
                                >
                                    All ({(speakers || []).length})
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setFilterStatus("onsite")}
                                    className={`text-xs px-2.5 py-1.5 rounded-lg font-medium transition-all shrink-0 whitespace-nowrap min-h-[32px] touch-manipulation ${
                                        filterStatus === "onsite" || filterStatus === "checkedin"
                                            ? "bg-emerald-100 text-emerald-600 dark:text-emerald-500 font-semibold shadow-xs" 
                                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                    }`}
                                >
                                    On-Site ({checkedInCount})
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setFilterStatus("checkedout")}
                                    className={`text-xs px-2.5 py-1.5 rounded-lg font-medium transition-all shrink-0 whitespace-nowrap min-h-[32px] touch-manipulation ${
                                        filterStatus === "checkedout" 
                                            ? "bg-purple-100 text-purple-600 dark:text-purple-500 font-semibold shadow-xs" 
                                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                    }`}
                                >
                                    Checked Out ({checkedOutCount})
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setFilterStatus("pending")}
                                    className={`text-xs px-2.5 py-1.5 rounded-lg font-medium transition-all shrink-0 whitespace-nowrap min-h-[32px] touch-manipulation ${
                                        filterStatus === "pending" 
                                            ? "bg-amber-100 text-amber-600 dark:text-amber-500 font-semibold shadow-xs" 
                                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                    }`}
                                >
                                    Pending ({pendingCount})
                                </button>
                                {registeredCountries.length > 0 && (
                                    <div className="relative shrink-0 ml-auto">
                                        <select
                                            value={countryFilter}
                                            onChange={(e) => setCountryFilter(e.target.value)}
                                            className="text-xs py-1.5 pl-2.5 pr-6 rounded-lg font-semibold border border-slate-200 bg-white text-slate-700 hover:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-500 shadow-xs cursor-pointer min-h-[32px]"
                                            title="Filter directory by country"
                                        >
                                            <option value="all">All Countries ({speakers.length})</option>
                                            {registeredCountries.map(c => (
                                                <option key={c.name} value={c.name}>{c.name} ({c.count})</option>
                                            ))}
                                        </select>
                                    </div>
                                )}
                            </div>

                            {/* Multiple Search Matches Prompt if user searched by keyword */}
                            {matches.length > 0 && (
                                <div className="mb-3 p-3 bg-amber-50/80 border border-amber-200 rounded-xl">
                                    <div className="text-xs font-semibold text-amber-900 mb-2">
                                        Multiple speakers match your query — tap to select:
                                    </div>
                                    <div className="flex flex-wrap gap-1.5">
                                        {matches.map((m) => (
                                            <button
                                                key={m.id}
                                                type="button"
                                                onClick={() => {
                                                    setSelected(m);
                                                    setMatches([]);
                                                }}
                                                className="border border-amber-300 bg-white hover:bg-amber-100 text-slate-800 text-xs font-semibold px-2.5 py-1.5 rounded-lg shadow-xs transition-colors min-h-[36px] touch-manipulation"
                                            >
                                                {m.name} ({m.id})
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Speaker Directory Roster with Inline Expandable Dropdown Details */}
                            <div className="flex-1 space-y-2 rounded-xl border border-slate-100 p-1.5 bg-slate-50/50">
                                {filteredSpeakers.length === 0 ? (
                                    <div className="py-10 text-center text-slate-400 text-xs font-medium">
                                        No speakers match your filter criteria.
                                    </div>
                                ) : (
                                    filteredSpeakers.map((s) => {
                                        const isChecked = Boolean(s.checkedIn || s.checked_in);
                                        const isSelected = selected && selected.id === s.id;
                                        return (
                                            <div
                                                key={s.id}
                                                className={`rounded-xl transition-all border overflow-hidden ${
                                                    isSelected
                                                        ? "bg-amber-50/90 border-amber-400/90 shadow-sm ring-1 ring-amber-300/60"
                                                        : "bg-white hover:bg-slate-50 border-slate-200/80"
                                                }`}
                                            >
                                                {/* Clickable Header Row - Tap anywhere to toggle dropdown */}
                                                <div
                                                    onClick={() => {
                                                        if (isSelected) {
                                                            setSelected(null);
                                                            setSelectedSource(null);
                                                        } else {
                                                            setSelected(s);
                                                            setSelectedSource("directory");
                                                            toast(`Selected: ${s.name}`);
                                                        }
                                                    }}
                                                    className="p-2.5 sm:p-3 cursor-pointer flex items-center justify-between gap-2 touch-manipulation active:scale-[0.99]"
                                                >
                                                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                                        <SpeakerAvatar src={s.photoUrl || s.photo_url} size={36} className="shrink-0" />
                                                        <div className="min-w-0 flex-1">
                                                            <div className="flex items-center gap-1.5">
                                                                <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                                                                    {s.name || "Speaker"}
                                                                </span>
                                                                <span className="hidden sm:inline-block text-[10px] font-mono text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded shrink-0">
                                                                    {s.id}
                                                                </span>
                                                            </div>
                                                            <div className="flex items-center gap-1.5 mt-0.5 min-w-0">
                                                                <span className={`inline-flex items-center gap-1 text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 rounded-full shrink-0 ${
                                                                    Boolean(s.checkedOut || s.checked_out)
                                                                        ? "bg-purple-50 text-purple-700 border border-purple-200"
                                                                        : isChecked 
                                                                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200" 
                                                                        : "bg-amber-50 text-amber-700 border border-amber-200"
                                                                }`}>
                                                                    <span className={`w-1.5 h-1.5 rounded-full ${
                                                                        Boolean(s.checkedOut || s.checked_out)
                                                                            ? "bg-purple-500"
                                                                            : isChecked 
                                                                            ? "bg-emerald-500" 
                                                                            : "bg-amber-500"
                                                                    }`} />
                                                                    {Boolean(s.checkedOut || s.checked_out) ? "Checked Out" : isChecked ? "On-Site" : "Pending"}
                                                                </span>
                                                                <span className="text-[11px] text-slate-500 truncate">
                                                                    {s.sessionTitle || s.session_title || (s.room ? `Room ${s.room}` : "")}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center gap-1.5 shrink-0">
                                                        {Boolean(s.checkedOut || s.checked_out) && onUndoCheckout && (
                                                            <button
                                                                type="button"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    onUndoCheckout(s.id);
                                                                }}
                                                                className="text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-600 dark:text-purple-500 border border-purple-200/90 transition-all min-h-[32px] flex items-center gap-1 touch-manipulation cursor-pointer active:scale-95"
                                                                title="Revert check-out and restore speaker to On-Site"
                                                            >
                                                                <RotateCcw size={12} />
                                                                <span className="hidden sm:inline">Undo Check-Out</span>
                                                                <span className="sm:hidden">Undo</span>
                                                            </button>
                                                        )}
                                                        <button
                                                            type="button"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                if (isSelected) {
                                                                    setSelected(null);
                                                                    setSelectedSource(null);
                                                                } else {
                                                                    setSelected(s);
                                                                    setSelectedSource("directory");
                                                                    toast(`Selected: ${s.name}`);
                                                                }
                                                            }}
                                                            className={`shrink-0 text-xs font-semibold px-2.5 py-1.5 rounded-lg transition-all min-h-[32px] flex items-center gap-1 touch-manipulation ${
                                                                isSelected 
                                                                    ? "bg-amber-500 text-white font-bold shadow-xs" 
                                                                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                                                            }`}
                                                        >
                                                            <span>{isSelected ? "Close" : "Details"}</span>
                                                            {isSelected ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                                                        </button>
                                                    </div>
                                                </div>

                                                {/* Inline Dropdown Drawer: Expands right below this speaker in place */}
                                                {isSelected && (
                                                    <div className="border-t border-amber-200/80 p-3 sm:p-4 bg-white/95 animate-in slide-in-from-top-1 duration-200">
                                                        <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-2 min-w-0">
                                                            <div className="flex items-center gap-1.5 min-w-0 flex-1">
                                                                <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse shrink-0"></span>
                                                                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700 truncate">
                                                                    Details · <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 lowercase sm:uppercase">{s.id}</span>
                                                                </span>
                                                            </div>
                                                            <button
                                                                type="button"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    setSelected(null);
                                                                    setSelectedSource(null);
                                                                }}
                                                                className="shrink-0 text-[11px] font-semibold text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 px-2 py-0.5 rounded-md flex items-center gap-1 transition-colors"
                                                            >
                                                                <X size={12} />
                                                                <span>Close</span>
                                                            </button>
                                                        </div>

                                                        <ProfileCard 
                                                            speaker={s} 
                                                            onConfirm={onConfirm} 
                                                            onCheckout={onCheckout}
                                                            onUndoCheckout={onUndoCheckout}
                                                            onSaveNotes={onSaveNotes}
                                                            isSpeaker={isSpeaker}
                                                            currentSpeaker={currentSpeaker}
                                                        />

                                                        {/* Easy Bottom Collapse Button: One-tap dismiss without scrolling back to top */}
                                                        <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-center">
                                                            <button
                                                                type="button"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    setSelected(null);
                                                                    setSelectedSource(null);
                                                                }}
                                                                className="w-full py-2 px-4 rounded-xl bg-slate-100/90 hover:bg-amber-100/80 active:bg-amber-200/80 text-slate-600 hover:text-amber-900 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors border border-slate-200 hover:border-amber-300 touch-manipulation min-h-[38px]"
                                                            >
                                                                <ChevronUp size={14} className="text-slate-500" />
                                                                <span>Collapse Details</span>
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}
