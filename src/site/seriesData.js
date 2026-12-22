// ─────────────────────────────────────────────────────────────
// Speaker Chapters — public site content.
// Edit this file to change event details, series, partners, etc.
// ─────────────────────────────────────────────────────────────

export const BRAND = {
    name: "Speaker Chapters",
    domain: "speakerchapters.com",
    tagline: "Every voice writes a new chapter.",
    email: "hello@speakerchapters.com",
    logo: "/Speaker%20Chapters%20Global%20Series%20Logo%20(2).png",
};

// Series shown in the header dropdown + home page.
// status: "live" → has a full page; "soon" → shows a "coming soon" page.
export const SERIES = [
    {
        slug: "dubai-series",
        city: "Dubai",
        country: "United Arab Emirates",
        flag: "🇦🇪",
        status: "live",
        badgeLabel: "Live",
        dates: "November 25 – 26, 2026",
        cover: "/images/site/dubai_burj_al_arab.jpg",
        accent: "#C8A24A",
    },
    {
        slug: "paris-series",
        city: "Paris",
        country: "France",
        flag: "🇫🇷",
        status: "upcoming",
        badgeLabel: "March 2027",
        dates: "March 8 – 12, 2027",
        cover: "/images/site/paris_series_cover.jpg",
        accent: "#5B7CFA",
    },
    {
        slug: "newyork-series",
        city: "New York",
        country: "USA",
        flag: "🇺🇸",
        status: "upcoming",
        badgeLabel: "March 2027",
        dates: "March 8 – 9, 2027",
        cover: "/images/site/newyork_series_cover.jpg",
        accent: "#0EA5E9",
    },
    {
        slug: "miami-series",
        city: "Miami",
        country: "Florida, USA",
        flag: "🇺🇸",
        status: "upcoming",
        badgeLabel: "Sept 2027",
        dates: "September 8 – 10, 2027",
        cover: "/images/site/miami_series_cover.jpg",
        accent: "#06B6D4",
    },
    {
        slug: "canada-series",
        city: "Toronto",
        country: "Canada",
        flag: "🇨🇦",
        status: "upcoming",
        badgeLabel: "2027",
        dates: "2027",
        cover: "/images/site/canada_series_cover.jpg",
        accent: "#E5484D",
    },
    {
        slug: "japan-series",
        city: "Tokyo",
        country: "Japan",
        flag: "🇯🇵",
        status: "upcoming",
        badgeLabel: "2027",
        dates: "2027",
        cover: "/images/site/japan_hero_fuji_tokyo.jpg",
        accent: "#E11D48",
    },
    {
        slug: "london-series",
        city: "London",
        country: "United Kingdom",
        flag: "🇬🇧",
        status: "soon",
        dates: "Autumn 2027",
        cover: "/images/site/london_series_cover.jpg",
        accent: "#7C66DC",
    },
    {
        slug: "singapore-series",
        city: "Singapore",
        country: "Singapore",
        flag: "🇸🇬",
        status: "soon",
        dates: "Winter 2027",
        cover: "/images/site/singapore_series_cover.jpg",
        accent: "#12A594",
    },
];

export const getSeries = (slug) => SERIES.find((s) => s.slug === slug);

// Supporting partners (logos live in /public/COMPANY_LOGOS where available).
export const PARTNERS = [
    { name: "IDIAS Global Conferences", short: "IDIAS", logo: "/COMPANY_LOGOS/IDIAS.jpg", url: "https://www.idias.org" },
    { name: "WYN Conferences", short: "WYN", logo: "/COMPANY_LOGOS/WYN.jpg", url: "https://www.wynconferences.com" },
    { name: "ICON Global Conferences", short: "ICON", logo: "/COMPANY_LOGOS/ICON.jpg", url: "#" },
    { name: "ProSummits", short: "PROSUMMITS", logo: "/COMPANY_LOGOS/PROSUMMITS.jpg", url: "https://prosummits.org" },
    { name: "PeerCite Publishers", short: "PEERCITE", logo: null, url: "#" },
    { name: "WYNX Talks", short: "WYNX", logo: null, url: "https://wynxtalks.com" },
    { name: "NEXT Premier League Conferences", short: "NEXT", logo: null, url: "https://www.nextconferences.org" },
    { name: "VOICE Talks", short: "VOICE", logo: null, url: "https://www.voicetalks.org" },
];

// ─── Dubai Series details ────────────────────────────────────
export const DUBAI_EVENT = {
    title: "Speaker Chapters · Dubai Series",
    headline: "Where global voices meet the city of the future.",
    dates: "November 25 – 26, 2026",
    venue: "Holiday Inn Express Dubai Airport by IHG",
    venueAddress: "Opposite Terminal 3, Dubai International Airport, Dubai, UAE",
    mapsUrl: "https://www.google.com/maps/dir/Dubai+International+Airport/Holiday+Inn+Express+Dubai+Airport+by+IHG",
    about: [
        "The Dubai Series is a two-day international speaker summit bringing together researchers, industry leaders and changemakers from across the globe.",
        "Across keynote sessions, panel discussions and networking lounges, each speaker shares a chapter of their journey — ideas, research and stories that shape the future of their field.",
    ],
    stats: [
        { value: 2, suffix: "", label: "Days of sessions" },
        { value: 100, suffix: "+", label: "Global speakers" },
        { value: 25, suffix: "+", label: "Countries" },
        { value: 8, suffix: "", label: "Partner networks" },
    ],
    onsiteContact: {
        role: "On-Site & Photography Contact (DOP)",
        title: "Official Event Photographer & On-Site Coordinator",
        phone: "+33 7 54 44 54 18",
        tel: "tel:+33754445418",
        whatsapp: "https://wa.me/33754445418",
        note: "Official event DOP covering keynote stages, speaker portraits & on-site assistance during the Dubai Series."
    },
    provided: [
        { icon: "Hotel", title: "Hotel Accommodation", text: "Comfortable stay at the official venue hotel for confirmed speakers." },
        { icon: "Utensils", title: "Meals & Refreshments", text: "Breakfast, lunch, coffee breaks and refreshments throughout both days." },
        { icon: "Plane", title: "Airport Assistance", text: "Venue is right opposite DXB Terminal 3 — minutes from arrival." },
        { icon: "Award", title: "Certificate & Award", text: "Verifiable digital certificate of participation for every speaker." },
        { icon: "BadgeCheck", title: "Speaker Kit & ID Badge", text: "Personalised speaker badge, welcome kit and event materials." },
        { 
            icon: "Camera", 
            title: "Photo & Media Coverage", 
            text: "Professional photography & stage coverage by our official DOP.",
            phone: "+33 7 54 44 54 18",
            phoneLabel: "On-Site & Photography Contact (DOP)"
        },
        { icon: "Users", title: "Networking Sessions", text: "Curated networking with speakers and delegates from 25+ countries." },
        { icon: "Compass", title: "Dubai City Tour", text: "Optional guided tour to experience the best of Dubai." },
    ],
    hotel: {
        name: "Holiday Inn Express Dubai Airport by IHG",
        stars: 3,
        image: "/images/site/hotel_room_stay.jpg",
        highlights: [
            "Directly opposite DXB Terminal 3",
            "Conference halls inside the same hotel",
            "Complimentary breakfast for speakers",
            "Free Wi-Fi & 24-hour front desk",
        ],
    },
    gallery: [
        { src: "/dubai_bg.jpg", title: "Downtown & Burj Khalifa" },
        { src: "/images/site/dubai_burj_al_arab.jpg", title: "Burj Al Arab" },
        { src: "/images/site/dubai_museum_future.jpg", title: "Museum of the Future" },
        { src: "/images/site/dubai_marina_night.jpg", title: "Dubai Marina" },
        { src: "/images/site/dubai_desert_safari.jpg", title: "Desert Safari" },
        { src: "/images/site/dubai_creek_abra.jpg", title: "Dubai Creek & Al Fahidi" },
    ],
};

// ─── Paris Series details ────────────────────────────────────
export const PARIS_EVENT = {
    title: "Speaker Chapters · Paris Series",
    headline: "Where European heritage meets global leadership & healthcare innovation.",
    dates: "March 8 – 12, 2027",
    venue: "ibis Paris 17 Clichy-Batignolles",
    venueAddress: "10 Rue Bernard Buffet, 75017 Paris, France",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=ibis+Paris+17+Clichy-Batignolles,+10+Rue+Bernard+Buffet,+75017+Paris,+France",
    about: [
        "The Paris Series (March 8 – 12, 2027) is an upcoming European summit convening clinicians, researchers, hospital executives, policy makers, and emerging healthcare innovators in the City of Light.",
        "Across five transformative days of keynote addresses, interactive debate sessions, executive roundtables, and Seine River networking, speakers explore the forefront of medicine, clinical leadership, artificial intelligence in patient care, and international health policy.",
    ],
    stats: [
        { value: 5, suffix: "", label: "Days of Summits" },
        { value: 120, suffix: "+", label: "Global Keynote Speakers" },
        { value: 35, suffix: "+", label: "Countries Represented" },
        { value: 8, suffix: "", label: "Premier Partner Networks" },
    ],
    tracks: [
        {
            id: "ai",
            title: "Artificial Intelligence in Clinical Diagnostics & Care",
            desc: "Frontiers in deep learning for radiology, pathology, and automated diagnostics.",
            tag: "Clinical AI",
        },
        {
            id: "leadership",
            title: "Global Health Policy & Women in Medical Leadership",
            desc: "Breaking glass ceilings, hospital governance, and equitable health reform.",
            tag: "Leadership",
        },
        {
            id: "surgery",
            title: "Robotic Surgery & Minimally Invasive Precision",
            desc: "Next-gen robotic platforms, intraoperative 3D imaging, and microsurgery.",
            tag: "Surgical Tech",
        },
        {
            id: "public-health",
            title: "Global Pandemic Preparedness & Health Equity",
            desc: "Cross-border surveillance, vaccine accessibility, and sustainable delivery.",
            tag: "Global Health",
        },
        {
            id: "telehealth",
            title: "Digital Health, Telemedicine & Remote Patient Monitoring",
            desc: "Decentralized care, wearable sensors, and cybersecurity in modern EHR.",
            tag: "Digital Health",
        },
        {
            id: "biopharma",
            title: "Next-Gen Therapeutics, Oncology & Precision Medicine",
            desc: "Targeted cell & gene therapies, clinical trials acceleration, and biomarkers.",
            tag: "Precision Med",
        },
    ],
    provided: [
        { icon: "Hotel", title: "Official Parisian Hotel Stay", text: "Hosted accommodations at ibis Paris 17 Clichy-Batignolles (10 Rue Bernard Buffet, 75017 Paris, France) for confirmed speakers." },
        { icon: "Utensils", title: "Gourmet French Hospitality", text: "Daily Parisian buffet breakfasts, chef-curated luncheon banquets, and artisan coffee lounges." },
        { icon: "Plane", title: "Paris Airport & Transit Concierge", text: "Dedicated transit guidance from CDG & Orly airports and central Paris high-speed metro access." },
        { icon: "Award", title: "Accredited CPD/CME Certification", text: "Officially verified European CME/CPD credit certification for academic and professional standing." },
        { icon: "BadgeCheck", title: "Executive Speaker Credential Kit", text: "Personalized executive credential badge, summit catalog, and chapter membership folio." },
        { icon: "Camera", title: "Full Broadcast & Media Feature", text: "Multi-camera HD recording, professional stage portraits, and international press coverage." },
        { icon: "Users", title: "Executive Roundtables", text: "Private VIP exchange lounges with ministry officials, hospital directors, and academic deans." },
        { icon: "Compass", title: "Seine River Cultural Gala", text: "Private evening excursion along the River Seine admiring the Eiffel Tower, Louvre, and Notre-Dame." },
    ],
    hotel: {
        name: "ibis Paris 17 Clichy-Batignolles",
        address: "10 Rue Bernard Buffet, 75017 Paris, France",
        stars: 3,
        image: "/images/site/hotel_room_stay.jpg",
        highlights: [
            "Located at 10 Rue Bernard Buffet, 75017 Paris, France in the Clichy-Batignolles district",
            "Seamless Metro (Lines 13 & 14) and RER C connectivity across Paris and airport transit routes",
            "Dedicated European conference spaces and modern auditorium setups for Rooms 1 & 2",
            "Integrated hotel rooms, dining lounges, and summit halls under one roof for speaker convenience",
        ],
    },
    gallery: [
        { src: "/images/site/paris_eiffel_twilight.jpg", title: "Eiffel Tower & Pont d'Iéna at Twilight" },
        { src: "/images/site/paris_louvre_museum.jpg", title: "The Louvre Pyramid & Palace Courtyard" },
        { src: "/images/site/paris_arc_triomphe.jpg", title: "Arc de Triomphe & Champs-Élysées" },
        { src: "/images/site/paris_seine_river.jpg", title: "River Seine Evening Excursion & Pont Alexandre III" },
        { src: "/images/site/paris_series_cover.jpg", title: "Parisian Architectural Heritage & Skylines" },
    ],
};

// Paris Series Keynote Faculty & Session Chairs Directory (Populated dynamically from database)
export const PARIS_KEYNOTE_FACULTY = [];

// ─── Canada Series details ───────────────────────────────────
export const CANADA_EVENT = {
    title: "Speaker Chapters · Canada Series",
    headline: "Where North American biotech pioneers & clinical leaders converge under Toronto's skyline.",
    dates: "2027",
    venue: "Metro Toronto Convention Centre (MTCC)",
    venueAddress: "255 Front St W, Downtown Toronto, ON, Canada",
    mapsUrl: "https://www.google.com/maps/search/Metro+Toronto+Convention+Centre",
    about: [
        "The Canada Series (2027) convenes pioneering clinicians, genomic researchers, hospital executives, and biomedical entrepreneurs in the heart of Downtown Toronto.",
        "Across four intensive summer days of keynote plenaries, Maple Leaf clinical roundtables, and an evening excursion to Niagara Falls & Lake Ontario, speakers accelerate translational science across North America.",
    ],
    stats: [
        { value: 4, suffix: "", label: "Days of Summits" },
        { value: 110, suffix: "+", label: "North American Faculty" },
        { value: 30, suffix: "+", label: "Countries Represented" },
        { value: 8, suffix: "", label: "Research Alliances" },
    ],
    tracks: [
        {
            id: "biotech",
            title: "Biotech, Spatial Genomics & Translational Lab Discovery",
            desc: "Bridging academic benchtop breakthroughs in CRISPR, mRNA delivery, and organoids into North American clinical trials.",
            tag: "Biotech",
        },
        {
            id: "ai-systems",
            title: "AI in Health Systems, Imaging & Predictive Triage",
            desc: "Deploying trustworthy clinical AI models across university hospital networks and provincial digital health records.",
            tag: "Health AI",
        },
        {
            id: "cardio",
            title: "Cardiovascular Innovation & Metabolic Therapeutics",
            desc: "Next-generation structural heart interventions, lipidomics, and integrative metabolic care.",
            tag: "Cardiology",
        },
        {
            id: "equity",
            title: "Indigenous Health, Rural Access & Equitable Care Models",
            desc: "Scalable tele-specialist networks and community-governed health systems across northern and remote regions.",
            tag: "Public Health",
        },
        {
            id: "neuro",
            title: "Neuro-Engineering, Brain-Computer Interfaces & Mental Health",
            desc: "Cortical neuromodulation, early Alzheimer's fluid biomarkers, and precision psychiatric therapeutics.",
            tag: "Neuroscience",
        },
        {
            id: "cell-therapy",
            title: "Regenerative Medicine, Stem Cells & CAR-T Engineering",
            desc: "Toronto Discovery District advances in cellular immunotherapies and tissue bioprinting.",
            tag: "Regen Med",
        },
    ],
    provided: [
        { icon: "Hotel", title: "Downtown Toronto Suite", text: "Hosted luxury accommodation steps away from CN Tower and the Financial & Discovery District." },
        { icon: "Utensils", title: "Canadian Culinary Hospitality", text: "Artisanal breakfasts, curated Great Lakes luncheon banquets, and lakeside espresso lounges." },
        { icon: "Plane", title: "Pearson (YYZ) UP Express Link", text: "25-minute express rail connection straight from Toronto Pearson Airport to Union Station." },
        { icon: "Award", title: "Royal College MOC / CME Credits", text: "Verifiable North American continuing medical education and cryptographic speaker certification." },
        { icon: "BadgeCheck", title: "Maple Executive Credential Kit", text: "Custom NFC-enabled speaker pass, proceedings folio, and lifetime Speaker Chapters badge." },
        { icon: "Camera", title: "Stage Broadcast & PR Coverage", text: "Multi-angle 4K keynote recording, portrait studio session, and international editorial syndicate." },
        { icon: "Users", title: "Venture & Hospital Matchmaking", text: "Closed-door roundtables connecting principal investigators with biotech funds and hospital CEOs." },
        { icon: "Compass", title: "Niagara Falls & Lake Gala", text: "Guided twilight excursion to Niagara-on-the-Lake and Lake Ontario VIP Faculty Cruise." },
    ],
    hotel: {
        name: "InterContinental Toronto Centre · Connected to MTCC",
        stars: 4,
        image: "/images/site/canada_series_cover.jpg",
        highlights: [
            "Direct indoor walkway into the Metro Toronto Convention Centre auditoriums",
            "Steps from Union Station UP Express airport rail & CN Tower Plaza",
            "Hosted complimentary executive rooms for confirmed keynote faculty",
            "Private Harbourfront executive lounge for speaker bilateral meetings",
        ],
    },
    gallery: [
        { src: "/images/site/canada_hero_toronto_aurora.jpg", title: "Toronto Skyline, CN Tower & Northern Aurora" },
        { src: "/images/site/canada_series_cover.jpg", title: "Downtown Toronto Waterfront & Financial Core" },
        { src: "/images/site/canada_hero_niagara_rockies.jpg", title: "Niagara Falls Illuminated Twilight & Maple Foliage" },
        { src: "/images/site/hotel_room_stay.jpg", title: "InterContinental Toronto Executive Speaker Suites" },
    ],
};

// ─── Japan Series details ────────────────────────────────────
export const JAPAN_EVENT = {
    title: "Speaker Chapters · Japan Series",
    headline: "Where centuries of precision craftsmanship unite with autonomous robotics & longevity science.",
    dates: "2027",
    venue: "Tokyo International Forum · Marunouchi",
    venueAddress: "3-5-1 Marunouchi, Chiyoda City, Tokyo, Japan",
    mapsUrl: "https://www.google.com/maps/search/Tokyo+International+Forum",
    about: [
        "The Japan Series (2027) brings the world's foremost surgical roboticists, cellular longevity researchers, and Asia-Pacific hospital directors to Marunouchi, central Tokyo.",
        "Held inside the iconic glass atrium of the Tokyo International Forum during autumn foliage season, four days of precision symposias culminate in executive Omotenashi hospitality and Kyoto cultural extensions.",
    ],
    stats: [
        { value: 4, suffix: "", label: "Days in Tokyo" },
        { value: 130, suffix: "+", label: "Asia-Pacific & Global Chairs" },
        { value: 38, suffix: "+", label: "Countries Represented" },
        { value: 8, suffix: "", label: "Institutional Partners" },
    ],
    tracks: [
        {
            id: "robotics",
            title: "Humanoid Care Robotics & Micro-Surgical Automation",
            desc: "Japanese kinematic engineering for sub-millimeter vascular anastomoses and elder-care assistive robotics.",
            tag: "Robotics",
        },
        {
            id: "longevity",
            title: "iPSC Cellular Reprogramming & Healthy Longevity",
            desc: "Stem cell banking, senolytic therapeutics, and lessons from Japan's Blue Zone centenarian cohorts.",
            tag: "Longevity",
        },
        {
            id: "quantum",
            title: "Quantum Sensors, Ultra-High-Field MRI & Neural Tech",
            desc: "Diamond NV-center biosensing, 7T functional neuroimaging, and non-invasive brain mapping.",
            tag: "Deep Tech",
        },
        {
            id: "oncology",
            title: "Heavy-Ion Radiotherapy & Immuno-Oncology",
            desc: "Carbon-ion beam precision oncology, antibody-drug conjugates, and early endoscopic AI detection.",
            tag: "Oncology",
        },
        {
            id: "iot-icu",
            title: "Smart Hospital IoT, Society 5.0 & Tele-ICU Networks",
            desc: "Zero-latency 6G surgical telemetry, autonomous ward logistics, and disaster-resilient hospital clouds.",
            tag: "Society 5.0",
        },
        {
            id: "nanomedicine",
            title: "Targeted Nanomedicine & Nucleic Acid Therapeutics",
            desc: "Lipid nanoparticle brain delivery, antisense oligonucleotides, and precision formulation scale-up.",
            tag: "Nanomed",
        },
    ],
    provided: [
        { icon: "Hotel", title: "Marunouchi / Ginza Stay", text: "Reserved tranquil luxury suites in Tokyo's prestigious Marunouchi-Ginza district near the Forum." },
        { icon: "Utensils", title: "Omotenashi Kaiseki Dining", text: "Authentic seasonal Japanese culinary banquets, matcha tea lounges, and dietary concierge." },
        { icon: "Plane", title: "Haneda & Narita Express", text: "Seamless Narita Express & Tokyo Monorail transfers directly into Tokyo Station (3 min walk)." },
        { icon: "Award", title: "APAC Accredited Credentials", text: "Bilingual digital & cryptographic speaker verification certificates plus PeerCite proceedings." },
        { icon: "BadgeCheck", title: "Sakura Imperial Credential Folio", text: "Laser-etched aluminum badge, simultaneous translation earpiece, and Tokyo welcome edition." },
        { icon: "Camera", title: "4K Summit Cinema & Media", text: "Dedicated Japanese & international press studio, keynote portraits, and stage broadcast." },
        { icon: "Users", title: "Ministry & Pharma Dialogues", text: "Bilateral exchanges with Osaka/Tokyo biomedical clusters and Asia-Pacific R&D chiefs." },
        { icon: "Compass", title: "Tokyo Bay & Kyoto Extensions", text: "Private Tokyo Bay evening yakatabune cruise and optional Shinkansen heritage tour." },
    ],
    hotel: {
        name: "Palace Hotel & Imperial Marunouchi Precinct",
        stars: 5,
        image: "/images/site/japan_hero_fuji_tokyo.jpg",
        highlights: [
            "3-minute walk from Tokyo Station Shinkansen Concourse and International Forum",
            "Dedicated simultaneous English–Japanese keynote interpretation booths",
            "Hosted luxury suites with panoramic Imperial Palace moat & Ginza views",
            "On-site Shinkansen & Kyoto speaker travel concierge desk",
        ],
    },
    gallery: [
        { src: "/images/site/japan_hero_fuji_tokyo.jpg", title: "Mt. Fuji, Tokyo Tower & Illuminated Sakura" },
        { src: "/images/site/japan_hero_kyoto_torii.jpg", title: "Kyoto Crimson Torii Shrine & Pagoda Twilight" },
        { src: "/images/site/japan_tokyo_twilight.svg", title: "Tokyo Night Horizon & Sumida River" },
        { src: "/images/site/hotel_room_stay.jpg", title: "Marunouchi Executive Suites & Quiet Study Rooms" },
    ],
};

// ─── New York Series details ─────────────────────────────────
export const NEWYORK_EVENT = {
    title: "Speaker Chapters · New York Series",
    headline: "Where global visionaries, clinical pioneers & Wall Street biotech leaders unite in Manhattan.",
    dates: "March 8 – 9, 2027",
    venue: "Midtown Manhattan Conference Center",
    venueAddress: "Midtown Manhattan, New York, NY, USA",
    mapsUrl: "https://www.google.com/maps/search/Midtown+Manhattan+New+York+NY",
    about: [
        "The New York Series (March 8 – 9, 2027) is a two-day flagship East Coast summit convening clinical leaders, academic investigators, biotech founders, and healthcare policymakers in the heart of Midtown Manhattan.",
        "Across two high-impact days of keynote addresses, executive roundtables, and New York skyline networking receptions, speakers shape the next chapter of medicine, AI diagnostics, and global health innovation.",
    ],
    stats: [
        { value: 2, suffix: "", label: "Days in Manhattan" },
        { value: 120, suffix: "+", label: "Global Keynote Speakers" },
        { value: 35, suffix: "+", label: "Countries Represented" },
        { value: 8, suffix: "", label: "Partner Networks" },
    ],
    tracks: [
        {
            id: "biotech-vc",
            title: "Biotech Ventures, Translational R&D & Capital Markets",
            desc: "Accelerating clinical breakthroughs from New York academic medical centers to global patient impact.",
            tag: "Biotech & VC",
        },
        {
            id: "clinical-ai",
            title: "AI in Clinical Diagnostics, Radiology & Precision Care",
            desc: "Foundation models in healthcare, automated pathology, and responsible FDA-cleared clinical AI.",
            tag: "Clinical AI",
        },
        {
            id: "policy-equity",
            title: "Global Health Policy, Ethics & Urban Health Equity",
            desc: "Cross-border public health diplomacy, value-based care models, and equitable access frameworks.",
            tag: "Health Policy",
        },
        {
            id: "oncology",
            title: "Precision Oncology, Genomics & Cell Therapeutics",
            desc: "Next-generation immunotherapies, liquid biopsy biomarkers, and targeted molecular oncology.",
            tag: "Oncology",
        },
        {
            id: "robotics",
            title: "Surgical Robotics & Minimally Invasive Innovation",
            desc: "Autonomous assistance, intraoperative 3D navigation, and next-gen interventional devices.",
            tag: "Surgical Tech",
        },
        {
            id: "digital-health",
            title: "Digital Health, Telemedicine & Hospital Leadership",
            desc: "Executive hospital transformation, remote patient telemetry, and resilient healthcare systems.",
            tag: "Digital Health",
        },
    ],
    provided: [
        { icon: "Hotel", title: "Midtown Manhattan Stay", text: "Hosted executive hotel accommodations in central Manhattan close to the summit venue." },
        { icon: "Utensils", title: "New York Culinary Hospitality", text: "Daily executive breakfasts, chef-curated luncheons, and artisan espresso networking lounges." },
        { icon: "Plane", title: "JFK / EWR / LGA Transit Guide", text: "Dedicated airport transfer guidance from JFK, Newark, and LaGuardia straight into Midtown." },
        { icon: "Award", title: "ACCME / CPD Certification", text: "Verifiable digital certificate of participation and continuing education credentials for speakers." },
        { icon: "BadgeCheck", title: "Executive Speaker Credential Kit", text: "Personalized Manhattan summit ID badge, printed program folio, and chapter membership pass." },
        { icon: "Camera", title: "4K Stage & Media Coverage", text: "Multi-camera keynote recording, professional speaker portraits, and international press syndicate." },
        { icon: "Users", title: "Executive & Investor Lounges", text: "Curated networking connecting speakers with US hospital directors, deans, and biotech leaders." },
        { icon: "Compass", title: "Manhattan Skyline Gala", text: "Optional twilight Hudson River & iconic New York landmarks cultural experience." },
    ],
    hotel: {
        name: "Midtown Manhattan Official Summit Hotel",
        stars: 4,
        image: "/images/site/newyork_series_cover.jpg",
        highlights: [
            "Prime Midtown Manhattan location with immediate access to Grand Central & Penn Station",
            "Conference plenary halls and executive breakout rooms inside the same venue complex",
            "Complimentary breakfast and speaker hospitality lounge throughout March 8 – 9, 2027",
            "Steps from iconic New York landmarks, museums, and dining districts",
        ],
    },
    gallery: [
        { src: "/images/site/newyork_series_cover.jpg", title: "Manhattan Twilight Skyline & Empire State View" },
        { src: "/images/site/newyork_hero_statue_liberty.jpg", title: "Statue of Liberty & Lower Manhattan Harbor" },
        { src: "/images/site/hotel_room_stay.jpg", title: "Midtown Executive Speaker Suites & Lounges" },
    ],
};

// ─── Miami / Florida Series details ──────────────────────────
export const MIAMI_EVENT = {
    title: "Speaker Chapters · Miami Series",
    headline: "Where the Americas meet the Atlantic for three days of clinical innovation & coastal leadership.",
    dates: "September 8 – 10, 2027",
    venue: "Miami Beach Convention & Waterfront Center",
    venueAddress: "Miami Beach, Miami, Florida, USA",
    mapsUrl: "https://www.google.com/maps/search/Miami+Beach+Convention+Center+Florida",
    about: [
        "The Miami / Florida Series (September 8 – 10, 2027) brings together international speakers, healthcare executives, longevity researchers, and Pan-American innovators on the vibrant shores of Miami Beach.",
        "Across three dynamic days of keynote plenaries, interactive panels, and Biscayne Bay sunset networking, delegates forge cross-border collaborations spanning North America, Latin America, Europe, and beyond.",
    ],
    stats: [
        { value: 3, suffix: "", label: "Days in Miami" },
        { value: 140, suffix: "+", label: "International Speakers" },
        { value: 40, suffix: "+", label: "Countries Represented" },
        { value: 8, suffix: "", label: "Global Partner Networks" },
    ],
    tracks: [
        {
            id: "americas-leadership",
            title: "Pan-American Clinical Leadership & Health Systems",
            desc: "Cross-border hospital excellence, international patient care, and executive medical governance.",
            tag: "Leadership",
        },
        {
            id: "longevity",
            title: "Longevity Science, Regenerative & Preventive Medicine",
            desc: "Cellular healthspan therapeutics, stem cell medicine, and precision preventive diagnostics.",
            tag: "Longevity",
        },
        {
            id: "cardio-metabolic",
            title: "Cardiovascular, Metabolic & Interventional Advances",
            desc: "Structural heart breakthroughs, metabolic therapeutics, and population-scale prevention.",
            tag: "Cardiology",
        },
        {
            id: "ai-medtech",
            title: "AI Diagnostics, Wearables & Next-Gen MedTech",
            desc: "Real-time clinical decision support, connected biosensors, and digital therapeutics.",
            tag: "AI & MedTech",
        },
        {
            id: "global-resilience",
            title: "Global Health, Climate Resilience & Tropical Medicine",
            desc: "Health system preparedness, infectious disease surveillance, and sustainable care delivery.",
            tag: "Global Health",
        },
        {
            id: "biotech-ventures",
            title: "Cross-Border Biotech & Digital Health Entrepreneurship",
            desc: "Miami's fast-growing life sciences corridor bridging US, Latin American, and European founders.",
            tag: "Ventures",
        },
    ],
    provided: [
        { icon: "Hotel", title: "Miami Beach Waterfront Stay", text: "Hosted coastal accommodations in Miami Beach minutes from the convention halls and oceanfront." },
        { icon: "Utensils", title: "Coastal Culinary Hospitality", text: "Tropical sunrise breakfasts, chef-crafted luncheons, and Biscayne refreshment lounges across all 3 days." },
        { icon: "Plane", title: "MIA Airport Express Access", text: "Seamless 20-minute transfer guidance from Miami International Airport (MIA) to Miami Beach." },
        { icon: "Award", title: "Verified CME / Speaker Award", text: "Cryptographically verifiable certificate of participation and recognition awards for keynote faculty." },
        { icon: "BadgeCheck", title: "Miami Executive Speaker Kit", text: "Personalized speaker badge, summit proceedings dossier, and official chapter welcome kit." },
        { icon: "Camera", title: "Full Stage Cinema & Press", text: "Multi-camera 4K keynote recording, sunlit executive portraits, and global media distribution." },
        { icon: "Users", title: "Pan-American VIP Roundtables", text: "Curated bilateral networking with hospital chiefs, researchers, and health-tech investors." },
        { icon: "Compass", title: "Biscayne Bay Sunset Cruise", text: "Optional twilight waterfront reception and Art Deco coastal cultural tour in Miami Beach." },
    ],
    hotel: {
        name: "Miami Beach Waterfront Official Summit Hotel",
        stars: 4,
        image: "/images/site/miami_series_cover.jpg",
        highlights: [
            "Prime Miami Beach location steps from Ocean Drive, Art Deco District & Atlantic shoreline",
            "Modern sunlit auditoriums and Biscayne plenary halls for all three summit days",
            "Complimentary breakfast and speaker hospitality concierge from September 8 – 10, 2027",
            "Easy 20-minute direct access from Miami International Airport (MIA)",
        ],
    },
    gallery: [
        { src: "/images/site/miami_series_cover.jpg", title: "Miami Skyline & Biscayne Bay Golden Twilight" },
        { src: "/images/site/miami_hero_art_deco.jpg", title: "Miami Beach Art Deco Promenade at Dusk" },
        { src: "/images/site/hotel_room_stay.jpg", title: "Miami Beach Executive Speaker Suites" },
    ],
};


