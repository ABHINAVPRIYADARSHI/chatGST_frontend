import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowRight, BookOpen, FileCheck2, Gavel, Newspaper, Percent, Scale, Users } from "lucide-react";
import { Screen, useApi } from "../components/Common.jsx";

const TILES = [
  { to: "/acts", name: "Acts & Rules", sub: "Acts · Rules · Circulars · Notifications · Forms", Icon: BookOpen },
  { to: "/cases", name: "Case Laws", sub: "Supreme Court · High Courts · Tribunals · AAR", Icon: Gavel },
  { to: "/rates", name: "GST Rates", sub: "Search by item / HSN", Icon: Percent },
  { to: "/officers", name: "Officers", sub: "CGST & SGST", Icon: Users },
  { to: "/news", name: "News", sub: "Live GST feed", Icon: Newspaper },
  { to: "/dispute", name: "Dispute reply", sub: "AI-drafted", Icon: FileCheck2 },
];

const MotionLink = motion(Link);

export default function Home() {
  const { data } = useApi("/cases/facets/courts");
  const totalCases = (data || []).reduce((sum, c) => sum + (c.count || 0), 0);

  return (
    <Screen title="ChatGST">
      <div className="home-hero">
        <div className="home-eyebrow">
          <Scale size={14} aria-hidden="true" />
          <span>GST Law Research &amp; Practice</span>
        </div>
        <h2 className="display">GST law, circulars, notifications and case law in one place.</h2>
        <p>
          Browse statutory provisions, verified tribunal &amp; court orders, HSN rate schedules, and AI-assisted dispute replies.
        </p>
      </div>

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
