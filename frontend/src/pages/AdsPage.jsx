import { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import {
    ArrowRight,
    CheckCircle2,
    XCircle,
    Star,
    ShieldCheck,
    Truck,
    RotateCcw,
    Lock,
    Send,
    Play,
    X,
    DollarSign,
    Zap,
    Shield,
} from "lucide-react";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { toast, Toaster } from "sonner";

/* ---------- Brand constants ---------- */
const STORE_URL = "https://thefloorlord.com/checkout/?add-to-cart=6551&quantity=1";
const API = "/api";
const PRICE_PER_UNIT = 99; // ⬅ Update when final retail price is set
const ANNUAL_BAG_COST_PER_VAC = 1000;

const PAK_BUDDY_TEXT_LOGO = "/images/pakbuddy-text-logo.png";
const PAK_BUDDY_FULL_LOGO = "/images/pakbuddy-full-logo.png";
const FLOOR_LORD_LOGO = "/images/floor-lord-logo.png";
const PRODUCT_RENDER = "/images/product-render-cutout.png";
const DISPOSABLE_PILE = "/images/disposable-bags-pile.png";
const TWO_CHAMBER_VIDEO = "/images/2chamber.webm";
const CONTRACTOR_WALKING = "/images/contractor-walking.png";
const CONTRACTOR_KNEELING = "/images/contractor-kneeling.png";
const ANGELICA_HOLDING = "/images/angelica-holding.jpg";
const ANGELICA_COMPARISON_HERO = "/images/angelica-comparison-hero.png";
const BAG_ON_FLOOR = "/images/bag-on-floor.jpg";
const BAG_TOP_VIEW = "/images/bag-top-view.jpg";

/* Hero "Play Video" target — same Vimeo as the main /  homepage hero */
const HERO_VIMEO_ID = "1187115103";
const HERO_VIMEO_HASH = "5f13bd3cbe";

/* ---------- Helpers ---------- */
const useReveal = () => {
    const ref = useRef(null);
    const [visible, setVisible] = useState(false);
    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const io = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setVisible(true);
                    io.unobserve(el);
                }
            },
            { threshold: 0.15 }
        );
        io.observe(el);
        return () => io.disconnect();
    }, []);
    return [ref, visible];
};

const Reveal = ({ children, delay = 0, className = "" }) => {
    const [ref, visible] = useReveal();
    return (
        <div
            ref={ref}
            className={className}
            style={{
                opacity: visible ? 1 : 0,
                transform: visible ? "translateY(0)" : "translateY(30px)",
                transition: `opacity .8s cubic-bezier(.22,1,.36,1) ${delay}ms, transform .8s cubic-bezier(.22,1,.36,1) ${delay}ms`,
            }}
        >
            {children}
        </div>
    );
};

const fmtMoney = (n) =>
    n.toLocaleString("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0,
    });

const CTAPrimary = ({ children = "Order Pak Buddy", testId, qty = 1 }) => (
    <a
        href={STORE_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="pb-btn"
        data-testid={testId}
        data-qty={qty}
    >
        <span>{children}</span>
        <ArrowRight className="w-5 h-5" strokeWidth={2.5} />
    </a>
);

const TrustBadgeBar = () => (
    <div
        className="w-full bg-[var(--pb-ink-2)] border-b border-white/10"
        data-testid="trust-bar"
    >
        <div className="max-w-[1440px] mx-auto px-5 lg:px-10 py-2.5 flex flex-wrap items-center justify-center gap-x-7 gap-y-2 font-mono text-[10px] tracking-[0.22em] uppercase text-[var(--pb-grey-2)]">
            <span className="flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-[var(--pb-blue-bright)]" />
                US patented design
            </span>
            <span className="flex items-center gap-2">
                <Truck className="w-3.5 h-3.5 text-[var(--pb-blue-bright)]" />
                Free US shipping
            </span>
            <span className="flex items-center gap-2">
                <Lock className="w-3.5 h-3.5 text-[var(--pb-blue-bright)]" />
                Secure checkout
            </span>
        </div>
    </div>
);

/* ---------- Nav (slim ads-page version) ---------- */
const AdsNav = () => (
    <header className="sticky top-0 z-50 bg-[rgba(7,16,31,0.92)] backdrop-blur-xl border-b border-white/10">
        <div className="max-w-[1440px] mx-auto px-5 lg:px-10 py-3 flex items-center justify-between gap-4">
            <a
                href="/"
                className="flex items-center gap-3"
                data-testid="ads-nav-logo"
            >
                <img
                    src={PAK_BUDDY_TEXT_LOGO}
                    alt="Pak Buddy"
                    className="h-7 w-auto"
                />
            </a>
            <div className="hidden md:flex items-center gap-7 font-mono text-[10px] tracking-[0.22em] uppercase text-[var(--pb-grey)]">
                <a
                    href="#how"
                    className="hover:text-[var(--pb-blue-bright)] transition"
                >
                    How it works
                </a>
                <a
                    href="#savings"
                    className="hover:text-[var(--pb-blue-bright)] transition"
                >
                    Savings
                </a>
                <a
                    href="#vs"
                    className="hover:text-[var(--pb-blue-bright)] transition"
                >
                    Vs. disposable
                </a>
                <a
                    href="#crew"
                    className="hover:text-[var(--pb-blue-bright)] transition"
                >
                    Crew pricing
                </a>
            </div>
            <CTAPrimary testId="ads-nav-cta">Order Pak Buddy</CTAPrimary>
        </div>
    </header>
);

/* ---------- Video Modal (Play Video CTA target) ---------- */
const VideoModal = ({ open, onClose }) => {
    useEffect(() => {
        if (!open) return;
        const onKey = (e) => e.key === "Escape" && onClose();
        document.addEventListener("keydown", onKey);
        const prev = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.removeEventListener("keydown", onKey);
            document.body.style.overflow = prev;
        };
    }, [open, onClose]);

    if (!open) return null;
    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 backdrop-blur-sm p-5"
            onClick={onClose}
            data-testid="hero-video-modal"
        >
            <button
                onClick={onClose}
                className="absolute top-5 right-5 w-11 h-11 flex items-center justify-center bg-white/10 hover:bg-white/20 border border-white/20 text-white transition"
                aria-label="Close video"
                data-testid="hero-video-modal-close"
            >
                <X className="w-5 h-5" />
            </button>
            <div
                className="relative w-full max-w-[1100px] aspect-video bg-black border border-[var(--pb-blue-bright)]/40 overflow-hidden"
                onClick={(e) => e.stopPropagation()}
            >
                <iframe
                    src={`https://player.vimeo.com/video/${HERO_VIMEO_ID}?h=${HERO_VIMEO_HASH}&badge=0&autopause=0&player_id=0&app_id=58479&title=0&byline=0&portrait=0`}
                    title="Pak Buddy — Live demo"
                    allow="autoplay; fullscreen; picture-in-picture; clipboard-write"
                    allowFullScreen
                    className="w-full h-full"
                    data-testid="hero-video-player"
                />
            </div>
        </div>
    );
};

/* ---------- 1. HERO — full-bleed split-screen w/ Play Video ---------- */
const Hero = () => {
    const [videoOpen, setVideoOpen] = useState(false);
    return (
        <section
            className="relative w-full overflow-hidden"
            data-testid="ads-hero"
        >
            <div
                className="relative grid grid-cols-2 w-full"
                style={{ minHeight: "min(78vh, 720px)" }}
            >
                {/* ---------- LEFT: Disposable / STOP ---------- */}
                <div
                    className="relative overflow-hidden bg-[#1a1a1a]"
                    data-testid="hero-left-disposable"
                >
                    <img
                        src={DISPOSABLE_PILE}
                        alt="A mountain of disposable backpack vacuum bags — the bag tax crews pay every week"
                        className="absolute inset-0 w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/15 to-black/75" />

                    {/* Top-left badge */}
                    <div className="absolute top-4 left-4 sm:top-6 sm:left-6 z-10">
                        <span
                            className="inline-flex items-center gap-2 bg-red-600 text-white font-mono text-[10px] sm:text-[11px] tracking-[0.22em] uppercase px-3 py-1.5 shadow-lg"
                            data-testid="hero-left-badge"
                        >
                            <X className="w-3.5 h-3.5" strokeWidth={3} />
                            Disposable · The bag tax
                        </span>
                    </div>

                    {/* Massive STOP headline burned into the image */}
                    <Reveal className="absolute left-4 sm:left-6 lg:left-10 bottom-5 lg:bottom-8 right-4 sm:right-8 z-10">
                        <div
                            className="font-display text-red-500 leading-[0.78] drop-shadow-[0_8px_30px_rgba(0,0,0,0.7)]"
                            style={{
                                fontSize: "clamp(6.5rem, 19vw, 17rem)",
                                letterSpacing: "-0.05em",
                                textShadow:
                                    "0 6px 28px rgba(0,0,0,0.55), 0 2px 0 rgba(0,0,0,0.5)",
                            }}
                            data-testid="hero-stop"
                        >
                            STOP
                        </div>
                        <div
                            className="mt-1 sm:mt-2 font-display text-white leading-[1] drop-shadow-[0_4px_14px_rgba(0,0,0,0.85)]"
                            style={{
                                fontSize: "clamp(1.75rem, 4.2vw, 3.75rem)",
                                letterSpacing: "-0.015em",
                                textShadow:
                                    "0 3px 14px rgba(0,0,0,0.85), 0 1px 0 rgba(0,0,0,0.6)",
                            }}
                            data-testid="hero-subhead"
                        >
                            paying the{" "}
                            <span className="font-display-italic text-red-300">
                                bag tax.
                            </span>
                        </div>
                    </Reveal>
                </div>

                {/* ---------- RIGHT: Reusable / Pak Buddy (LIGHT — for contrast) ---------- */}
                <div
                    className="relative overflow-hidden bg-[var(--pb-cream)]"
                    data-testid="hero-right-reusable"
                >
                    {/* Blueprint grid bg */}
                    <div
                        className="absolute inset-0 opacity-[0.18] pointer-events-none"
                        style={{
                            backgroundImage:
                                "linear-gradient(var(--pb-blue-bright) 1px, transparent 1px), linear-gradient(90deg, var(--pb-blue-bright) 1px, transparent 1px)",
                            backgroundSize: "40px 40px",
                        }}
                    />

                    {/* Top-right badge */}
                    <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-10">
                        <span
                            className="inline-flex items-center gap-2 bg-[var(--pb-ink)] text-[var(--pb-blue-bright)] font-mono text-[10px] sm:text-[11px] tracking-[0.22em] uppercase px-3 py-1.5 shadow-lg"
                            data-testid="hero-right-badge"
                        >
                            <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={3} />
                            Reusable · Forever
                        </span>
                    </div>

                    {/* Product render — left half of right panel */}
                    <div className="absolute left-0 top-0 bottom-0 w-[44%] sm:w-[46%] flex items-center justify-center p-3 sm:p-5 z-[1]">
                        <img
                            src={PRODUCT_RENDER}
                            alt="Pak Buddy — the patented reusable backpack vacuum bag"
                            className="max-h-[88%] max-w-full object-contain drop-shadow-[0_25px_55px_rgba(7,16,31,0.35)]"
                        />
                    </div>

                    {/* Right-side content stack */}
                    <div className="absolute right-4 sm:right-6 lg:right-10 top-1/2 -translate-y-1/2 z-10 w-[54%] max-w-[460px]">
                        <Reveal>
                            <div className="font-mono text-[10px] sm:text-[11px] tracking-[0.28em] uppercase text-[var(--pb-grey-2)]">
                                Get the
                            </div>
                            <h1
                                className="font-display mt-2 text-[var(--pb-ink)] leading-[0.88]"
                                style={{
                                    fontSize: "clamp(2.25rem, 5.2vw, 4.75rem)",
                                    letterSpacing: "-0.025em",
                                }}
                                data-testid="hero-headline"
                            >
                                <span className="block text-[var(--pb-blue-bright)]">
                                    REUSABLE
                                </span>
                                <span className="block font-display-italic">
                                    vac bag.
                                </span>
                            </h1>
                        </Reveal>

                        <Reveal delay={120}>
                            <div className="mt-5 sm:mt-6 space-y-3">
                                <a
                                    href="#crew"
                                    className="group flex items-center justify-between gap-3 bg-[var(--pb-blue-bright)] text-[var(--pb-ink)] px-5 py-3.5 font-block tracking-wide uppercase text-sm sm:text-base hover:bg-[var(--pb-ink)] hover:text-[var(--pb-blue-bright)] transition border-2 border-[var(--pb-blue-bright)]"
                                    data-testid="hero-cta-crew"
                                >
                                    <span>Get crew pricing</span>
                                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition" />
                                </a>
                                <div className="flex items-center gap-4">
                                    <a
                                        href={STORE_URL}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex-1 inline-flex items-center justify-center bg-transparent border-2 border-[var(--pb-ink)] text-[var(--pb-ink)] px-4 py-3 font-block tracking-wide uppercase text-xs sm:text-sm hover:bg-[var(--pb-ink)] hover:text-[var(--pb-cream)] transition"
                                        data-testid="hero-cta-order"
                                    >
                                        Order Pak Buddy
                                    </a>
                                    <a
                                        href="#savings"
                                        className="font-mono text-[11px] sm:text-xs tracking-[0.18em] uppercase text-[var(--pb-ink)] underline underline-offset-4 hover:text-[var(--pb-blue-bright)] transition whitespace-nowrap"
                                        data-testid="hero-cta-savings"
                                    >
                                        See my savings
                                    </a>
                                </div>
                            </div>
                        </Reveal>

                        <Reveal delay={220}>
                            <div className="mt-5 sm:mt-6 flex items-center gap-3 flex-wrap">
                                <span className="inline-flex items-center gap-1.5 text-[var(--pb-blue-bright)]">
                                    {[0, 1, 2, 3, 4].map((i) => (
                                        <Star
                                            key={i}
                                            className="w-3.5 h-3.5 fill-[var(--pb-blue-bright)]"
                                        />
                                    ))}
                                </span>
                                <span className="font-block text-sm text-[var(--pb-ink)]">
                                    4.9 / 5
                                </span>
                                <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[var(--pb-grey-2)]">
                                    · Free US shipping
                                </span>
                            </div>
                        </Reveal>
                    </div>

                    {/* Bottom-left "Replaces 100s" badge */}
                    <div className="absolute bottom-4 left-4 sm:bottom-6 sm:left-6 z-10">
                        <div
                            className="bg-[var(--pb-blue-bright)] text-[var(--pb-ink)] px-3 py-2 shadow-lg"
                            data-testid="hero-replaces-badge"
                        >
                            <div className="font-mono text-[9px] sm:text-[10px] tracking-[0.22em] uppercase">
                                Replaces
                            </div>
                            <div className="font-block text-sm sm:text-base leading-tight">
                                100s of disposables
                            </div>
                        </div>
                    </div>
                </div>

                {/* ---------- CENTER SEAM: Play Video CTA ---------- */}
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center gap-4">
                    <button
                        type="button"
                        onClick={() => setVideoOpen(true)}
                        className="group inline-flex items-center gap-3 bg-white text-[var(--pb-ink)] pl-3 pr-5 py-3 sm:pl-4 sm:pr-6 sm:py-3.5 shadow-[0_15px_40px_rgba(0,0,0,0.5)] hover:shadow-[0_20px_55px_rgba(0,0,0,0.65)] hover:-translate-y-0.5 transition border border-white/0 hover:border-[var(--pb-blue-bright)]"
                        data-testid="hero-play-video-btn"
                        aria-label="Play Pak Buddy demo video"
                    >
                        <span className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center bg-[var(--pb-blue-bright)] text-[var(--pb-ink)] rounded-full group-hover:scale-110 transition">
                            <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current ml-0.5" />
                        </span>
                        <span className="font-block text-sm sm:text-base uppercase tracking-wider">
                            Play video
                        </span>
                    </button>
                    <a
                        href={STORE_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hidden sm:flex w-11 h-11 items-center justify-center bg-[var(--pb-blue-bright)] text-[var(--pb-ink)] rounded-full hover:bg-white transition shadow-[0_10px_30px_rgba(0,0,0,0.4)]"
                        data-testid="hero-center-arrow"
                        aria-label="Order Pak Buddy"
                    >
                        <ArrowRight className="w-5 h-5" strokeWidth={2.5} />
                    </a>
                </div>
            </div>

            <VideoModal open={videoOpen} onClose={() => setVideoOpen(false)} />
        </section>
    );
};

/* ---------- 2. HOW IT WORKS — 2-chamber animation ---------- */
const HowItWorks = () => (
    <section
        id="how"
        className="relative py-10 lg:py-14 bg-[var(--pb-ink-2)] overflow-hidden border-y border-white/10"
        data-testid="ads-how"
    >
        <div className="absolute inset-0 blueprint-grid opacity-25 pointer-events-none" />
        <div className="max-w-[1440px] mx-auto px-5 lg:px-10 relative">
            <Reveal>
                <div className="text-center mb-8 lg:mb-10">
                    <span className="eyebrow inline-flex">How it works</span>
                    <h2 className="font-display mt-5 text-3xl sm:text-4xl lg:text-5xl text-white max-w-4xl mx-auto leading-[0.95]">
                        The{" "}
                        <span className="font-display-italic text-[var(--pb-blue-bright)]">
                            Science
                        </span>{" "}
                        of Increased Suction.
                    </h2>
                </div>
            </Reveal>

            <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
                <Reveal delay={150} className="lg:col-span-6 order-2 lg:order-1">
                    {/* Left-side strapline above paragraph */}
                    <div
                        className="flex items-center gap-3 mb-5"
                        data-testid="how-twochamber-strapline"
                    >
                        <span className="h-px w-8 bg-[var(--pb-blue-bright)]" />
                        <span className="font-block tracking-[0.06em] uppercase text-[var(--pb-blue-bright)] text-sm sm:text-base">
                            The patented{" "}
                            <span className="font-display-italic normal-case text-white tracking-normal">
                                2-chamber design.
                            </span>
                        </span>
                    </div>
                    <p className="text-lg lg:text-xl text-[var(--pb-cream)] leading-relaxed">
                        Air pulls debris into the{" "}
                        <strong className="text-white">outer chamber</strong>,
                        where heavier dust and fines drop out before they ever
                        touch your filter. The path stays open, so suction
                        actually{" "}
                        <strong className="text-[var(--pb-blue-bright)]">
                            gets stronger
                        </strong>{" "}
                        as the load builds — the opposite of a clogged
                        disposable.
                    </p>
                    <ul className="mt-6 space-y-2.5">
                        {[
                            {
                                bold: "Stronger suction",
                                rest: " — airflow path stays open as debris settles in the outer chamber",
                            },
                            {
                                bold: "Outer chamber",
                                rest: " traps heavy debris and fines",
                            },
                            {
                                bold: "Inner chamber",
                                rest: " delivers clean airflow to the motor",
                            },
                            {
                                bold: "Filter stays clean",
                                rest: " load after load",
                            },
                            {
                                bold: "Runs filter-free if you want",
                                rest: " — the 2-chamber design works with or without the inner filter",
                            },
                        ].map((p, i) => (
                            <li
                                key={i}
                                className="flex items-start gap-3 p-3.5 border-l-2 border-[var(--pb-blue-bright)] bg-white/[0.02]"
                            >
                                <CheckCircle2 className="w-5 h-5 text-[var(--pb-blue-bright)] shrink-0 mt-0.5" />
                                <span className="text-white">
                                    <strong>{p.bold}</strong>
                                    {p.rest}
                                </span>
                            </li>
                        ))}
                    </ul>
                </Reveal>

                <Reveal delay={200} className="lg:col-span-6 order-1 lg:order-2">
                    <div className="relative">
                        <div className="absolute -inset-2 border border-[var(--pb-blue-bright)]/30 pointer-events-none" />
                        <div className="absolute -top-5 left-0 font-mono text-[10px] tracking-[0.3em] text-[var(--pb-blue-bright)] uppercase z-10">
                            ▶ Live demo · 2-chamber airflow
                        </div>
                        <div className="relative aspect-[9/16] max-h-[620px] mx-auto w-full max-w-[400px] bg-black overflow-hidden border border-white/10">
                            <video
                                src={TWO_CHAMBER_VIDEO}
                                autoPlay
                                loop
                                muted
                                playsInline
                                preload="metadata"
                                aria-label="Pak Buddy 2-chamber airflow live demo"
                                className="w-full h-full object-cover"
                                data-testid="how-video"
                            />
                            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between font-mono text-[10px] tracking-widest text-white/80 uppercase">
                                <span>US patented design</span>
                                <span className="text-[var(--pb-blue-bright)]">
                                    ◉ LIVE
                                </span>
                            </div>
                        </div>
                        <p className="text-center mt-5 text-sm text-[var(--pb-grey)]">
                            Real-time visualization of how Pak Buddy captures
                            dust before it reaches your filter.
                        </p>
                    </div>
                </Reveal>
            </div>
        </div>
    </section>
);

/* ---------- 3. WHY — 3 benefits (rich cards w/ images) ---------- */
const WhySwitch = () => {
    const benefits = [
        {
            icon: <DollarSign className="w-7 h-7" />,
            num: "01",
            tag: "Pak Buddy Saves Money",
            headline: "Stop paying for disposable bags",
            points: [
                "$10–$20 per bag adds up fast",
                "Eliminate ongoing bag costs",
                "Reduce filter replacements",
                "Lower long-term equipment expenses",
            ],
            image: BAG_ON_FLOOR,
        },
        {
            icon: <Zap className="w-7 h-7" />,
            num: "02",
            tag: "Pak Buddy Works Faster",
            headline: "Keep your crews moving",
            points: [
                "No loss of suction mid-job",
                "Consistent performance start to finish",
                "Less time dealing with clogged bags",
                "Jobs get done faster",
            ],
            image: CONTRACTOR_WALKING,
        },
        {
            icon: <Shield className="w-7 h-7" />,
            num: "03",
            tag: "Pak Buddy Protects Equipment",
            headline: "Reduce strain. Extend lifespan.",
            points: [
                "Maintains airflow to reduce motor strain",
                "Prevents overheating from restriction",
                "Helps extend the life of your vacuum",
                "Protects your investment",
            ],
            image: BAG_TOP_VIEW,
        },
    ];
    return (
        <section
            className="relative py-10 lg:py-14 bg-[var(--pb-cream)] overflow-hidden border-y border-[var(--pb-ink)]/10"
            data-testid="ads-why"
        >
            <div className="max-w-[1440px] mx-auto px-5 lg:px-10">
                {/* Editorial row: image left, heading right */}
                <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-center mb-8 lg:mb-10">
                    <Reveal className="lg:col-span-5">
                        <div className="relative">
                            {/* Decorative offset frame */}
                            <div className="absolute -inset-3 border border-[var(--pb-blue-bright)]/25 pointer-events-none" />
                            <div className="relative overflow-hidden bg-[var(--pb-cream)] aspect-[4/5]">
                                <img
                                    src={ANGELICA_COMPARISON_HERO}
                                    alt="Angelica wearing a backpack vacuum, holding the reusable Pak Buddy bag on the left and a disposable paper bag on the right"
                                    className="absolute inset-0 w-full h-full object-cover"
                                    data-testid="why-angelica-image"
                                />
                                {/* Bottom gradient for caption legibility */}
                                <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/55 to-transparent" />

                                {/* Left-bag callout (Pak Buddy) */}
                                <div className="absolute left-4 bottom-20 sm:bottom-24 z-10">
                                    <span className="inline-flex items-center gap-2 bg-[var(--pb-blue-bright)] text-[var(--pb-ink)] font-mono text-[10px] tracking-[0.22em] uppercase px-2.5 py-1 shadow-lg">
                                        <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={3} />
                                        Pak Buddy
                                    </span>
                                </div>
                                {/* Right-bag callout (Disposable) */}
                                <div className="absolute right-4 bottom-20 sm:bottom-24 z-10">
                                    <span className="inline-flex items-center gap-2 bg-red-600 text-white font-mono text-[10px] tracking-[0.22em] uppercase px-2.5 py-1 shadow-lg">
                                        <XCircle className="w-3.5 h-3.5" strokeWidth={3} />
                                        Disposable
                                    </span>
                                </div>
                                {/* Bottom-left field caption */}
                                <div className="absolute left-4 bottom-4 right-4 z-10 flex items-end justify-between gap-3">
                                    <div>
                                        <div className="font-mono text-[10px] tracking-[0.22em] text-white/80 uppercase">
                                            Same vac · Same crew
                                        </div>
                                        <div className="font-display-italic text-white text-xl sm:text-2xl leading-tight drop-shadow-[0_2px_8px_rgba(0,0,0,0.7)]">
                                            One you buy once.
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </Reveal>

                    <Reveal delay={120} className="lg:col-span-7">
                        <span className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.28em] uppercase text-[var(--pb-blue-bright)] bg-[var(--pb-ink)] px-3 py-1.5">
                            ◢ Built to do three things
                        </span>
                        <h2 className="font-display mt-5 text-3xl sm:text-4xl lg:text-5xl text-[var(--pb-ink)] leading-[0.95]">
                            Why every crew is{" "}
                            <span className="font-display-italic text-[var(--pb-blue-bright)]">
                                switching.
                            </span>
                        </h2>
                        <p className="mt-6 text-lg text-[var(--pb-grey-2)] leading-relaxed max-w-xl">
                            One bag in her hand is a forever-reusable Pak Buddy.
                            The other is the disposable she&apos;ll throw away
                            tonight — and buy again next week. Across a fleet of
                            vacuums that math compounds fast.
                        </p>
                        <div className="mt-8 grid sm:grid-cols-3 gap-4">
                            <div className="border-l-2 border-[var(--pb-blue-bright)] pl-4">
                                <div className="font-display text-3xl lg:text-4xl text-[var(--pb-blue-bright)] leading-none">
                                    1×
                                </div>
                                <div className="mt-2 font-mono text-[10px] tracking-[0.22em] text-[var(--pb-grey-2)] uppercase">
                                    Buy. Forever.
                                </div>
                            </div>
                            <div className="border-l-2 border-red-500/70 pl-4">
                                <div className="font-display text-3xl lg:text-4xl text-red-500 leading-none">
                                    52×
                                </div>
                                <div className="mt-2 font-mono text-[10px] tracking-[0.22em] text-[var(--pb-grey-2)] uppercase">
                                    Bags / vac / year
                                </div>
                            </div>
                            <div className="border-l-2 border-[var(--pb-ink)]/30 pl-4">
                                <div className="font-display text-3xl lg:text-4xl text-[var(--pb-ink)] leading-none">
                                    0
                                </div>
                                <div className="mt-2 font-mono text-[10px] tracking-[0.22em] text-[var(--pb-grey-2)] uppercase">
                                    Landfill bags
                                </div>
                            </div>
                        </div>
                    </Reveal>
                </div>

                <div className="grid md:grid-cols-3 gap-1 bg-[var(--pb-ink)]/15">
                    {benefits.map((b, i) => (
                        <Reveal key={i} delay={i * 120}>
                            <div
                                className="group relative h-full bg-[var(--pb-ink-2)] p-6 lg:p-8 hover:bg-[var(--pb-ink-3)] transition-colors flex flex-col"
                                data-testid={`why-card-${i}`}
                            >
                                <div className="flex items-start justify-between mb-5">
                                    <div className="text-[var(--pb-blue-bright)] p-2.5 border border-[var(--pb-blue-bright)]/30 bg-[var(--pb-blue-bright)]/10">
                                        {b.icon}
                                    </div>
                                    <span className="font-display text-5xl text-white/10 leading-none">
                                        {b.num}
                                    </span>
                                </div>
                                <div className="font-mono text-[10px] tracking-[0.22em] uppercase text-[var(--pb-blue-bright)] mb-3">
                                    — {b.tag}
                                </div>
                                <h3 className="font-display text-2xl lg:text-3xl text-white leading-tight">
                                    {b.headline}
                                </h3>
                                <ul className="mt-5 space-y-2.5">
                                    {b.points.map((p, j) => (
                                        <li
                                            key={j}
                                            className="flex items-start gap-3 text-[var(--pb-cream)]"
                                        >
                                            <span className="mt-2 w-1.5 h-1.5 bg-[var(--pb-blue-bright)] shrink-0" />
                                            <span className="text-[15px] leading-relaxed">
                                                {p}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                                <div className="mt-6 aspect-[4/3] overflow-hidden border border-white/10 bg-white">
                                    <img
                                        src={b.image}
                                        alt={`${b.tag} — Pak Buddy reusable backpack vacuum bag`}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                                        loading="lazy"
                                    />
                                </div>
                            </div>
                        </Reveal>
                    ))}
                </div>

                <Reveal delay={400}>
                    <div className="mt-8 flex flex-col items-center gap-2">
                        <CTAPrimary testId="why-cta">Order Pak Buddy</CTAPrimary>
                        <p className="font-mono text-[10px] tracking-[0.22em] text-[var(--pb-grey-2)] uppercase">
                            Free shipping · Patented 2-chamber design · Works without a filter
                        </p>
                    </div>
                </Reveal>
            </div>
        </section>
    );
};

/* ---------- 4. BAG TAX CALCULATOR ---------- */
const BagTaxCalculator = () => {
    const tiers = [
        { id: 1, label: "1 vac", sub: "Solo or owner-op", vacs: 1 },
        { id: 2, label: "2–4 vacs", sub: "Small crew", vacs: 3 },
        { id: 3, label: "5–10 vacs", sub: "Multi-crew", vacs: 8 },
        { id: 4, label: "10+ vacs", sub: "Fleet / GC", vacs: 12 },
    ];
    // Pre-select a tier from the ?vacs=N URL param (Google Ads keyword targeting).
    const tierFromVacs = (n) => {
        if (!n || Number.isNaN(n)) return 2;
        if (n <= 1) return 1;
        if (n <= 4) return 2;
        if (n <= 10) return 3;
        return 4;
    };
    const [active, setActive] = useState(() =>
        tierFromVacs(
            parseInt(
                new URLSearchParams(window.location.search).get("vacs"),
                10
            )
        )
    );
    const vacs = tiers.find((t) => t.id === active)?.vacs ?? 3;

    const oneYear = vacs * ANNUAL_BAG_COST_PER_VAC;
    const fiveYear = oneYear * 5;
    const pbTotal = vacs * PRICE_PER_UNIT;
    const savings = fiveYear - pbTotal;

    return (
        <section
            id="savings"
            className="relative py-10 lg:py-14 bg-[var(--pb-cream)] overflow-hidden border-y border-[var(--pb-ink)]/10"
            data-testid="ads-savings"
        >
            <div
                className="absolute inset-0 opacity-[0.18] pointer-events-none"
                style={{
                    backgroundImage:
                        "linear-gradient(var(--pb-blue-bright) 1px, transparent 1px), linear-gradient(90deg, var(--pb-blue-bright) 1px, transparent 1px)",
                    backgroundSize: "40px 40px",
                }}
            />
            <div className="max-w-[1200px] mx-auto px-5 lg:px-10 relative">
                <Reveal>
                    <div className="text-center mb-8 lg:mb-10">
                        <span className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.28em] uppercase text-[var(--pb-blue-bright)] bg-[var(--pb-ink)] px-3 py-1.5">
                            ◢ The bag tax
                        </span>
                        <h2 className="font-display mt-5 text-3xl sm:text-4xl lg:text-5xl text-[var(--pb-ink)] leading-[0.95] max-w-4xl mx-auto">
                            Every week you wait{" "}
                            <span className="font-display-italic text-[var(--pb-blue-bright)]">
                                costs you
                            </span>{" "}
                            real money.
                        </h2>
                        <p className="mt-4 text-base lg:text-lg text-[var(--pb-grey-2)] max-w-2xl mx-auto">
                            Run the math on your own crew. We&apos;ll show you what
                            disposable bags cost over five years vs. one Pak
                            Buddy per machine.
                        </p>
                    </div>
                </Reveal>

                <Reveal delay={150}>
                    <div className="font-mono text-[10px] tracking-[0.25em] text-[var(--pb-ink)] uppercase mb-3">
                        ◢ Your crew
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                        {tiers.map((t) => {
                            const isActive = active === t.id;
                            return (
                                <button
                                    key={t.id}
                                    onClick={() => setActive(t.id)}
                                    data-testid={`tier-${t.id}`}
                                    className={`text-left p-4 border-2 transition-all ${
                                        isActive
                                            ? "bg-[var(--pb-ink)] border-[var(--pb-ink)] text-[var(--pb-cream)] shadow-[4px_4px_0_0_var(--pb-blue-bright)]"
                                            : "bg-white border-[var(--pb-ink)]/15 text-[var(--pb-ink)] hover:border-[var(--pb-ink)]"
                                    }`}
                                >
                                    <div
                                        className={`font-block text-lg tracking-tight ${
                                            isActive ? "text-white" : "text-[var(--pb-ink)]"
                                        }`}
                                    >
                                        {t.label}
                                    </div>
                                    <div
                                        className={`mt-1 font-mono text-[10px] tracking-[0.18em] uppercase ${
                                            isActive
                                                ? "text-white/70"
                                                : "text-[var(--pb-grey-2)]"
                                        }`}
                                    >
                                        {t.sub}
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </Reveal>

                <Reveal delay={250}>
                    <div className="bg-white border-2 border-[var(--pb-ink)] p-5 lg:p-7 shadow-[6px_6px_0_0_var(--pb-blue-bright)]">
                        <div className="flex items-center justify-between mb-4">
                            <span className="font-mono text-[10px] tracking-[0.25em] text-[var(--pb-grey-2)] uppercase">
                                {vacs} machine{vacs === 1 ? "" : "s"} running
                            </span>
                            <span className="font-mono text-[10px] tracking-[0.25em] text-[var(--pb-blue-bright)] uppercase">
                                Real math
                            </span>
                        </div>
                        <div className="space-y-0.5">
                            <Row
                                label="Disposable bags — 1 year"
                                value={fmtMoney(oneYear)}
                                tone="bad"
                                light
                            />
                            <Row
                                label="Disposable bags — 5 years"
                                value={fmtMoney(fiveYear)}
                                tone="bad"
                                bold
                                light
                            />
                            <Row
                                label={`Pak Buddy — total (5 years, ${vacs} × ${fmtMoney(
                                    PRICE_PER_UNIT
                                )})`}
                                value={fmtMoney(pbTotal)}
                                tone="good"
                                light
                            />
                            <div className="h-px bg-[var(--pb-ink)]/15 my-2" />
                            <Row
                                label="5-year savings"
                                value={fmtMoney(savings)}
                                tone="hero"
                                bold
                                light
                            />
                        </div>
                        <div className="mt-5 flex flex-col sm:flex-row items-center justify-between gap-4">
                            <p className="font-mono text-[10px] tracking-[0.2em] text-[var(--pb-grey-2)] uppercase max-w-md">
                                Estimate based on field data: avg crew burns
                                ~$1,000/vac/year on disposable bags. Pak Buddy
                                at {fmtMoney(PRICE_PER_UNIT)}/vac, one-time, no
                                replacement filters required.
                            </p>
                            <CTAPrimary testId="savings-cta" qty={vacs}>
                                Equip my {vacs} vac{vacs === 1 ? "" : "s"} now
                            </CTAPrimary>
                        </div>
                    </div>
                </Reveal>
            </div>
        </section>
    );
};

const Row = ({ label, value, tone, bold, light = false }) => {
    const valueColor =
        tone === "hero"
            ? "text-[var(--pb-blue-bright)]"
            : tone === "good"
                ? light
                    ? "text-[var(--pb-ink)]"
                    : "text-white"
                : "text-red-500";
    const labelColor = light ? "text-[var(--pb-ink)]" : "text-[var(--pb-cream)]";
    return (
        <div className="flex items-baseline justify-between py-2">
            <span
                className={`${labelColor} ${
                    bold ? "font-block text-base lg:text-lg" : "text-sm lg:text-base"
                }`}
            >
                {label}
            </span>
            <span
                className={`font-display ${bold ? "text-3xl lg:text-4xl" : "text-xl lg:text-2xl"} ${valueColor} tabular-nums`}
            >
                {value}
            </span>
        </div>
    );
};

/* ---------- 5. VS DISPOSABLE TABLE ---------- */
const VsTable = () => {
    const rows = [
        { feature: "Reusable", pb: true, disp: false },
        { feature: "Stronger suction over time", pb: true, disp: false },
        { feature: "Protects motor", pb: true, disp: false },
        { feature: "Replaces 7½ in.–9 in. bags", pb: true, disp: true, dispNote: "Sized to fit only" },
        { feature: "Recurring weekly cost", pb: false, disp: true, dispBad: true },
        { feature: "Generates landfill waste", pb: false, disp: true, dispBad: true },
        { feature: "One-time purchase", pb: true, disp: false },
    ];

    return (
        <section
            id="vs"
            className="relative py-10 lg:py-14 bg-[var(--pb-ink)] overflow-hidden"
            data-testid="ads-vs"
        >
            <div className="max-w-[1100px] mx-auto px-5 lg:px-10">
                <Reveal>
                    <div className="text-center mb-12">
                        <span className="eyebrow inline-flex">Head to head</span>
                        <h2 className="font-display mt-6 text-4xl sm:text-5xl lg:text-6xl text-white leading-[0.95]">
                            Pak Buddy{" "}
                            <span className="font-display-italic text-[var(--pb-blue-bright)]">
                                vs.
                            </span>{" "}
                            disposable bags.
                        </h2>
                    </div>
                </Reveal>
                <Reveal delay={150}>
                    <div className="overflow-x-auto border border-white/10">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-[var(--pb-ink-2)]">
                                    <th className="font-mono text-[11px] tracking-[0.22em] text-[var(--pb-grey)] uppercase px-5 py-4 w-1/2">
                                        Feature
                                    </th>
                                    <th className="font-block text-sm text-white uppercase tracking-wider px-5 py-4 bg-[var(--pb-blue)]/15 border-l border-[var(--pb-blue-bright)]/40">
                                        Pak Buddy
                                    </th>
                                    <th className="font-block text-sm text-red-300 uppercase tracking-wider px-5 py-4 border-l border-white/10">
                                        Disposable Bags
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {rows.map((r, i) => (
                                    <tr
                                        key={i}
                                        className="border-t border-white/10"
                                        data-testid={`vs-row-${i}`}
                                    >
                                        <td className="px-5 py-4 text-[var(--pb-cream)]">
                                            {r.feature}
                                        </td>
                                        <td className="px-5 py-4 bg-[var(--pb-blue)]/5 border-l border-[var(--pb-blue-bright)]/30">
                                            {r.pb ? (
                                                <CheckCircle2 className="w-5 h-5 text-[var(--pb-blue-bright)]" />
                                            ) : (
                                                <XCircle className="w-5 h-5 text-red-400/70" />
                                            )}
                                        </td>
                                        <td className="px-5 py-4 border-l border-white/10">
                                            <div className="flex items-center gap-2">
                                                {r.disp ? (
                                                    r.dispBad ? (
                                                        <XCircle className="w-5 h-5 text-red-400" />
                                                    ) : (
                                                        <CheckCircle2 className="w-5 h-5 text-[var(--pb-grey-2)]" />
                                                    )
                                                ) : (
                                                    <XCircle className="w-5 h-5 text-red-400/70" />
                                                )}
                                                {r.dispNote && (
                                                    <span className="text-xs text-[var(--pb-grey)]">
                                                        {r.dispNote}
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Reveal>
            </div>
        </section>
    );
};

/* ---------- 6. TESTIMONIALS — Pak Buddy main-site style ---------- */
const Testimonials = () => {
    const quotes = [
        {
            q: "It feels like a completely different machine.",
            role: "Job-site contractor",
        },
        {
            q: "The suction boost is insane — it sticks to the floor.",
            role: "Cleaning crew lead",
        },
        {
            q: "Guys are finishing jobs faster because Pak Buddy doesn't lose power.",
            role: "Operations manager",
        },
        {
            q: "We are saving hundreds of dollars with Pak Buddy!",
            role: "Small business owner",
        },
    ];
    return (
        <section
            className="relative py-10 lg:py-14 bg-[var(--pb-ink-2)] overflow-hidden border-y border-white/10"
            data-testid="ads-testimonials"
        >
            <div className="max-w-[1200px] mx-auto px-5 lg:px-10">
                <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-end mb-8 lg:mb-10">
                    <div className="lg:col-span-7">
                        <Reveal>
                            <span className="eyebrow">§ 05 — Field reports</span>
                        </Reveal>
                        <Reveal delay={120}>
                            <h2 className="font-display mt-5 text-3xl sm:text-4xl lg:text-5xl text-white leading-[0.95]">
                                Contractors are already{" "}
                                <span className="font-display-italic text-[var(--pb-blue-bright)]">
                                    making
                                </span>{" "}
                                the switch to Pak Buddy.
                            </h2>
                        </Reveal>
                    </div>
                    <div className="lg:col-span-5">
                        <Reveal delay={240}>
                            <p className="text-base lg:text-lg text-[var(--pb-grey)] leading-relaxed">
                                Once crews try Pak Buddy, they don&apos;t go back to
                                disposable bags. Here&apos;s what they&apos;re saying
                                on the job.
                            </p>
                        </Reveal>
                    </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4 lg:gap-5">
                    {quotes.map((t, i) => (
                        <Reveal key={i} delay={i * 100}>
                            <figure
                                className="relative p-7 lg:p-9 bg-[var(--pb-ink)] border border-white/10 hover:border-[var(--pb-blue-bright)]/60 transition-colors h-full flex flex-col"
                                data-testid={`testimonial-${i}`}
                            >
                                <span
                                    aria-hidden="true"
                                    className="font-display absolute top-3 left-5 text-7xl lg:text-8xl leading-none text-[var(--pb-blue)]/70 select-none"
                                >
                                    &ldquo;
                                </span>
                                <blockquote className="relative font-display text-xl lg:text-2xl text-white leading-snug pt-10 flex-1">
                                    {t.q}
                                </blockquote>
                                <figcaption className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between">
                                    <span className="font-mono text-[10px] lg:text-xs tracking-[0.22em] text-[var(--pb-blue-bright)] uppercase">
                                        {t.role}
                                    </span>
                                    <span className="flex gap-0.5">
                                        {[0, 1, 2, 3, 4].map((s) => (
                                            <Star
                                                key={s}
                                                className="w-3.5 h-3.5 fill-[var(--pb-blue-bright)] text-[var(--pb-blue-bright)]"
                                            />
                                        ))}
                                    </span>
                                </figcaption>
                            </figure>
                        </Reveal>
                    ))}
                </div>

                <Reveal delay={500}>
                    <div className="mt-10 text-center">
                        <p className="font-display-italic text-xl lg:text-2xl text-[var(--pb-grey)] max-w-3xl mx-auto">
                            Once crews switch to Pak Buddy, they don&apos;t go back.
                        </p>
                    </div>
                </Reveal>
            </div>
        </section>
    );
};

/* ---------- 7. TRUST BAR (4-col guarantees) ---------- */
const TrustBar = () => {
    const tiles = [
        {
            icon: <CheckCircle2 className="w-6 h-6" />,
            head: "No filter required",
            body: "Pak Buddy can be run without the inner cloth filter — one less consumable to buy.",
        },
        {
            icon: <Truck className="w-6 h-6" />,
            head: "Free US shipping",
            body: "Ships from US. No surprise fees at checkout.",
        },
        {
            icon: <ShieldCheck className="w-6 h-6" />,
            head: "US patented",
            body: "Real engineering, not a knockoff bag.",
        },
        {
            icon: <Lock className="w-6 h-6" />,
            head: "Secure checkout",
            body: "256-bit SSL via The Floor Lord. Cards & PayPal.",
        },
    ];
    return (
        <section
            className="py-14 lg:py-16 bg-[var(--pb-ink)]"
            data-testid="ads-trust"
        >
            <div className="max-w-[1200px] mx-auto px-5 lg:px-10 grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-8">
                {tiles.map((t, i) => (
                    <Reveal key={i} delay={i * 80}>
                        <div className="flex flex-col gap-3">
                            <span className="text-[var(--pb-blue-bright)]">
                                {t.icon}
                            </span>
                            <div className="font-block text-base text-white">
                                {t.head}
                            </div>
                            <p className="text-sm text-[var(--pb-grey)] leading-relaxed">
                                {t.body}
                            </p>
                        </div>
                    </Reveal>
                ))}
            </div>
        </section>
    );
};

/* ---------- 8. CREW PRICING FORM ---------- */
const CrewPricing = () => {
    const [form, setForm] = useState({
        name: "",
        email: "",
        phone: "",
        crews: "",
        vacs: "",
        website: "", // honeypot
    });
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const submit = async (e) => {
        e.preventDefault();
        if (!form.name.trim() || !form.email.trim()) {
            toast.error("We need your name and email to reply.");
            return;
        }
        setSubmitting(true);
        try {
            const payload = {
                name: form.name,
                email: form.email,
                company: form.phone || undefined,
                crews: form.crews || undefined,
                message: [form.vacs && `Vacs: ${form.vacs}`, "Source: /ads"]
                    .filter(Boolean)
                    .join(" · "),
                website: form.website,
            };
            await axios.post(`${API}/fleet-inquiry`, payload);
            setSubmitted(true);
            // Google Ads conversion — fire once per successful submission.
            if (
                typeof window !== "undefined" &&
                typeof window.gtag === "function"
            ) {
                window.gtag("event", "conversion", {
                    send_to: "AW-1058129782/-oC7CPfis8EcEPaOx_gD",
                    value: 1.0,
                    currency: "USD",
                });
            }
            // Meta Pixel Lead event — fire once per successful submission.
            if (
                typeof window !== "undefined" &&
                typeof window.fbq === "function"
            ) {
                window.fbq("track", "Lead", {
                    content_name: "Pak Buddy Fleet Inquiry",
                });
            }
            toast.success(
                "Thanks — a real human will reply within one business day."
            );
            setForm({
                name: "",
                email: "",
                phone: "",
                crews: "",
                vacs: "",
                website: "",
            });
        } catch (err) {
            const msg =
                err?.response?.data?.detail?.[0]?.msg ||
                err?.response?.data?.detail ||
                "Something went wrong. Please try again.";
            toast.error(typeof msg === "string" ? msg : "Submission failed.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <section
            id="crew"
            className="relative py-10 lg:py-14 bg-[var(--pb-ink-2)] overflow-hidden border-y border-white/10"
            data-testid="ads-crew"
        >
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-[var(--pb-blue-deep)]/15 blur-[140px] pointer-events-none" />
            <div className="max-w-[1100px] mx-auto px-5 lg:px-10 relative">
                <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
                    <Reveal className="lg:col-span-5">
                        <span className="eyebrow">
                            Step 2 · Crew pricing
                        </span>
                        <h2 className="font-display mt-6 text-4xl sm:text-5xl lg:text-6xl text-white leading-[0.95]">
                            Get your crew{" "}
                            <span className="font-display-italic text-[var(--pb-blue-bright)]">
                                set up.
                            </span>
                        </h2>
                        <p className="mt-6 text-lg text-[var(--pb-grey)] leading-relaxed max-w-md">
                            Tell us what you run and we&apos;ll come back with crew
                            pricing within one business day. A real human
                            replies — no call center, no spam.
                        </p>
                        <div className="mt-8 flex items-center gap-3 p-4 border border-[var(--pb-blue-bright)]/30 bg-[var(--pb-blue)]/5">
                            <Lock className="w-5 h-5 text-[var(--pb-blue-bright)] shrink-0" />
                            <span className="font-mono text-[10px] tracking-[0.22em] text-[var(--pb-grey)] uppercase">
                                One business day reply · we never share your info
                            </span>
                        </div>
                    </Reveal>

                    <Reveal delay={150} className="lg:col-span-7 w-full">
                        {submitted ? (
                            <div
                                className="p-10 lg:p-14 border border-[var(--pb-blue-bright)]/40 bg-[var(--pb-ink)] text-center"
                                data-testid="crew-success"
                            >
                                <CheckCircle2 className="w-12 h-12 text-[var(--pb-blue-bright)] mx-auto" />
                                <h3 className="mt-5 font-display text-3xl lg:text-4xl text-white">
                                    Got it.
                                </h3>
                                <p className="mt-3 text-[var(--pb-grey)]">
                                    A real human will reply within one business day.
                                </p>
                                <button
                                    onClick={() => setSubmitted(false)}
                                    className="mt-7 pb-btn-ghost"
                                    data-testid="crew-reset"
                                >
                                    Send another inquiry
                                </button>
                            </div>
                        ) : (
                            <form
                                onSubmit={submit}
                                className="relative p-7 lg:p-10 border border-white/10 bg-[var(--pb-ink)] space-y-5"
                                data-testid="crew-form"
                            >
                                <div className="grid sm:grid-cols-2 gap-5">
                                    <F
                                        label="Name"
                                        required
                                        value={form.name}
                                        onChange={(v) => setForm({ ...form, name: v })}
                                        testId="crew-name"
                                    />
                                    <F
                                        label="Email"
                                        type="email"
                                        required
                                        value={form.email}
                                        onChange={(v) => setForm({ ...form, email: v })}
                                        testId="crew-email"
                                    />
                                </div>
                                <F
                                    label="Phone (optional)"
                                    type="tel"
                                    value={form.phone}
                                    onChange={(v) => setForm({ ...form, phone: v })}
                                    testId="crew-phone"
                                />
                                <div className="grid sm:grid-cols-2 gap-5">
                                    <Select
                                        label="How many crews?"
                                        value={form.crews}
                                        onChange={(v) =>
                                            setForm({ ...form, crews: v })
                                        }
                                        options={[
                                            "1 crew",
                                            "2–4 crews",
                                            "5–9 crews",
                                            "10+ crews",
                                        ]}
                                        testId="crew-crews"
                                    />
                                    <Select
                                        label="How many backpack vacuums?"
                                        value={form.vacs}
                                        onChange={(v) =>
                                            setForm({ ...form, vacs: v })
                                        }
                                        options={[
                                            "1 machine",
                                            "2–4 machines",
                                            "5–10 machines",
                                            "10+ machines",
                                        ]}
                                        testId="crew-vacs"
                                    />
                                </div>

                                {/* Honeypot */}
                                <div
                                    aria-hidden="true"
                                    style={{
                                        position: "absolute",
                                        left: "-10000px",
                                        top: "auto",
                                        width: "1px",
                                        height: "1px",
                                        overflow: "hidden",
                                    }}
                                >
                                    <label>
                                        Website
                                        <input
                                            type="text"
                                            name="website"
                                            tabIndex={-1}
                                            autoComplete="off"
                                            value={form.website}
                                            onChange={(e) =>
                                                setForm({
                                                    ...form,
                                                    website: e.target.value,
                                                })
                                            }
                                        />
                                    </label>
                                </div>

                                <button
                                    type="submit"
                                    className="pb-btn w-full justify-center"
                                    disabled={submitting}
                                    data-testid="crew-submit"
                                >
                                    <span>
                                        {submitting
                                            ? "Sending…"
                                            : "Send me crew pricing"}
                                    </span>
                                    <Send className="w-5 h-5" strokeWidth={2.5} />
                                </button>
                                <p className="font-mono text-[9px] tracking-[0.22em] text-[var(--pb-grey-2)] uppercase">
                                    By submitting, you agree to be contacted about Pak Buddy.
                                </p>
                            </form>
                        )}
                    </Reveal>
                </div>
            </div>
        </section>
    );
};

const F = ({ label, type = "text", value, onChange, required, testId }) => (
    <label className="block">
        <span className="font-mono text-[10px] tracking-[0.22em] text-[var(--pb-blue-bright)] uppercase block mb-2">
            {label}
            {required ? " *" : ""}
        </span>
        <input
            type={type}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            required={required}
            className="w-full bg-[var(--pb-ink-2)] border border-white/15 px-4 py-3 text-white placeholder:text-[var(--pb-grey-2)] focus:outline-none focus:border-[var(--pb-blue-bright)] transition"
            data-testid={testId}
        />
    </label>
);

const Select = ({ label, value, onChange, options, testId }) => (
    <label className="block">
        <span className="font-mono text-[10px] tracking-[0.22em] text-[var(--pb-blue-bright)] uppercase block mb-2">
            {label}
        </span>
        <select
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-full bg-[var(--pb-ink-2)] border border-white/15 px-4 py-3 text-white focus:outline-none focus:border-[var(--pb-blue-bright)] transition"
            data-testid={testId}
        >
            <option value="">Select</option>
            {options.map((o) => (
                <option key={o} value={o}>
                    {o}
                </option>
            ))}
        </select>
    </label>
);

/* ---------- 9. FAQ ---------- */
const FAQ = () => {
    const items = [
        {
            q: "Will it fit my backpack vacuum?",
            a: "Pak Buddy replaces 7½ in. to 9 in. disposable bags used in commercial, industrial, and cordless backpack vacuums. If you're outfitting a fleet, use the crew-pricing form above and we'll confirm fit for your exact machine before you order.",
        },
        {
            q: "Is it actually reusable?",
            a: "Yes — fully reusable. Empty the debris on the job, give it a shake, and it's ready for the next run. Built with durable, high-flow material designed for repeated commercial job-site use.",
        },
        {
            q: "Does Pak Buddy work for fine dust and drywall debris?",
            a: "Yes. The patented 2-chamber design separates heavier debris and fines into the outer chamber before air ever reaches your filter — so fine dust loads (drywall, concrete, restoration cleanup) don't choke your suction.",
        },
        {
            q: "Do I have to use the inner filter?",
            a: "No — Pak Buddy is engineered so the outer chamber alone separates heavy debris from airflow. You can run it with the inner filter for the cleanest output, or without it for fast emptying and one fewer consumable to keep on the truck.",
        },
    ];
    return (
        <section
            className="relative py-10 lg:py-14 bg-[var(--pb-cream)] overflow-hidden border-y border-[var(--pb-ink)]/10"
            data-testid="ads-faq"
        >
            <div className="max-w-[900px] mx-auto px-5 lg:px-10">
                <Reveal>
                    <div className="text-center mb-8">
                        <span className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.28em] uppercase text-[var(--pb-blue-bright)] bg-[var(--pb-ink)] px-3 py-1.5">
                            ◢ Common questions
                        </span>
                        <h2 className="font-display mt-5 text-3xl sm:text-4xl lg:text-5xl text-[var(--pb-ink)] leading-[0.95]">
                            Before you{" "}
                            <span className="font-display-italic text-[var(--pb-blue-bright)]">
                                order.
                            </span>
                        </h2>
                    </div>
                </Reveal>
                <Reveal delay={100}>
                    <Accordion
                        type="single"
                        collapsible
                        className="w-full divide-y divide-[var(--pb-ink)]/15 border-t border-b border-[var(--pb-ink)]/15"
                    >
                        {items.map((it, i) => (
                            <AccordionItem
                                key={i}
                                value={`item-${i}`}
                                className="border-b-0"
                                data-testid={`faq-item-${i}`}
                            >
                                <AccordionTrigger className="py-4 text-left font-display text-lg lg:text-xl text-[var(--pb-ink)] hover:text-[var(--pb-blue-bright)] hover:no-underline">
                                    {it.q}
                                </AccordionTrigger>
                                <AccordionContent className="pb-4 text-base text-[var(--pb-grey-2)] leading-relaxed">
                                    {it.a}
                                </AccordionContent>
                            </AccordionItem>
                        ))}
                    </Accordion>
                </Reveal>
            </div>
        </section>
    );
};

/* ---------- 10. FINAL CTA ---------- */
const FinalCTA = () => (
    <section
        className="relative py-12 lg:py-16 overflow-hidden grain"
        data-testid="ads-final-cta"
        style={{
            background:
                "radial-gradient(ellipse at center, var(--pb-ink-3) 0%, var(--pb-ink) 70%)",
        }}
    >
        <div className="absolute inset-0 blueprint-grid opacity-30 pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full bg-[var(--pb-blue)]/15 blur-[140px] pointer-events-none" />
        <div className="max-w-[1100px] mx-auto px-5 lg:px-10 relative text-center">
            <Reveal>
                <h2 className="font-display text-5xl sm:text-6xl lg:text-8xl text-white leading-[0.9]">
                    Stop paying the{" "}
                    <span className="font-display-italic text-[var(--pb-blue-bright)]">
                        bag tax.
                    </span>{" "}
                    Today.
                </h2>
            </Reveal>
            <Reveal delay={150}>
                <p className="mt-8 text-lg lg:text-xl text-[var(--pb-grey)] max-w-2xl mx-auto">
                    One reusable bag per vac. Stronger suction. Longer motor life.
                    Free shipping. Works with or without the inner filter.
                </p>
            </Reveal>
            <Reveal delay={300}>
                <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
                    <CTAPrimary testId="final-cta">Order Pak Buddy</CTAPrimary>
                    <a href="#crew" className="pb-btn-ghost">
                        Crew pricing
                        <ArrowRight className="w-4 h-4" />
                    </a>
                </div>
                <p className="mt-6 font-mono text-[10px] tracking-[0.22em] text-[var(--pb-grey)] uppercase">
                    Most crews order one per machine. Bulk pricing for 5+ — ask.
                </p>
            </Reveal>
        </div>
    </section>
);

/* ---------- Footer (slim) ---------- */
const Footer = () => (
    <footer
        className="bg-[var(--pb-ink-2)] border-t border-white/10 py-10"
        data-testid="ads-footer"
    >
        <div className="max-w-[1200px] mx-auto px-5 lg:px-10 flex flex-col sm:flex-row items-center justify-between gap-5">
            <div className="flex items-center gap-3">
                <img
                    src={FLOOR_LORD_LOGO}
                    alt="The Floor Lord"
                    className="w-8 h-8 object-contain"
                />
                <div className="font-mono text-[10px] tracking-[0.22em] text-[var(--pb-grey-2)] uppercase">
                    Pak Buddy™ · Created by The Floor Lord
                </div>
            </div>
            <div className="flex items-center gap-5 font-mono text-[10px] tracking-[0.22em] uppercase text-[var(--pb-grey)]">
                <a
                    href="/"
                    className="hover:text-[var(--pb-blue-bright)] transition"
                >
                    Home
                </a>
                <a
                    href="/blog"
                    className="hover:text-[var(--pb-blue-bright)] transition"
                >
                    Blog
                </a>
            </div>
        </div>
    </footer>
);

/* ---------- PAGE ---------- */
export default function AdsPage() {
    useEffect(() => {
        document.title =
            "Pak Buddy™ — Reusable Backpack Vacuum Bag · Stop the Bag Tax | Order Today";
    }, []);
    return (
        <div className="min-h-screen bg-[var(--pb-ink)] text-[var(--pb-cream)]">
            <Toaster
                theme="dark"
                position="top-center"
                toastOptions={{
                    style: {
                        background: "var(--pb-ink-2)",
                        border: "1px solid rgba(69,164,255,0.4)",
                        color: "var(--pb-cream)",
                    },
                }}
            />
            <AdsNav />
            <main>
                <Hero />
                <HowItWorks />
                <WhySwitch />
                <BagTaxCalculator />
                <VsTable />
                <Testimonials />
                <TrustBar />
                <CrewPricing />
                <FAQ />
                <FinalCTA />
            </main>
            <Footer />
        </div>
    );
}
