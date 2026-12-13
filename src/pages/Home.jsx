import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  FileCheck2,
  FileText,
  Gavel,
  MessageSquareQuote,
  Newspaper,
  Percent,
  RotateCcw,
  Scale,
  Users,
} from "lucide-react";
import { Screen, useApi } from "../components/Common.jsx";

const HERO_SLIDES = [
  {
    id: "research",
    eyebrow: "GST Law Research & Practice",
    Icon: Scale,
    title: "GST law, circulars, notifications and case law in one place.",
    body: "Browse statutory provisions, verified tribunal & court orders, HSN rate schedules, and AI-assisted dispute replies.",
    ctaLabel: "Browse Acts & Rules",
    to: "/acts",
  },
  {
    id: "dispute",
    eyebrow: "Dispute Resolution",
    Icon: FileCheck2,
    title: "Get your GST notices and disputes resolved faster.",
    body: "Draft structured, statute-backed replies to show-cause notices and adjudication orders with AI assistance.",
    ctaLabel: "Draft Dispute Reply",
    to: "/dispute",
  },
  {
    id: "refunds",
    eyebrow: "Refund Support",
    Icon: RotateCcw,
    title: "Get your refunds resolved without the guesswork.",
    body: "Ask about stuck ITC or export refunds, deficiency memos, and relevant circulars in the GST forum.",
    ctaLabel: "Ask About Refunds",
    to: "/forum",
  },
  {
    id: "returns",
    eyebrow: "Return Filing",
    Icon: FileText,
    title: "File your returns with clarity on rules and due dates.",
    body: "Get help with GSTR-1, GSTR-3B, reconciliations, and compliance questions from the community.",
    ctaLabel: "Get Return Help",
    to: "/forum",
  },
  {
    id: "ask",
    eyebrow: "Ask Anything",
    Icon: MessageSquareQuote,
    title: "Ask anything on GST law, compliance, or practice.",
    body: "Post your question to get practical answers grounded in statutory provisions, circulars, and case law.",
    ctaLabel: "Ask a Question",
    to: "/forum",
  },
];

const AUTOPLAY_MS = 4000;
const SWIPE_OFFSET_PX = 50;
const SWIPE_VELOCITY = 300;

const slideVariants = {
  enter: (direction) => ({
    x: direction >= 0 ? 28 : -28,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction) => ({
    x: direction >= 0 ? -28 : 28,
    opacity: 0,
  }),
};

const TILES = [
  { to: "/dispute", name: "Dispute reply", sub: "AI-drafted", Icon: FileCheck2 },
  { to: "/acts", name: "Acts & Rules", sub: "Acts · Rules · Circulars · Notifications · Forms", Icon: BookOpen },
  { to: "/cases", name: "Case Laws", sub: "Supreme Court · High Courts · Tribunals · AAR", Icon: Gavel },
  { to: "/rates", name: "GST Rates", sub: "Search by item / HSN", Icon: Percent },
  { to: "/officers", name: "Officers", sub: "CGST & SGST", Icon: Users },
  { to: "/news", name: "News", sub: "Live GST feed", Icon: Newspaper },
];

const MotionLink = motion(Link);

export default function Home() {
  const { data } = useApi("/cases/facets/courts");
  const totalCases = (data || []).reduce((sum, c) => sum + (c.count || 0), 0);

  const [[activeIndex, direction], setSlide] = useState([0, 1]);
  const [isPaused, setIsPaused] = useState(false);

  const totalSlides = HERO_SLIDES.length;
  const currentSlide = HERO_SLIDES[activeIndex];
  const SlideIcon = currentSlide.Icon;

  const goToSlide = useCallback(
    (nextIndex, dir) => {
      const normalized = ((nextIndex % totalSlides) + totalSlides) % totalSlides;
      setSlide([normalized, dir]);
    },
    [totalSlides]
  );

  const stepSlide = useCallback(
    (delta) => {
      setSlide(([idx]) => [((idx + delta) % totalSlides + totalSlides) % totalSlides, delta]);
    },
    [totalSlides]
  );

  useEffect(() => {
    if (isPaused) return undefined;
    const timer = window.setInterval(() => {
      stepSlide(1);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [isPaused, activeIndex, stepSlide]);

  const handleDragEnd = (_, info) => {
    setIsPaused(false);
    if (info.offset.x < -SWIPE_OFFSET_PX || info.velocity.x < -SWIPE_VELOCITY) {
      stepSlide(1);
    } else if (info.offset.x > SWIPE_OFFSET_PX || info.velocity.x > SWIPE_VELOCITY) {
      stepSlide(-1);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      stepSlide(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      stepSlide(-1);
    }
  };

  return (
    <Screen title="ChatGST">
      <section
        className="home-hero"
        aria-roledescription="carousel"
        aria-label="Featured GST workflows"
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") setIsPaused(true);
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") setIsPaused(false);
        }}
        onFocus={(e) => {
          if (e.target.matches(":focus-visible")) setIsPaused(true);
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) {
            setIsPaused(false);
          }
        }}
        onKeyDown={handleKeyDown}
      >
        <div className="home-hero-viewport">
          <AnimatePresence mode="wait" initial={false} custom={direction}>
            <motion.div
              key={currentSlide.id}
              className="home-hero-slide"
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.22, ease: "easeOut" }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.22}
              onDragStart={() => setIsPaused(true)}
              onDragEnd={handleDragEnd}
              role="group"
              aria-roledescription="slide"
              aria-label={`${activeIndex + 1} of ${totalSlides}: ${currentSlide.eyebrow}`}
            >
              <div className="home-eyebrow">
                <SlideIcon size={14} aria-hidden="true" />
                <span>{currentSlide.eyebrow}</span>
              </div>
              <h2 className="display">{currentSlide.title}</h2>
              <p>{currentSlide.body}</p>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="home-hero-footer">
          <Link to={currentSlide.to} className="btn sm home-hero-cta">
            <span>{currentSlide.ctaLabel}</span>
            <ArrowRight size={14} aria-hidden="true" />
          </Link>

          <div className="home-hero-controls">
            <button
              type="button"
              className="home-hero-nav"
              onClick={() => stepSlide(-1)}
              aria-label="Previous slide"
            >
              <ChevronLeft size={16} aria-hidden="true" />
            </button>

            <div className="home-hero-dots" role="tablist" aria-label="Choose a slide">
              {HERO_SLIDES.map((slide, idx) => {
                const active = idx === activeIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`Slide ${idx + 1}: ${slide.eyebrow}`}
                    className={`home-hero-dot ${active ? "active" : ""}`}
                    onClick={() => goToSlide(idx, idx >= activeIndex ? 1 : -1)}
                  />
                );
              })}
            </div>

            <button
              type="button"
              className="home-hero-nav"
              onClick={() => stepSlide(1)}
              aria-label="Next slide"
            >
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      <div className="grid">
        {TILES.map(({ to, name, sub, Icon }, idx) => (
          <MotionLink
            key={to}
            to={to}
            className="tile"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, delay: idx * 0.03 }}
            whileTap={{ scale: 0.985 }}
          >
            <div className="tile-head">
              <span className="tile-icon" aria-hidden="true">
                <Icon size={18} strokeWidth={2} />
              </span>
              <ArrowRight size={16} className="tile-arrow" aria-hidden="true" />
            </div>
            <div>
              <b className="display">{name}</b>
              <small>
                {to === "/cases" && totalCases > 0
                  ? `${totalCases.toLocaleString("en-IN")} judgments & orders`
                  : sub}
              </small>
            </div>
          </MotionLink>
        ))}
      </div>
    </Screen>
  );
}
