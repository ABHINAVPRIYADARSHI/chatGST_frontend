import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { AlertCircle, BookOpen, SendHorizontal, Sparkles } from "lucide-react";
import { api } from "../api.js";
import { RequireLogin, Screen } from "../components/Common.jsx";
import { renderMd } from "../utils/markdown.jsx";

const LINK = { case_law: (s) => `/cases/detail/${s.id}` };

const STARTERS = [
  "ITC eligibility on motor vehicles under Section 17(5)",
  "Time limit for issuing Section 73 show cause notice",
  "GST rate and HSN for solar power generating systems",
];

function ChatInner() {
  const [msgs, setMsgs] = useState([]);
  const [sid, setSid] = useState(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const end = useRef();

  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs, busy]);

  async function submitMessage(messageText) {
    const message = messageText.trim();
    if (!message || busy) return;
    setText("");
    setError(null);
    setBusy(true);
    setMsgs((m) => [...m, { role: "user", content: message }]);
    try {
      const r = await api.post("/chat/ask", { message, session_id: sid });
      setSid(r.session_id);
      setMsgs((m) => [...m, { role: "assistant", content: r.answer, sources: r.sources }]);
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  }

  function send(e) {
    e.preventDefault();
    submitMessage(text);
  }

  return (
    <div className="chat-layout">
      <div className="chat-messages">
        {msgs.length === 0 && (
          <div className="card" style={{ padding: "18px 20px" }}>
            <div className="home-eyebrow" style={{ marginBottom: 6 }}>
              <Sparkles size={14} aria-hidden="true" />
              <span>Library-grounded GST Assistant</span>
            </div>
            <p className="muted" style={{ margin: "0 0 12px", fontSize: 14 }}>
              Ask about GST rates, circulars, notifications, or case law. Answers are drawn from the app’s own library and cite their sources.
            </p>
            <div className="chat-starters">
              {STARTERS.map((s) => (
                <button
                  key={s}
                  type="button"
                  className="chip"
                  onClick={() => submitMessage(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {msgs.map((m, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16 }}
            style={{ display: "flex", flexDirection: "column" }}
          >
            <div className={`bubble ${m.role}`}>
              {m.role === "assistant" ? renderMd(m.content) : m.content}
            </div>
            {m.sources?.length > 0 && (
              <div className="chat-sources">
                <span className="muted" style={{ fontSize: 12, display: "inline-flex", alignItems: "center", gap: 4 }}>
                  <BookOpen size={13} aria-hidden="true" />
                  Sources:
                </span>
                {m.sources.map((s) =>
                  LINK[s.kind] ? (
                    <Link key={s.n} to={LINK[s.kind](s)} className="source-pill">
                      <span className="mono" style={{ fontWeight: 700 }}>[{s.n}]</span>
                      <span>{s.title.slice(0, 40)}</span>
                    </Link>
                  ) : (
                    <span key={s.n} className="source-pill">
                      <span className="mono" style={{ fontWeight: 700 }}>[{s.n}]</span>
                      <span>{s.title.slice(0, 40)}</span>
                    </span>
                  )
                )}
              </div>
            )}
          </motion.div>
        ))}

        {busy && (
          <div className="bubble assistant muted" role="status">
            Searching library &amp; drafting answer…
          </div>
        )}

        {error && (
          <div className="err" role="alert">
            <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}
        <div ref={end} />
      </div>

      <form onSubmit={send} className="chat-composer">
        <input
          className="input"
          style={{ marginBottom: 0, flex: 1 }}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Ask a GST question…"
          aria-label="Ask a GST question"
          maxLength={4000}
        />
        <button type="submit" className="btn" disabled={busy || !text.trim()}>
          <span>Send</span>
          <SendHorizontal size={16} aria-hidden="true" />
        </button>
      </form>
    </div>
  );
}

export default function Chat() {
  return (
    <Screen title="Ask ChatGST" back="/">
      <RequireLogin>
        <ChatInner />
      </RequireLogin>
    </Screen>
  );
}
