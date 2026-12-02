import { Suspense, lazy, useEffect, useState } from "react";
import { NavLink, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { MotionConfig, motion } from "motion/react";
import { Home as HomeIcon, MessageSquareQuote, Newspaper, Scale, User } from "lucide-react";
import Home from "./pages/Home.jsx";
import { Snackbar } from "./components/Snackbar.jsx";

const Library = lazy(() => import("./pages/Library.jsx"));
const Notifications = lazy(() => import("./pages/Notifications.jsx"));
const Cases = lazy(() => import("./pages/Cases.jsx"));
const CaseDetail = lazy(() => import("./pages/CaseDetail.jsx"));
const Officers = lazy(() => import("./pages/Officers.jsx"));
const Rates = lazy(() => import("./pages/Rates.jsx"));
const News = lazy(() => import("./pages/News.jsx"));
const Chat = lazy(() => import("./pages/Chat.jsx"));
const Forum = lazy(() => import("./pages/Forum.jsx").then((m) => ({ default: m.Forum })));
const ForumAsk = lazy(() => import("./pages/Forum.jsx").then((m) => ({ default: m.ForumAsk })));
const ForumDetail = lazy(() => import("./pages/Forum.jsx").then((m) => ({ default: m.ForumDetail })));
const Dispute = lazy(() => import("./pages/Dispute.jsx"));
const Settings = lazy(() => import("./pages/Settings.jsx"));
const Login = lazy(() => import("./pages/Login.jsx"));
const SignUp = lazy(() => import("./pages/SignUp.jsx"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword.jsx"));
const Forms = lazy(() => import("./pages/Forms.jsx"));
const ActsHome = lazy(() => import("./pages/Acts.jsx").then((m) => ({ default: m.ActsHome })));
const ActStructure = lazy(() => import("./pages/Acts.jsx").then((m) => ({ default: m.ActStructure })));
const ActSection = lazy(() => import("./pages/Acts.jsx").then((m) => ({ default: m.ActSection })));

const NAV = [
  { to: "/", label: "Home", Icon: HomeIcon },
  { to: "/forum", label: "Ask", Icon: MessageSquareQuote },
  { to: "/dispute", label: "Dispute", Icon: Scale },
  { to: "/news", label: "News", Icon: Newspaper },
  { to: "/settings", label: "Account", Icon: User },
];

export default function App() {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const [sessionMessage, setSessionMessage] = useState(null);

  useEffect(() => {
    function handleSessionExpired() {
      setSessionMessage({
        message: "Your session has expired. Please sign in again.",
        id: Date.now(),
      });
      if (!["/login", "/signup", "/forgot-password"].includes(pathname)) {
        const redirect = encodeURIComponent(`${pathname}${search}`);
        navigate(`/login?redirect=${redirect}`, { replace: true });
      }
    }
    window.addEventListener("chatgst:session-expired", handleSessionExpired);
    return () => window.removeEventListener("chatgst:session-expired", handleSessionExpired);
  }, [pathname, search, navigate]);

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

        <Suspense
          fallback={
            <div className="page">
              <div className="page-inner">
                <p className="muted">Loading…</p>
              </div>
            </div>
          }
        >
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
        </Suspense>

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
      <Snackbar message={sessionMessage} onClose={() => setSessionMessage(null)} />
    </MotionConfig>
  );
}
