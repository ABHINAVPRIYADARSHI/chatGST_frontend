import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { AlertCircle, ArrowRight, Bell, ChevronDown, ClipboardList, FileSpreadsheet, FileText, ScrollText } from "lucide-react";
import { PagedList, Screen, SearchBox, useApi } from "../components/Common.jsx";
import { SkeletonList } from "../components/MotionPrimitives.jsx";

// "**bold**" and footnote markers {{n}} -> <b>, <sup>
function Rich({ text }) {
  const parts = text.split(/(\{\{\d+\}\}|\*\*[^*]+\*\*)/g).filter(Boolean);
  return parts.map((p, i) => {
    if (/^\{\{\d+\}\}$/.test(p)) return <sup key={i} style={{ color: "var(--brass)" }}>{p.slice(2, -2)}</sup>;
    if (/^\*\*.+\*\*$/.test(p)) return <b key={i}>{p.slice(2, -2)}</b>;
    return <span key={i}>{p}</span>;
  });
}

const LIBRARY_TILES = [
  { to: "/library/circulars", name: "Circulars", sub: "CBIC year-wise", Icon: ScrollText },
  { to: "/library/instructions", name: "Instructions", sub: "CBIC year-wise", Icon: ClipboardList },
  { to: "/notifications", name: "Notifications", sub: "CGST · IGST · Rate", Icon: Bell },
  { to: "/forms", name: "Forms", sub: "Statutory GST forms", Icon: FileSpreadsheet },
];

export function ActsHome() {
  const [q, setQ] = useState("");
  const acts = useApi("/acts");
  return (
    <Screen title="Acts & Rules" back="/">
      <div className="grid" style={{ marginBottom: 20 }}>
        {LIBRARY_TILES.map(({ to, name, sub, Icon }) => (
          <Link key={to} to={to} className="tile">
            <div className="tile-head">
              <span className="tile-icon" aria-hidden="true">
                <Icon size={18} strokeWidth={2} />
              </span>
              <ArrowRight size={16} className="tile-arrow" aria-hidden="true" />
            </div>
            <div>
              <b className="display">{name}</b>
              <small>{sub}</small>
            </div>
          </Link>
        ))}
      </div>

      <div className="sec">Acts &amp; Rules Provisions</div>
      <SearchBox onChange={setQ} placeholder="Search provisions, e.g. input tax credit, reverse charge" />
      {q.length >= 2 ? (
        <PagedList
          path="/acts/search"
          params={{ q }}
          renderItem={(s) => (
            <Link className="card" key={`${s.act_key}-${s.num}`} to={`/acts/${s.act_key}/${s.num}`}>
              <div className="date mono">{s.act_label}</div>
              <div className="title">
                {s.kind === "rule" ? "Rule" : "Section"} {s.num} — {s.title}
              </div>
            </Link>
          )}
        />
      ) : acts.loading ? (
        <SkeletonList count={4} />
      ) : (
        (acts.data || []).map((a) => (
          <Link className="card" key={a.key} to={`/acts/${a.key}`}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
              <div>
                <div className="title">{a.label}</div>
                <div className="muted" style={{ marginTop: 2 }}>
                  {a.count} {a.kind === "rule" ? "rules" : "sections"}
                  {a.with_text < a.count ? ` · text loaded for ${a.with_text}` : ""}
                </div>
              </div>
              <FileText size={18} style={{ color: "var(--brass)", flexShrink: 0 }} aria-hidden="true" />
            </div>
          </Link>
        ))
      )}
    </Screen>
  );
}

export function ActStructure() {
  const { key } = useParams();
  const { data, loading, error } = useApi(`/acts/${key}/structure`, undefined, [key]);
  const [openChapter, setOpenChapter] = useState(null);

  return (
    <Screen title={data?.label || "Act"} back="/acts">
      {loading && <SkeletonList count={5} />}
      {error && (
        <div className="err" role="alert">
          <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}
      {data?.chapters.map((c) => {
        const isOpen = data.chapters.length === 1 || openChapter === c.chapter;
        return (
          <div key={c.chapter} className="card" style={{ padding: 0, overflow: "hidden" }}>
            <button
              type="button"
              onClick={() => setOpenChapter(isOpen ? null : c.chapter)}
              aria-expanded={isOpen}
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
                padding: "14px 16px",
                background: "transparent",
                border: 0,
                textAlign: "left",
                cursor: "pointer",
              }}
            >
              <span className="title">
                {c.chapter}{" "}
                <span className="muted mono" style={{ fontWeight: 500, fontSize: 12 }}>
                  ({c.items.length})
                </span>
              </span>
              <motion.span
                animate={{ rotate: isOpen ? 180 : 0 }}
                transition={{ duration: 0.18 }}
                style={{ display: "inline-flex", color: "var(--ink-soft)", flexShrink: 0 }}
              >
                <ChevronDown size={18} aria-hidden="true" />
              </motion.span>
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  style={{ overflow: "hidden" }}
                >
                  <div style={{ padding: "0 16px 12px" }}>
                    {c.items.map((it) => (
                      <div key={it.num} style={{ padding: "9px 0", borderTop: "1px solid var(--hair)" }}>
                        {it.has_text ? (
                          <Link to={`/acts/${key}/${it.num}`} style={{ display: "block", color: "var(--ink)" }}>
                            <b>{it.num}.</b> {it.title}
                          </Link>
                        ) : (
                          <span className="muted">
                            <b>{it.num}.</b> {it.title} (text not loaded)
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </Screen>
  );
}

export function ActSection() {
  const { key, num } = useParams();
  const { data: s, loading, error } = useApi(`/acts/${key}/sections/${num}`, undefined, [key, num]);
  return (
    <Screen title={s ? `${s.kind === "rule" ? "Rule" : "Section"} ${s.num}` : "Provision"} back>
      {loading && <SkeletonList count={3} />}
      {error && (
        <div className="err" role="alert">
          <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}
      {s && (
        <article className="card reading-measure" style={{ padding: "22px 24px" }}>
          <div className="mono muted" style={{ fontSize: 12 }}>
            {s.act_label} · {s.chapter}
          </div>
          <h2 className="display" style={{ margin: "8px 0 16px", fontSize: 22, lineHeight: 1.3 }}>
            {s.title}
          </h2>
          {s.body.map((p, i) => (
            <p key={i} style={{ lineHeight: 1.7, margin: "0 0 12px", fontSize: 15.5 }}>
              <Rich text={p} />
            </p>
          ))}
          {s.footnotes.length > 0 && (
            <div style={{ marginTop: 20, paddingTop: 14, borderTop: "1px solid var(--hair)" }}>
              <div className="sec" style={{ marginTop: 0 }}>
                Amendments / footnotes
              </div>
              {s.footnotes.map((f) => (
                <p key={f.id} className="muted" style={{ margin: "0 0 6px", lineHeight: 1.55 }}>
                  <sup>{f.id}</sup> {f.text}
                </p>
              ))}
            </div>
          )}
        </article>
      )}
    </Screen>
  );
}
