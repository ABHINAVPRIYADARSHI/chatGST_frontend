import { NavLink, Route, Routes, useLocation } from "react-router-dom";
import { MotionConfig, motion } from "motion/react";
import { Home as HomeIcon, MessageSquareQuote, Newspaper, Scale, User } from "lucide-react";
import Home from "./pages/Home.jsx";
import Library from "./pages/Library.jsx";
import Notifications from "./pages/Notifications.jsx";
import Cases from "./pages/Cases.jsx";
import CaseDetail from "./pages/CaseDetail.jsx";
import Officers from "./pages/Officers.jsx";
import Rates from "./pages/Rates.jsx";
import News from "./pages/News.jsx";
import Chat from "./pages/Chat.jsx";
import { Forum, ForumAsk, ForumDetail } from "./pages/Forum.jsx";
import Dispute from "./pages/Dispute.jsx";
import Settings from "./pages/Settings.jsx";
import Login from "./pages/Login.jsx";
import SignUp from "./pages/SignUp.jsx";
import ForgotPassword from "./pages/ForgotPassword.jsx";
import Forms from "./pages/Forms.jsx";
import { ActsHome, ActStructure, ActSection } from "./pages/Acts.jsx";

const NAV = [
  { to: "/", label: "Home", Icon: HomeIcon },
  { to: "/forum", label: "Ask", Icon: MessageSquareQuote },
  { to: "/dispute", label: "Dispute", Icon: Scale },
  { to: "/news", label: "News", Icon: Newspaper },
  { to: "/settings", label: "Account", Icon: User },
];

export default function App() {
  const { pathname } = useLocation();

  const isNavActive = (to) => {
    if (to === "/") return pathname === "/";
    return pathname === to || pathname.startsWith(`${to}/`);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="shell">
        {/* Desktop Global Top Navigation (>= 768px) */}
        <header className="desktop-header">
          <div className="desktop-header-inner">
            <NavLink to="/" className="brand-mark">
              <span className="brand-badge" aria-hidden="true">
                <Scale size={17} strokeWidth={2} />
              </span>
              <span>ChatGST</span>
            </NavLink>
            <nav className="desktop-nav" aria-label="Primary">
              {NAV.map(({ to, label, Icon }) => {
                const active = isNavActive(to);
                return (
                  <NavLink key={to} to={to} end={to === "/"} className={`desktop-nav-link ${active ? "active" : ""}`}>
                    <Icon size={16} strokeWidth={2} aria-hidden="true" />
                    <span>{label}</span>
                    {active && (
                      <motion.span
                        layoutId="desktop-nav-indicator"
                        className="desktop-nav-indicator"
                        transition={{ type: "spring", stiffness: 500, damping: 38 }}
                      />
                    )}
                  </NavLink>
                );
              })}
            </nav>
          </div>
        </header>

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/acts" element={<ActsHome />} />
          <Route path="/acts/:key" element={<ActStructure />} />
          <Route path="/acts/:key/:num" element={<ActSection />} />
          <Route path="/library/:kind" element={<Library />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/forms" element={<Forms />} />
          <Route path="/acts/forms" element={<Forms />} />
          <Route path="/cases/detail/:id" element={<CaseDetail />} />
          <Route path="/cases" element={<Cases />} />
          <Route path="/cases/:court" element={<Cases />} />
          <Route path="/officers" element={<Officers />} />
          <Route path="/rates" element={<Rates />} />
          <Route path="/news" element={<News />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/forum" element={<Forum />} />
          <Route path="/forum/ask" element={<ForumAsk />} />
          <Route path="/forum/:id" element={<ForumDetail />} />
          <Route path="/dispute" element={<Dispute />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route
            path="*"
            element={
              <div className="page">
                <div className="page-inner">
                  <h2 className="display">Page not found</h2>
                </div>
              </div>
            }
          />
        </Routes>

        {/* Mobile Bottom Navigation (< 768px) */}
        <nav className="bottom-nav" aria-label="Primary">
          <div className="bottom-nav-inner">
            {NAV.map(({ to, label, Icon }) => {
              const active = isNavActive(to);
              return (
                <NavLink key={to} to={to} end={to === "/"} className={`bottom-nav-link ${active ? "active" : ""}`}>
                  {active && (
                    <motion.span
                      layoutId="mobile-nav-indicator"
                      className="bottom-nav-indicator"
                      transition={{ type: "spring", stiffness: 500, damping: 38 }}
                    />
                  )}
                  <Icon size={20} strokeWidth={active ? 2.25 : 1.75} aria-hidden="true" />
                  <span>{label}</span>
                </NavLink>
              );
            })}
          </div>
        </nav>
      </div>
    </MotionConfig>
  );
}
