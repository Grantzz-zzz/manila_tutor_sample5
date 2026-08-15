import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  Menu, X, ChevronRight, ChevronLeft, Check, Star, Clock, Calendar as CalendarIcon,
  MapPin, Mail, Phone, Instagram, Facebook, ArrowRight, ArrowUpRight, BookOpen,
  GraduationCap, MessageCircle, CreditCard, ShieldCheck, Quote, Sparkles
} from "lucide-react";

/* ============================================================
   TOKENS
   ============================================================ */
const C = { cream: "#FAF6EE", ink: "#1B2A4A", coral: "#FF4D6D", citron: "#FFC857" };
const F = {
  display: { fontFamily: "'Fraunces', ui-serif, Georgia, serif" },
  body: { fontFamily: "'Space Grotesk', ui-sans-serif, system-ui, sans-serif" },
  mono: { fontFamily: "'IBM Plex Mono', ui-monospace, monospace" },
};

const LEVELS = {
  A1: { bg: C.citron, fg: C.ink, label: "A1 · Starter" },
  A2: { bg: C.citron, fg: C.ink, label: "A2 · Elementary" },
  B1: { bg: C.coral, fg: C.cream, label: "B1 · Intermediate" },
  B2: { bg: C.coral, fg: C.cream, label: "B2 · Upper-Intermediate" },
  C1: { bg: C.ink, fg: C.cream, label: "C1 · Advanced" },
  C2: { bg: C.ink, fg: C.cream, label: "C2 · Mastery" },
};

function img(seed, w, h) {
  return `https://picsum.photos/seed/${seed}/${w}/${h}`;
}

/* ============================================================
   FONT / GLOBAL STYLE INJECTION
   ============================================================ */
function GlobalStyle() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;0,9..144,700;1,9..144,500&family=Space+Grotesk:wght@400;500;600;700&family=IBM+Plex+Mono:wght@500;600&display=swap');
      * { scroll-behavior: smooth; }
      body { background:${C.cream}; }
      .focus-ring:focus-visible { outline: 3px solid ${C.coral}; outline-offset: 3px; border-radius: 4px; }
      ::selection { background:${C.citron}; color:${C.ink}; }
      @media (prefers-reduced-motion: reduce) {
        *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; }
      }
    `}</style>
  );
}

/* ============================================================
   DATA
   ============================================================ */
const COURSES = [
  { id: "conv-a1", title: "Café Conversation Starter", level: "A1", format: "Group · 6 seats", price: "₱2,800/mo", blurb: "Order food, small-talk with your barista, survive your first Duolingo-doesn't-cut-it moment.", img: img("course1", 640, 480) },
  { id: "conv-a2", title: "Everyday French", level: "A2", format: "Group · 6 seats", price: "₱3,200/mo", blurb: "Past tense, present tense, and enough vocabulary to text a French friend without panicking.", img: img("course2", 640, 480) },
  { id: "conv-b1", title: "Real Conversation, No Textbook Voice", level: "B1", format: "1:1 or Group", price: "₱3,800/mo", blurb: "Opinions, arguments, jokes. This is where French stops sounding like homework.", img: img("course3", 640, 480) },
  { id: "conv-b2", title: "Fluency Lab", level: "B2", format: "1:1", price: "₱4,600/mo", blurb: "Debate, negotiate, present — built for people who need French to actually do something.", img: img("course4", 640, 480) },
  { id: "tef-b2", title: "TEF Canada Intensive", level: "B2", format: "1:1", price: "₱6,500/mo", blurb: "Built around the exact TEF sections — Expression Orale, Écrite, Compréhension — with weekly mocks.", img: img("course5", 640, 480) },
  { id: "delf-c1", title: "DELF C1 Mastery", level: "C1", format: "1:1", price: "₱7,200/mo", blurb: "For students applying to French universities. Essay structure, oral defense, the works.", img: img("course6", 640, 480) },
];

const EXAMS = [
  {
    code: "TEF",
    name: "Test d'Évaluation de Français",
    forWhat: "Canada immigration (Express Entry, PR), Quebec applications, and some work visas.",
    sections: [
      { name: "Compréhension Orale", level: "B1–C1" },
      { name: "Compréhension Écrite", level: "B1–C1" },
      { name: "Expression Orale", level: "B1–C2" },
      { name: "Expression Écrite", level: "B1–C2" },
    ],
  },
  {
    code: "TCF",
    name: "Test de Connaissance du Français",
    forWtaht: "",
    forWhat: "Canada immigration, French naturalization, and university admission in France.",
    sections: [
      { name: "Compréhension Orale", level: "A1–C2" },
      { name: "Compréhension Écrite", level: "A1–C2" },
      { name: "Expression Orale", level: "A1–C2" },
      { name: "Expression Écrite", level: "A1–C2" },
    ],
  },
  {
    code: "DELF",
    name: "Diplôme d'Études en Langue Française",
    forWhat: "University admission, permanent residency proof, and a certificate that never expires.",
    sections: [
      { name: "A1 / A2 Diploma", level: "A1–A2" },
      { name: "B1 / B2 Diploma", level: "B1–B2" },
      { name: "(DALF C1 / C2)", level: "C1–C2" },
    ],
  },
];

const FAQS = [
  { q: "Which exam do I actually need?", a: "If you're applying for Canadian PR through Express Entry, it's almost always the TEF or TCF. If you're applying to a French university or want a certificate that never expires, it's DELF/DALF. Book a free 15-minute call and we'll tell you straight — no upsell." },
  { q: "How long does exam prep take?", a: "Most students starting from B1 need 8–12 weeks of focused prep to feel ready for TEF B2. Starting from A2, budget 4–6 months of steady classes first." },
  { q: "Can I take a trial class first?", a: "Yes — every new student gets one ₱500 trial class before committing to a package." },
];

const TESTIMONIALS = [
  { name: "Andrea R.", goal: "Passed TEF for Canada PR", quote: "I went from freezing up in the oral exam to actually enjoying it. Six months, one clear plan, done.", img: img("t1", 200, 200) },
  { name: "Marco D.", goal: "DELF B2 for university in Lyon", quote: "The mock exams were harder than the real thing on purpose. Walked in calm.", img: img("t2", 200, 200) },
  { name: "Julienne T.", goal: "Conversational fluency", quote: "I just wanted to stop translating in my head. Three months in, I dream in French sentences now.", img: img("t3", 200, 200) },
  { name: "Paolo S.", goal: "TCF for Quebec application", quote: "Structured, no fluff, and my tutor actually tracked my weak points week to week.", img: img("t4", 200, 200) },
  { name: "Bea L.", goal: "A1 to B1 in 5 months", quote: "Came in knowing 'bonjour.' Left able to argue about food with a Parisian. Worth it.", img: img("t5", 200, 200) },
];

const BLOG_POSTS = [
  { id: "textbook-voice", title: "5 Phrases to Sound Less Like a Textbook", excerpt: "Drop 'je voudrais' for these five phrases and sound like you actually live here.", readTime: "4 min", tag: "Conversation", img: img("b1", 640, 400) },
  { id: "tef-oral", title: "What Actually Happens in the TEF Expression Orale", excerpt: "A section-by-section breakdown of the exam nobody explains properly.", readTime: "7 min", tag: "TEF", img: img("b2", 640, 400) },
  { id: "false-friends", title: "8 French Words That Lie to Your English Brain", excerpt: "'Actuellement' does not mean 'actually.' Save yourself the embarrassment.", readTime: "5 min", tag: "Vocabulary", img: img("b3", 640, 400) },
  { id: "delf-essay", title: "The DELF Essay Structure Examiners Actually Reward", excerpt: "Forget the five-paragraph essay. Here's the format French examiners are trained to look for.", readTime: "6 min", tag: "DELF", img: img("b4", 640, 400) },
];

const BLOG_ARTICLE = {
  id: "textbook-voice",
  title: "5 Phrases to Sound Less Like a Textbook",
  hero: img("b1", 1200, 600),
  readTime: "4 min",
  body: [
    "Every French learner hits the same wall: you know the grammar, you've drilled the verb tables, and you still sound like you're reading off a phrasebook. That's because most courses teach you correct French before they teach you real French — and those are not always the same thing.",
    "Here are five swaps that instantly move you from 'clearly a student' to 'clearly fluent,' pulled straight from what our tutors correct most often in 1:1 sessions.",
    "1. Swap 'Je voudrais' for 'Je vais prendre.' Both mean roughly 'I'll have,' but the second is what people actually say when ordering. 'Je voudrais' isn't wrong — it's just formal, the way 'I would like to request' sounds formal in English.",
    "2. Swap 'Comment allez-vous?' for 'Ça va?' — unless you're speaking to your boss's boss. The formal version is correct, textbook-perfect, and instantly marks you as someone who learned French from a book instead of a person.",
    "3. Use 'du coup' the way French speakers use 'so' or 'anyway.' It doesn't translate cleanly, and that's exactly why using it correctly signals real fluency — you can't fake filler words.",
    "4. Stop translating 'actually' as 'actuellement.' It means 'currently.' The word you want is 'en fait.' This is the single most common false-friend mistake we correct.",
    "5. Replace 'Je suis d'accord' with a simple 'Carrément' or 'Grave' when you agree casually with a friend. Save 'je suis d'accord' for meetings.",
    "None of this is about abandoning correct grammar — it's about layering in the register French speakers actually use day to day. That layering is exactly what we drill in our Conversation Lab courses, because a textbook can teach you the rules, but it can't teach you the room.",
  ],
};

const PRICING = [
  { title: "Drop-In", price: "₱900", period: "/class", desc: "No commitment. Great for testing a level or catching up after a trip.", features: ["Single 1-hour class", "Any level", "Book anytime"], featured: false },
  { title: "Monthly Group", price: "₱2,800", period: "/mo", desc: "4 group classes a month, small cohort, same classmates.", features: ["4 classes/month", "Max 6 students", "Shared class materials", "Progress check-ins"], featured: true },
  { title: "1:1 Intensive", price: "₱4,600", period: "/mo", desc: "Fully personalized pace — best for exam prep or fast progress.", features: ["4–8 classes/month", "Custom curriculum", "Exam-mapped homework", "Direct tutor messaging"], featured: false },
];

/* ============================================================
   HOOKS / UTILITIES
   ============================================================ */
function useScrollTopOnChange(dep) {
  useEffect(() => { window.scrollTo({ top: 0, behavior: "auto" }); }, [dep]);
}

/* ============================================================
   SHARED COMPONENTS
   ============================================================ */
function LevelTag({ level, size = "md" }) {
  const cfg = LEVELS[level] || LEVELS.A1;
  const pad = size === "sm" ? "px-2 py-0.5 text-[10px]" : "px-3 py-1 text-xs";
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-semibold tracking-wider uppercase ${pad}`}
      style={{ backgroundColor: cfg.bg, color: cfg.fg, ...F.mono }}
    >
      {level}
    </span>
  );
}

function CyclingLevelBadge() {
  const order = ["A1", "A2", "B1", "B2", "C1", "C2"];
  const [i, setI] = useState(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setI((v) => (v + 1) % order.length), 1400);
    return () => clearInterval(t);
  }, [reduce]);
  const level = order[i];
  const cfg = LEVELS[level];
  return (
    <span
      className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold uppercase tracking-wider"
      style={{ backgroundColor: cfg.bg, color: cfg.fg, ...F.mono }}
    >
      <Sparkles size={14} />
      <AnimatePresence mode="wait">
        <motion.span
          key={level}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.25 }}
        >
          Whether you're {level}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function Reveal({ children, delay = 0, y = 24, className = "" }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? {} : { opacity: 0, y }}
      whileInView={reduce ? {} : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

function Eyebrow({ children, dark = false }) {
  return (
    <div
      className="mb-3 text-xs font-semibold uppercase tracking-[0.2em]"
      style={{ ...F.mono, color: dark ? C.citron : C.coral }}
    >
      {children}
    </div>
  );
}

function Button({ children, onClick, variant = "primary", type = "button", className = "", icon = true }) {
  const base = "focus-ring inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-all duration-200";
  const styles = {
    primary: { backgroundColor: C.coral, color: C.cream },
    dark: { backgroundColor: C.ink, color: C.cream },
    light: { backgroundColor: C.cream, color: C.ink },
    outline: { backgroundColor: "transparent", color: "inherit", border: `2px solid currentColor` },
  };
  return (
    <motion.button
      type={type}
      onClick={onClick}
      whileHover={{ y: -2, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={`${base} ${className}`}
      style={{ ...styles[variant], ...F.body }}
    >
      {children}
      {icon && <ArrowRight size={16} />}
    </motion.button>
  );
}

function SectionLabel({ n, total }) {
  return (
    <div className="flex items-center gap-2 text-xs" style={{ ...F.mono, color: C.coral }}>
      <span>{String(n).padStart(2, "0")}</span>
      <span className="opacity-40">/ {String(total).padStart(2, "0")}</span>
    </div>
  );
}

/* ============================================================
   NAVBAR / FOOTER
   ============================================================ */
const NAV_ITEMS = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "courses", label: "Courses" },
  { id: "exam-prep", label: "TEF/TCF/DELF" },
  { id: "pricing", label: "Pricing" },
  { id: "testimonials", label: "Testimonials" },
  { id: "blog", label: "Blog" },
  { id: "contact", label: "Contact" },
];

function Navbar({ page, go }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <header
      className="sticky top-0 z-50 transition-all duration-300"
      style={{
        backgroundColor: scrolled || open ? C.cream : "rgba(250,246,238,0.85)",
        backdropFilter: "blur(8px)",
        borderBottom: scrolled ? `1px solid ${C.ink}22` : "1px solid transparent",
      }}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 md:px-8">
        <button
          onClick={() => { go("home"); setOpen(false); }}
          className="focus-ring flex items-center gap-2"
        >
          <span className="text-xl font-bold tracking-tight" style={{ ...F.display, color: C.ink }}>
            Manila<span style={{ color: C.coral }}>French</span>Tutor
          </span>
        </button>

        <nav className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => go(item.id)}
              className="focus-ring rounded-full px-3 py-2 text-sm font-medium transition-colors"
              style={{
                ...F.body,
                color: page === item.id ? C.coral : C.ink,
              }}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="hidden lg:block">
          <Button onClick={() => go("book")} className="!py-2.5 !px-5 !text-xs">Book a Class</Button>
        </div>

        <button
          className="focus-ring lg:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close menu" : "Open menu"}
          style={{ color: C.ink }}
        >
          {open ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden lg:hidden"
            style={{ backgroundColor: C.cream, borderTop: `1px solid ${C.ink}22` }}
          >
            <div className="flex flex-col gap-1 px-5 py-4">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  onClick={() => { go(item.id); setOpen(false); }}
                  className="focus-ring rounded-lg px-3 py-3 text-left text-base font-medium"
                  style={{ ...F.body, color: page === item.id ? C.coral : C.ink }}
                >
                  {item.label}
                </button>
              ))}
              <div className="mt-2">
                <Button onClick={() => { go("book"); setOpen(false); }} className="w-full justify-center">Book a Class</Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

function Footer({ go }) {
  return (
    <footer style={{ backgroundColor: C.ink, color: C.cream }}>
      <div className="mx-auto max-w-7xl px-5 py-16 md:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="mb-3 text-2xl font-bold" style={{ ...F.display }}>
              Manila<span style={{ color: C.coral }}>French</span>Tutor
            </div>
            <p className="max-w-sm text-sm opacity-70" style={F.body}>
              French lessons for people headed somewhere — Canada, a French university,
              or just a better conversation at dinner.
            </p>
            <div className="mt-5 flex gap-3">
              <a href="#" className="focus-ring rounded-full p-2" style={{ backgroundColor: `${C.cream}15` }} aria-label="Instagram"><Instagram size={18} /></a>
              <a href="#" className="focus-ring rounded-full p-2" style={{ backgroundColor: `${C.cream}15` }} aria-label="Facebook"><Facebook size={18} /></a>
            </div>
          </div>
          <div>
            <div className="mb-4 text-xs font-semibold uppercase tracking-widest opacity-60" style={F.mono}>Explore</div>
            <ul className="space-y-2 text-sm" style={F.body}>
              {["courses", "exam-prep", "pricing", "blog"].map((id) => (
                <li key={id}>
                  <button onClick={() => go(id)} className="focus-ring opacity-80 hover:opacity-100">
                    {NAV_ITEMS.find((n) => n.id === id)?.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <div className="mb-4 text-xs font-semibold uppercase tracking-widest opacity-60" style={F.mono}>Contact</div>
            <ul className="space-y-2 text-sm opacity-80" style={F.body}>
              <li className="flex items-center gap-2"><Mail size={14} /> bonjour@manilafrenchtutor.com</li>
              <li className="flex items-center gap-2"><Phone size={14} /> +63 917 000 1234</li>
              <li className="flex items-center gap-2"><MapPin size={14} /> BGC, Taguig, Metro Manila</li>
            </ul>
          </div>
        </div>
        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t pt-6 text-xs opacity-50 md:flex-row md:items-center" style={{ borderColor: `${C.cream}22`, ...F.mono }}>
          <span>© 2026 ManilaFrenchTutor. Prototype for client presentation — not a live site.</span>
          <span>A1 · A2 · B1 · B2 · C1 · C2</span>
        </div>
      </div>
    </footer>
  );
}

/* ============================================================
   HOME PAGE
   ============================================================ */
function Hero({ go }) {
  const reduce = useReducedMotion();
  const container = { hidden: {}, show: { transition: { staggerChildren: reduce ? 0 : 0.15, delayChildren: 0.1 } } };
  const item = {
    hidden: reduce ? {} : { opacity: 0, y: 26 },
    show: reduce ? {} : { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
  };
  return (
    <section className="relative overflow-hidden" style={{ backgroundColor: C.cream }}>
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 pb-16 pt-14 md:px-8 md:pb-24 md:pt-20 lg:grid-cols-2">
        <motion.div variants={container} initial="hidden" animate="show">
          <motion.div variants={item} className="mb-6">
            <CyclingLevelBadge />
          </motion.div>
          <motion.h1
            variants={item}
            className="text-5xl font-semibold leading-[1.03] tracking-tight md:text-6xl lg:text-7xl"
            style={{ ...F.display, color: C.ink }}
          >
            Speak French like you
            <span style={{ color: C.coral, fontStyle: "italic" }}> mean it.</span>
          </motion.h1>
          <motion.p variants={item} className="mt-6 max-w-md text-lg" style={{ ...F.body, color: `${C.ink}CC` }}>
            One-on-one and small-group classes in BGC and online — built for people
            chasing a TEF score, a DELF diploma, or just a real conversation in French.
          </motion.p>
          <motion.div variants={item} className="mt-9 flex flex-wrap items-center gap-4">
            <Button onClick={() => go("book")}>Book your first class</Button>
            <button onClick={() => go("courses")} className="focus-ring flex items-center gap-1 text-sm font-semibold" style={{ ...F.body, color: C.ink }}>
              See all courses <ChevronRight size={16} />
            </button>
          </motion.div>
          <motion.div variants={item} className="mt-10 flex items-center gap-6 text-sm" style={{ ...F.mono, color: `${C.ink}99` }}>
            <span>200+ students taught</span>
            <span className="h-1 w-1 rounded-full" style={{ backgroundColor: C.ink, opacity: 0.3 }} />
            <span>92% TEF pass rate</span>
          </motion.div>
        </motion.div>

        <motion.div
          initial={reduce ? {} : { opacity: 0, scale: 0.94, y: 20 }}
          animate={reduce ? {} : { opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="relative"
        >
          <div className="overflow-hidden rounded-3xl" style={{ boxShadow: "0 30px 60px -20px rgba(27,42,74,0.35)" }}>
            <img src={img("hero-main", 900, 1000)} alt="Tutor and student in an animated French conversation lesson at a café table" className="h-[420px] w-full object-cover md:h-[540px]" />
          </div>
          <motion.div
            initial={reduce ? {} : { opacity: 0, y: 14 }}
            animate={reduce ? {} : { opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.7 }}
            className="absolute -bottom-6 -left-6 hidden rounded-2xl p-4 sm:block"
            style={{ backgroundColor: C.ink, color: C.cream, boxShadow: "0 20px 40px -15px rgba(27,42,74,0.5)" }}
          >
            <div className="flex items-center gap-3">
              <div className="rounded-full p-2" style={{ backgroundColor: C.citron }}>
                <GraduationCap size={18} color={C.ink} />
              </div>
              <div>
                <div className="text-sm font-semibold" style={F.body}>Prochaine session</div>
                <div className="text-xs opacity-70" style={F.mono}>TEF Intensive · starts Monday</div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

function WhyBlock() {
  const points = [
    { title: "Exam-mapped, not generic", body: "Every lesson plan is tagged to a CEFR level and, where relevant, an exact TEF/TCF/DELF section.", icon: <GraduationCap size={20} /> },
    { title: "Small enough to notice you", body: "Six students max in group classes. Your accent gets corrected, not lost in a Zoom grid.", icon: <MessageCircle size={20} /> },
    { title: "Built around your deadline", body: "Immigration cutoff? University deadline? We plan backward from your actual date.", icon: <Clock size={20} /> },
  ];
  return (
    <section className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
      <Reveal>
        <Eyebrow>Why ManilaFrenchTutor</Eyebrow>
        <h2 className="max-w-2xl text-3xl font-semibold md:text-4xl" style={{ ...F.display, color: C.ink }}>
          A tutoring studio, not a course platform.
        </h2>
      </Reveal>
      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {points.map((p, i) => (
          <Reveal key={p.title} delay={i * 0.1}>
            <div className="h-full rounded-2xl p-7" style={{ backgroundColor: `${C.ink}08` }}>
              <div className="mb-5 inline-flex rounded-xl p-3" style={{ backgroundColor: C.ink, color: C.cream }}>
                {p.icon}
              </div>
              <h3 className="mb-2 text-lg font-semibold" style={{ ...F.body, color: C.ink }}>{p.title}</h3>
              <p className="text-sm leading-relaxed" style={{ ...F.body, color: `${C.ink}99` }}>{p.body}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function CourseCard({ course, go }) {
  return (
    <motion.button
      onClick={() => go("courses")}
      whileHover={{ y: -6 }}
      transition={{ duration: 0.25 }}
      className="focus-ring group flex h-full flex-col overflow-hidden rounded-3xl text-left"
      style={{ backgroundColor: C.cream, border: `1px solid ${C.ink}14` }}
    >
      <div className="overflow-hidden">
        <img src={course.img} alt={`${course.title} course illustration`} className="h-44 w-full object-cover transition-transform duration-500 group-hover:scale-105" />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <div className="mb-3 flex items-center justify-between">
          <LevelTag level={course.level} size="sm" />
          <span className="text-xs" style={{ ...F.mono, color: `${C.ink}80` }}>{course.format}</span>
        </div>
        <h3 className="mb-2 text-lg font-semibold" style={{ ...F.display, color: C.ink }}>{course.title}</h3>
        <p className="mb-4 flex-1 text-sm leading-relaxed" style={{ ...F.body, color: `${C.ink}99` }}>{course.blurb}</p>
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold" style={{ ...F.body, color: C.coral }}>{course.price}</span>
          <ArrowUpRight size={18} style={{ color: C.ink }} />
        </div>
      </div>
    </motion.button>
  );
}

function CoursePreview({ go }) {
  return (
    <section className="py-20 md:py-28" style={{ backgroundColor: C.ink }}>
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <Reveal>
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <div>
              <Eyebrow dark>Courses</Eyebrow>
              <h2 className="max-w-xl text-3xl font-semibold md:text-4xl" style={{ ...F.display, color: C.cream }}>
                Pick a level, not a guess.
              </h2>
            </div>
            <button onClick={() => go("courses")} className="focus-ring flex items-center gap-1 text-sm font-semibold" style={{ ...F.body, color: C.citron }}>
              View all courses <ChevronRight size={16} />
            </button>
          </div>
        </Reveal>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {COURSES.slice(0, 4).map((c, i) => (
            <Reveal key={c.id} delay={i * 0.08}>
              <CourseCard course={c} go={go} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function TestimonialStrip({ go }) {
  return (
    <section className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
      <Reveal>
        <Eyebrow>Testimonials</Eyebrow>
        <h2 className="max-w-xl text-3xl font-semibold md:text-4xl" style={{ ...F.display, color: C.ink }}>
          They didn't just learn French. They used it.
        </h2>
      </Reveal>
      <div className="mt-12 flex gap-5 overflow-x-auto pb-4" style={{ scrollSnapType: "x mandatory" }}>
        {TESTIMONIALS.map((t, i) => (
          <div key={t.name} className="shrink-0 rounded-3xl p-6" style={{ width: "300px", backgroundColor: `${C.coral}0F`, scrollSnapAlign: "start", border: `1px solid ${C.coral}30` }}>
            <Quote size={22} style={{ color: C.coral }} />
            <p className="mt-4 text-sm leading-relaxed" style={{ ...F.body, color: C.ink }}>"{t.quote}"</p>
            <div className="mt-5 flex items-center gap-3">
              <img src={t.img} alt={`${t.name} portrait`} className="h-10 w-10 rounded-full object-cover" />
              <div>
                <div className="text-sm font-semibold" style={{ ...F.body, color: C.ink }}>{t.name}</div>
                <div className="text-xs" style={{ ...F.mono, color: `${C.ink}80` }}>{t.goal}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-8">
        <button onClick={() => go("testimonials")} className="focus-ring flex items-center gap-1 text-sm font-semibold" style={{ ...F.body, color: C.ink }}>
          Read every story <ChevronRight size={16} />
        </button>
      </div>
    </section>
  );
}

function CtaBand({ go }) {
  return (
    <section className="py-20 md:py-28" style={{ backgroundColor: C.citron }}>
      <div className="mx-auto max-w-4xl px-5 text-center md:px-8">
        <Reveal>
          <h2 className="text-4xl font-semibold leading-tight md:text-5xl" style={{ ...F.display, color: C.ink }}>
            Your first class is ₱500. Your next conversation is free.
          </h2>
          <p className="mx-auto mt-5 max-w-lg text-base" style={{ ...F.body, color: `${C.ink}CC` }}>
            No package required to start. Pick a level, pick a time, meet your tutor this week.
          </p>
          <div className="mt-8 flex justify-center">
            <Button onClick={() => go("book")} variant="dark">Book a Class</Button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Home({ go }) {
  return (
    <>
      <Hero go={go} />
      <WhyBlock />
      <CoursePreview go={go} />
      <TestimonialStrip go={go} />
      <CtaBand go={go} />
    </>
  );
}

/* ============================================================
   ABOUT PAGE
   ============================================================ */
function About({ go }) {
  return (
    <>
      <section className="py-20 md:py-28" style={{ backgroundColor: C.ink }}>
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 md:px-8 lg:grid-cols-2">
          <Reveal>
            <div className="overflow-hidden rounded-3xl">
              <img src={img("tutor-portrait", 800, 960)} alt="Portrait of the lead French tutor in a study space" className="h-[480px] w-full object-cover" />
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <Eyebrow dark>About</Eyebrow>
            <h1 className="text-4xl font-semibold leading-tight md:text-5xl" style={{ ...F.display, color: C.cream }}>
              I didn't fall in love with French in a classroom.
            </h1>
            <p className="mt-6 text-base leading-relaxed" style={{ ...F.body, color: `${C.cream}CC` }}>
              I fell for it in a Lyon boulangerie, mid-panic, trying to order bread with three
              years of half-remembered high school French. ManilaFrenchTutor exists for that
              exact moment — the gap between knowing the grammar and actually speaking.
            </p>
            <p className="mt-4 text-base leading-relaxed" style={{ ...F.body, color: `${C.cream}CC` }}>
              After a DALF C2, five years teaching in Manila and Quebec City, and more TEF
              prep sessions than I can count, I built a studio that treats exam prep and
              real conversation as the same skill — because they are.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              {["DALF C2 Certified", "5+ yrs teaching", "Quebec-trained"].map((tag) => (
                <span key={tag} className="rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wide" style={{ ...F.mono, backgroundColor: `${C.cream}15`, color: C.citron }}>
                  {tag}
                </span>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-5 py-20 md:px-8 md:py-28">
        <Reveal>
          <Eyebrow>Teaching philosophy</Eyebrow>
          <h2 className="max-w-2xl text-3xl font-semibold md:text-4xl" style={{ ...F.display, color: C.ink }}>
            Three rules, no exceptions.
          </h2>
        </Reveal>
        <div className="mt-12 space-y-8">
          {[
            { n: "01", t: "Speak in the first five minutes.", d: "Every class opens with talking, not review. Fluency is a muscle — you build it by using it, not by reading about it." },
            { n: "02", t: "Mistakes get corrected, not softened.", d: "I'll tell you exactly what's wrong and why. Vague encouragement doesn't pass an oral exam." },
            { n: "03", t: "Every lesson maps to a level.", d: "You always know where you are on the CEFR scale and what moves you to the next one." },
          ].map((r, i) => (
            <Reveal key={r.n} delay={i * 0.08}>
              <div className="flex gap-6 border-t pt-8" style={{ borderColor: `${C.ink}1A` }}>
                <span className="text-sm font-semibold" style={{ ...F.mono, color: C.coral }}>{r.n}</span>
                <div>
                  <h3 className="mb-1 text-xl font-semibold" style={{ ...F.display, color: C.ink }}>{r.t}</h3>
                  <p className="text-sm leading-relaxed" style={{ ...F.body, color: `${C.ink}99` }}>{r.d}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal delay={0.2}>
          <div className="mt-14">
            <Button onClick={() => go("book")}>Book your first class</Button>
          </div>
        </Reveal>
      </section>
    </>
  );
}

/* ============================================================
   COURSES PAGE
   ============================================================ */
function Courses({ go }) {
  return (
    <section className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
      <Reveal>
        <Eyebrow>French Courses</Eyebrow>
        <h1 className="max-w-2xl text-4xl font-semibold leading-tight md:text-5xl" style={{ ...F.display, color: C.ink }}>
          Six levels. One clear next step.
        </h1>
        <p className="mt-5 max-w-lg text-base" style={{ ...F.body, color: `${C.ink}99` }}>
          Every course is mapped to the CEFR scale, so you always know exactly what you're
          walking into — and what you'll walk out able to do.
        </p>
      </Reveal>
      <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {COURSES.map((c, i) => (
          <Reveal key={c.id} delay={(i % 3) * 0.08}>
            <CourseCard course={c} go={go} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ============================================================
   EXAM PREP PAGE
   ============================================================ */
function ExamPrep({ go }) {
  const [openFaq, setOpenFaq] = useState(null);
  return (
    <>
      <section className="py-20 md:py-24" style={{ backgroundColor: C.ink }}>
        <div className="mx-auto max-w-4xl px-5 text-center md:px-8">
          <Reveal>
            <Eyebrow dark>Exam Preparation</Eyebrow>
            <h1 className="text-4xl font-semibold leading-tight md:text-5xl" style={{ ...F.display, color: C.cream }}>
              TEF. TCF. DELF. Explained plainly.
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-base" style={{ ...F.body, color: `${C.cream}B3` }}>
              Three exams, three purposes. Here's which one you actually need — and what it
              tests, section by section.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-20 md:px-8">
        <div className="space-y-10">
          {EXAMS.map((exam, i) => (
            <Reveal key={exam.code} delay={i * 0.1}>
              <div className="overflow-hidden rounded-3xl" style={{ border: `1px solid ${C.ink}1A` }}>
                <div className="grid gap-0 md:grid-cols-[220px_1fr]">
                  <div className="flex flex-col justify-center p-8" style={{ backgroundColor: i === 1 ? C.coral : i === 2 ? C.citron : C.ink }}>
                    <span className="text-4xl font-bold" style={{ ...F.display, color: i === 2 ? C.ink : C.cream }}>{exam.code}</span>
                    <span className="mt-2 text-xs leading-snug" style={{ ...F.mono, color: i === 2 ? `${C.ink}CC` : `${C.cream}CC` }}>{exam.name}</span>
                  </div>
                  <div className="p-8">
                    <p className="text-sm leading-relaxed" style={{ ...F.body, color: `${C.ink}CC` }}>
                      <strong style={{ color: C.ink }}>Used for:</strong> {exam.forWhat}
                    </p>
                    <div className="mt-6 flex flex-wrap gap-3">
                      {exam.sections.map((s) => (
                        <div key={s.name} className="flex items-center gap-2 rounded-xl px-3 py-2" style={{ backgroundColor: `${C.ink}08` }}>
                          <span className="text-xs font-medium" style={{ ...F.body, color: C.ink }}>{s.name}</span>
                          <span className="text-[10px] font-semibold" style={{ ...F.mono, color: `${C.ink}80` }}>{s.level}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.2}>
          <div className="mt-20">
            <Eyebrow>FAQ</Eyebrow>
            <h2 className="mb-8 text-3xl font-semibold" style={{ ...F.display, color: C.ink }}>Quick answers</h2>
            <div className="divide-y" style={{ borderColor: `${C.ink}1A` }}>
              {FAQS.map((f, i) => (
                <div key={f.q} className="border-t py-5" style={{ borderColor: `${C.ink}1A` }}>
                  <button
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    className="focus-ring flex w-full items-center justify-between text-left"
                  >
                    <span className="text-base font-semibold" style={{ ...F.body, color: C.ink }}>{f.q}</span>
                    <motion.span animate={{ rotate: openFaq === i ? 45 : 0 }} transition={{ duration: 0.2 }} style={{ color: C.coral }}>
                      <X size={18} style={{ display: openFaq === i ? "block" : "none" }} />
                      <span style={{ display: openFaq === i ? "none" : "block" }}>+</span>
                    </motion.span>
                  </button>
                  <AnimatePresence>
                    {openFaq === i && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden"
                      >
                        <p className="pt-3 text-sm leading-relaxed" style={{ ...F.body, color: `${C.ink}99` }}>{f.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="mt-16">
            <Button onClick={() => go("book")}>Book an exam-prep class</Button>
          </div>
        </Reveal>
      </section>
    </>
  );
}

/* ============================================================
   PRICING PAGE
   ============================================================ */
function Pricing({ go }) {
  return (
    <section className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
      <Reveal>
        <Eyebrow>Pricing</Eyebrow>
        <h1 className="max-w-xl text-4xl font-semibold leading-tight md:text-5xl" style={{ ...F.display, color: C.ink }}>
          Straightforward pricing, no hidden levels.
        </h1>
      </Reveal>
      <div className="mt-14 grid gap-6 lg:grid-cols-3">
        {PRICING.map((p, i) => (
          <Reveal key={p.title} delay={i * 0.1}>
            <div
              className="flex h-full flex-col rounded-3xl p-8"
              style={{
                backgroundColor: p.featured ? C.ink : `${C.ink}06`,
                color: p.featured ? C.cream : C.ink,
                border: p.featured ? "none" : `1px solid ${C.ink}14`,
                transform: p.featured ? "translateY(-8px)" : "none",
              }}
            >
              {p.featured && (
                <span className="mb-4 inline-flex w-fit rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-wider" style={{ ...F.mono, backgroundColor: C.citron, color: C.ink }}>
                  Most popular
                </span>
              )}
              <h3 className="text-xl font-semibold" style={{ ...F.display }}>{p.title}</h3>
              <div className="mt-3 flex items-baseline gap-1">
                <span className="text-4xl font-bold" style={{ ...F.display }}>{p.price}</span>
                <span className="text-sm opacity-70" style={F.body}>{p.period}</span>
              </div>
              <p className="mt-3 text-sm leading-relaxed opacity-80" style={F.body}>{p.desc}</p>
              <ul className="mt-6 flex-1 space-y-3">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm" style={F.body}>
                    <Check size={16} style={{ color: p.featured ? C.citron : C.coral, marginTop: 2, flexShrink: 0 }} />
                    {f}
                  </li>
                ))}
              </ul>
              <div className="mt-8">
                <Button onClick={() => go("book")} variant={p.featured ? "light" : "primary"} className="w-full justify-center">
                  Choose {p.title}
                </Button>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
      <Reveal delay={0.2}>
        <p className="mt-10 text-sm" style={{ ...F.body, color: `${C.ink}80` }}>
          Packages of 10 or 20 classes are available at a discount — ask about bundling
          when you book your trial class.
        </p>
      </Reveal>
    </section>
  );
}

/* ============================================================
   BOOK A CLASS PAGE (multi-step, mocked)
   ============================================================ */
const TIME_SLOTS = ["9:00 AM", "10:30 AM", "1:00 PM", "2:30 PM", "4:00 PM", "6:00 PM", "7:30 PM"];
const AVAILABLE_DATES = Array.from({ length: 7 }).map((_, i) => {
  const d = new Date(2026, 7, 17 + i);
  return d;
});

function Stepper({ step }) {
  const steps = ["Level", "Schedule", "Details", "Confirm"];
  return (
    <div className="mb-10 flex items-center justify-between">
      {steps.map((s, i) => (
        <div key={s} className="flex flex-1 items-center">
          <div className="flex flex-col items-center gap-2">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold transition-colors duration-300"
              style={{
                backgroundColor: i <= step ? C.coral : `${C.ink}14`,
                color: i <= step ? C.cream : `${C.ink}80`,
                ...F.mono,
              }}
            >
              {i < step ? <Check size={16} /> : i + 1}
            </div>
            <span className="hidden text-xs sm:block" style={{ ...F.mono, color: i <= step ? C.ink : `${C.ink}60` }}>{s}</span>
          </div>
          {i < steps.length - 1 && (
            <div className="mx-2 h-0.5 flex-1 rounded" style={{ backgroundColor: i < step ? C.coral : `${C.ink}14` }} />
          )}
        </div>
      ))}
    </div>
  );
}

function BookingForm({ go }) {
  const [step, setStep] = useState(0);
  const [data, setData] = useState({ service: "", level: "", date: null, time: "", name: "", email: "", phone: "", payment: "card" });
  const next = () => setStep((s) => Math.min(s + 1, 3));
  const back = () => setStep((s) => Math.max(s - 1, 0));

  return (
    <section className="mx-auto max-w-3xl px-5 py-20 md:px-8 md:py-28">
      <Reveal>
        <Eyebrow>Book a Class</Eyebrow>
        <h1 className="text-4xl font-semibold leading-tight md:text-5xl" style={{ ...F.display, color: C.ink }}>
          Four steps. Two minutes.
        </h1>
      </Reveal>

      <div className="mt-12 rounded-3xl p-6 md:p-10" style={{ backgroundColor: `${C.ink}06`, border: `1px solid ${C.ink}14` }}>
        <Stepper step={step} />

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.25 }}
          >
            {step === 0 && (
              <div>
                <h2 className="mb-5 text-xl font-semibold" style={{ ...F.body, color: C.ink }}>What are you working toward?</h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  {["General Conversation", "TEF Canada", "TCF", "DELF / DALF"].map((s) => (
                    <button
                      key={s}
                      onClick={() => setData((d) => ({ ...d, service: s }))}
                      className="focus-ring rounded-2xl p-4 text-left text-sm font-medium transition-colors"
                      style={{
                        ...F.body,
                        backgroundColor: data.service === s ? C.ink : C.cream,
                        color: data.service === s ? C.cream : C.ink,
                        border: `1px solid ${data.service === s ? C.ink : `${C.ink}22`}`,
                      }}
                    >
                      {s}
                    </button>
                  ))}
                </div>
                <h2 className="mb-4 mt-8 text-xl font-semibold" style={{ ...F.body, color: C.ink }}>Your current level</h2>
                <div className="flex flex-wrap gap-3">
                  {Object.keys(LEVELS).map((lvl) => (
                    <button key={lvl} onClick={() => setData((d) => ({ ...d, level: lvl }))} className="focus-ring">
                      <span
                        className="inline-flex items-center rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-all"
                        style={{
                          ...F.mono,
                          backgroundColor: data.level === lvl ? LEVELS[lvl].bg : `${C.ink}10`,
                          color: data.level === lvl ? LEVELS[lvl].fg : `${C.ink}80`,
                          outline: data.level === lvl ? `2px solid ${C.ink}` : "none",
                        }}
                      >
                        {lvl}
                      </span>
                    </button>
                  ))}
                  <button onClick={() => setData((d) => ({ ...d, level: "Not sure" }))} className="focus-ring rounded-full px-4 py-2 text-xs font-semibold" style={{ ...F.mono, backgroundColor: data.level === "Not sure" ? C.ink : `${C.ink}10`, color: data.level === "Not sure" ? C.cream : `${C.ink}80` }}>
                    Not sure yet
                  </button>
                </div>
              </div>
            )}

            {step === 1 && (
              <div>
                <h2 className="mb-5 text-xl font-semibold" style={{ ...F.body, color: C.ink }}>Pick a date</h2>
                <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
                  {AVAILABLE_DATES.map((d) => {
                    const active = data.date?.getTime() === d.getTime();
                    return (
                      <button
                        key={d.toISOString()}
                        onClick={() => setData((v) => ({ ...v, date: d }))}
                        className="focus-ring flex flex-col items-center rounded-2xl py-3 transition-colors"
                        style={{ backgroundColor: active ? C.coral : C.cream, color: active ? C.cream : C.ink, border: `1px solid ${active ? C.coral : `${C.ink}22`}` }}
                      >
                        <span className="text-[10px] uppercase" style={F.mono}>{d.toLocaleDateString("en-US", { weekday: "short" })}</span>
                        <span className="text-lg font-semibold" style={F.display}>{d.getDate()}</span>
                      </button>
                    );
                  })}
                </div>
                <h2 className="mb-4 mt-8 text-xl font-semibold" style={{ ...F.body, color: C.ink }}>Pick a time</h2>
                <div className="flex flex-wrap gap-3">
                  {TIME_SLOTS.map((t) => (
                    <button
                      key={t}
                      onClick={() => setData((d) => ({ ...d, time: t }))}
                      className="focus-ring flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium"
                      style={{ ...F.body, backgroundColor: data.time === t ? C.ink : C.cream, color: data.time === t ? C.cream : C.ink, border: `1px solid ${data.time === t ? C.ink : `${C.ink}22`}` }}
                    >
                      <Clock size={14} /> {t}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <h2 className="mb-2 text-xl font-semibold" style={{ ...F.body, color: C.ink }}>Your details</h2>
                {[
                  { key: "name", label: "Full name", type: "text" },
                  { key: "email", label: "Email address", type: "email" },
                  { key: "phone", label: "Phone number", type: "tel" },
                ].map((f) => (
                  <div key={f.key}>
                    <label className="mb-1 block text-xs font-medium uppercase tracking-wide" style={{ ...F.mono, color: `${C.ink}80` }}>{f.label}</label>
                    <input
                      type={f.type}
                      value={data[f.key]}
                      onChange={(e) => setData((d) => ({ ...d, [f.key]: e.target.value }))}
                      className="focus-ring w-full rounded-xl px-4 py-3 text-sm"
                      style={{ ...F.body, backgroundColor: C.cream, border: `1px solid ${C.ink}22`, color: C.ink }}
                      placeholder={f.label}
                    />
                  </div>
                ))}
                <h2 className="mb-2 mt-6 text-xl font-semibold" style={{ ...F.body, color: C.ink }}>Continue to payment</h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  {[{ id: "card", label: "Credit / Debit Card" }, { id: "maya", label: "Maya" }].map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => setData((d) => ({ ...d, payment: opt.id }))}
                      className="focus-ring flex items-center gap-3 rounded-2xl p-4 text-sm font-medium"
                      style={{ ...F.body, backgroundColor: data.payment === opt.id ? C.ink : C.cream, color: data.payment === opt.id ? C.cream : C.ink, border: `1px solid ${data.payment === opt.id ? C.ink : `${C.ink}22`}` }}
                    >
                      <CreditCard size={16} /> {opt.label}
                    </button>
                  ))}
                </div>
                <p className="flex items-center gap-2 text-xs" style={{ ...F.mono, color: `${C.ink}70` }}>
                  <ShieldCheck size={14} /> Prototype only — no payment is processed.
                </p>
              </div>
            )}

            {step === 3 && (
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="py-6 text-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 200, damping: 12, delay: 0.1 }}
                  className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full"
                  style={{ backgroundColor: C.citron }}
                >
                  <Check size={30} color={C.ink} />
                </motion.div>
                <h2 className="text-2xl font-semibold" style={{ ...F.display, color: C.ink }}>You're booked, {data.name || "friend"}.</h2>
                <p className="mx-auto mt-3 max-w-sm text-sm" style={{ ...F.body, color: `${C.ink}99` }}>
                  {data.service || "Your class"}{data.level ? ` · ${data.level}` : ""} on{" "}
                  {data.date ? data.date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }) : "your chosen date"} at {data.time || "your chosen time"}.
                  A confirmation email is on its way to {data.email || "your inbox"}.
                </p>
                <div className="mt-8 flex justify-center gap-3">
                  <Button onClick={() => go("home")} variant="dark">Back to home</Button>
                </div>
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>

        {step < 3 && (
          <div className="mt-10 flex items-center justify-between">
            <button onClick={back} disabled={step === 0} className="focus-ring flex items-center gap-1 text-sm font-semibold disabled:opacity-0" style={{ ...F.body, color: C.ink }}>
              <ChevronLeft size={16} /> Back
            </button>
            <Button onClick={next}>{step === 2 ? "Confirm booking" : "Continue"}</Button>
          </div>
        )}
      </div>
    </section>
  );
}

/* ============================================================
   TESTIMONIALS PAGE
   ============================================================ */
function TestimonialsPage({ go }) {
  return (
    <section className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
      <Reveal>
        <Eyebrow>Testimonials</Eyebrow>
        <h1 className="max-w-2xl text-4xl font-semibold leading-tight md:text-5xl" style={{ ...F.display, color: C.ink }}>
          Real students. Real deadlines. Real outcomes.
        </h1>
      </Reveal>
      <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {TESTIMONIALS.map((t, i) => (
          <Reveal key={t.name} delay={(i % 3) * 0.08}>
            <div className="flex h-full flex-col rounded-3xl p-7" style={{ backgroundColor: `${C.ink}06`, border: `1px solid ${C.ink}14` }}>
              <div className="mb-4 flex gap-1">
                {Array.from({ length: 5 }).map((_, s) => <Star key={s} size={14} fill={C.citron} color={C.citron} />)}
              </div>
              <p className="flex-1 text-sm leading-relaxed" style={{ ...F.body, color: C.ink }}>"{t.quote}"</p>
              <div className="mt-6 flex items-center gap-3">
                <img src={t.img} alt={`${t.name} portrait`} className="h-11 w-11 rounded-full object-cover" />
                <div>
                  <div className="text-sm font-semibold" style={{ ...F.body, color: C.ink }}>{t.name}</div>
                  <div className="text-xs" style={{ ...F.mono, color: C.coral }}>{t.goal}</div>
                </div>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
      <Reveal delay={0.2}>
        <div className="mt-14">
          <Button onClick={() => go("book")}>Start your own story</Button>
        </div>
      </Reveal>
    </section>
  );
}

/* ============================================================
   BLOG PAGES
   ============================================================ */
function BlogCard({ post, go }) {
  return (
    <motion.button
      onClick={() => go("blog-post")}
      whileHover={{ y: -6 }}
      className="focus-ring group flex flex-col overflow-hidden rounded-3xl text-left"
      style={{ backgroundColor: C.cream, border: `1px solid ${C.ink}14` }}
    >
      <div className="overflow-hidden">
        <img src={post.img} alt={`${post.title} cover image`} className="h-48 w-full object-cover transition-transform duration-500 group-hover:scale-105" />
      </div>
      <div className="p-6">
        <div className="mb-3 flex items-center gap-3 text-xs" style={{ ...F.mono, color: C.coral }}>
          <span className="uppercase tracking-wide">{post.tag}</span>
          <span className="opacity-50">·</span>
          <span style={{ color: `${C.ink}80` }}>{post.readTime} read</span>
        </div>
        <h3 className="mb-2 text-lg font-semibold leading-snug" style={{ ...F.display, color: C.ink }}>{post.title}</h3>
        <p className="text-sm leading-relaxed" style={{ ...F.body, color: `${C.ink}99` }}>{post.excerpt}</p>
      </div>
    </motion.button>
  );
}

function Blog({ go }) {
  return (
    <section className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
      <Reveal>
        <Eyebrow>Free French Resources</Eyebrow>
        <h1 className="max-w-2xl text-4xl font-semibold leading-tight md:text-5xl" style={{ ...F.display, color: C.ink }}>
          Learn something before your next class.
        </h1>
      </Reveal>
      <div className="mt-14 grid gap-6 md:grid-cols-2">
        {BLOG_POSTS.map((p, i) => (
          <Reveal key={p.id} delay={(i % 2) * 0.1}>
            <BlogCard post={p} go={go} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function BlogPost({ go }) {
  const a = BLOG_ARTICLE;
  return (
    <article className="mx-auto max-w-3xl px-5 py-20 md:px-8 md:py-28">
      <Reveal>
        <button onClick={() => go("blog")} className="focus-ring mb-8 flex items-center gap-1 text-sm font-semibold" style={{ ...F.body, color: C.ink }}>
          <ChevronLeft size={16} /> All resources
        </button>
        <div className="mb-4 flex items-center gap-3 text-xs" style={{ ...F.mono, color: C.coral }}>
          <span className="uppercase tracking-wide">Conversation</span>
          <span className="opacity-50">·</span>
          <span style={{ color: `${C.ink}80` }}>{a.readTime} read</span>
        </div>
        <h1 className="text-4xl font-semibold leading-tight md:text-5xl" style={{ ...F.display, color: C.ink }}>{a.title}</h1>
      </Reveal>
      <Reveal delay={0.1}>
        <div className="my-10 overflow-hidden rounded-3xl">
          <img src={a.hero} alt={`${a.title} illustration`} className="h-72 w-full object-cover md:h-96" />
        </div>
      </Reveal>
      <div className="space-y-5">
        {a.body.map((p, i) => (
          <Reveal key={i} delay={0.03 * i}>
            <p className="text-base leading-relaxed" style={{ ...F.body, color: `${C.ink}D9` }}>{p}</p>
          </Reveal>
        ))}
      </div>
      <Reveal delay={0.15}>
        <div className="mt-14 rounded-3xl p-8" style={{ backgroundColor: C.ink }}>
          <h3 className="text-xl font-semibold" style={{ ...F.display, color: C.cream }}>Want this corrected out of your own French?</h3>
          <p className="mt-2 text-sm" style={{ ...F.body, color: `${C.cream}B3` }}>Book a Conversation Lab class and we'll drill your specific habits, not generic textbook French.</p>
          <div className="mt-6">
            <Button onClick={() => go("book")} variant="light">Book a Class</Button>
          </div>
        </div>
      </Reveal>
    </article>
  );
}

/* ============================================================
   CONTACT PAGE
   ============================================================ */
function Contact({ go }) {
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const submit = (e) => {
    e.preventDefault();
    setSent(true);
  };
  return (
    <section className="mx-auto max-w-6xl px-5 py-20 md:px-8 md:py-28">
      <Reveal>
        <Eyebrow>Contact</Eyebrow>
        <h1 className="max-w-xl text-4xl font-semibold leading-tight md:text-5xl" style={{ ...F.display, color: C.ink }}>
          Questions before you book? Ask away.
        </h1>
      </Reveal>
      <div className="mt-14 grid gap-10 lg:grid-cols-[1fr_380px]">
        <Reveal delay={0.05}>
          <div className="rounded-3xl p-8" style={{ backgroundColor: `${C.ink}06`, border: `1px solid ${C.ink}14` }}>
            <AnimatePresence mode="wait">
              {!sent ? (
                <motion.form key="form" onSubmit={submit} initial={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-5">
                  {[
                    { key: "name", label: "Your name", type: "text" },
                    { key: "email", label: "Email address", type: "email" },
                  ].map((f) => (
                    <div key={f.key}>
                      <label className="mb-1 block text-xs font-medium uppercase tracking-wide" style={{ ...F.mono, color: `${C.ink}80` }}>{f.label}</label>
                      <input
                        required
                        type={f.type}
                        value={form[f.key]}
                        onChange={(e) => setForm((v) => ({ ...v, [f.key]: e.target.value }))}
                        className="focus-ring w-full rounded-xl px-4 py-3 text-sm"
                        style={{ ...F.body, backgroundColor: C.cream, border: `1px solid ${C.ink}22`, color: C.ink }}
                      />
                    </div>
                  ))}
                  <div>
                    <label className="mb-1 block text-xs font-medium uppercase tracking-wide" style={{ ...F.mono, color: `${C.ink}80` }}>Message</label>
                    <textarea
                      required
                      rows={5}
                      value={form.message}
                      onChange={(e) => setForm((v) => ({ ...v, message: e.target.value }))}
                      className="focus-ring w-full resize-none rounded-xl px-4 py-3 text-sm"
                      style={{ ...F.body, backgroundColor: C.cream, border: `1px solid ${C.ink}22`, color: C.ink }}
                      placeholder="Tell us your level, your goal, or your exam deadline."
                    />
                  </div>
                  <Button type="submit">Send message</Button>
                </motion.form>
              ) : (
                <motion.div key="success" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="py-10 text-center">
                  <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full" style={{ backgroundColor: C.citron }}>
                    <Check size={26} color={C.ink} />
                  </div>
                  <h3 className="text-xl font-semibold" style={{ ...F.display, color: C.ink }}>Message sent, {form.name || "friend"}.</h3>
                  <p className="mt-2 text-sm" style={{ ...F.body, color: `${C.ink}99` }}>We reply within one business day.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="rounded-3xl p-8" style={{ backgroundColor: C.ink, color: C.cream }}>
            <h3 className="mb-6 text-lg font-semibold" style={{ ...F.display }}>Studio details</h3>
            <ul className="space-y-4 text-sm" style={F.body}>
              <li className="flex items-start gap-3"><MapPin size={18} style={{ color: C.citron, flexShrink: 0, marginTop: 2 }} /> 8th Floor, One Bonifacio, BGC, Taguig</li>
              <li className="flex items-start gap-3"><Mail size={18} style={{ color: C.citron, flexShrink: 0, marginTop: 2 }} /> bonjour@manilafrenchtutor.com</li>
              <li className="flex items-start gap-3"><Phone size={18} style={{ color: C.citron, flexShrink: 0, marginTop: 2 }} /> +63 917 000 1234</li>
              <li className="flex items-start gap-3"><Clock size={18} style={{ color: C.citron, flexShrink: 0, marginTop: 2 }} /> Mon–Sat, 9:00 AM – 8:00 PM</li>
            </ul>
            <div className="mt-8">
              <Button onClick={() => go("book")} variant="light" className="w-full justify-center">Book a Class</Button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ============================================================
   APP SHELL
   ============================================================ */
export default function App() {
  const [page, setPage] = useState("home");
  useScrollTopOnChange(page);
  const go = useCallback((id) => setPage(id), []);

  const pages = {
    home: <Home go={go} />,
    about: <About go={go} />,
    courses: <Courses go={go} />,
    "exam-prep": <ExamPrep go={go} />,
    pricing: <Pricing go={go} />,
    book: <BookingForm go={go} />,
    testimonials: <TestimonialsPage go={go} />,
    blog: <Blog go={go} />,
    "blog-post": <BlogPost go={go} />,
    contact: <Contact go={go} />,
  };

  return (
    <div style={{ backgroundColor: C.cream, minHeight: "100vh", ...F.body }}>
      <GlobalStyle />
      <Navbar page={page} go={go} />
      <AnimatePresence mode="wait">
        <motion.main
          key={page}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {pages[page]}
        </motion.main>
      </AnimatePresence>
      <Footer go={go} />
    </div>
  );
}
