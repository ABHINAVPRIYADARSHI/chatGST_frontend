import { NavLink, Route, Routes } from "react-router-dom";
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

const NAV = [["/", "⌂", "Home"], ["/forum", "✎", "Ask"], ["/dispute", "⚖", "Dispute"], ["/news", "✉", "News"], ["/settings", "☺", "Account"]];

export default function App() {
  return (
    <div className="shell">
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
        <Route path="*" element={<div className="page"><h2 className="display">Page not found</h2></div>} />
      </Routes>
      <nav className="nav"><div>
        {NAV.map(([to, icon, label]) => (
          <NavLink key={to} to={to} end={to === "/"} className={({ isActive }) => (isActive ? "active" : "")}><span>{icon}</span>{label}</NavLink>
        ))}
      </div></nav>
    </div>
  );
}
