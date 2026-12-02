import { useState } from "react";
import { CheckCircle2, ExternalLink } from "lucide-react";
import { PagedList, Screen, SearchBox } from "../components/Common.jsx";

export default function News() {
  const [q, setQ] = useState("");
  return (
    <Screen title="GST news" back="/">
      <SearchBox onChange={setQ} placeholder="Search news…" />
      <PagedList
        path="/news"
        params={{ q }}
        empty="No news yet."
        renderItem={(n) => (
          <div className="card" key={n.id}>
            <div className="date mono" style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 6 }}>
              <span>
                {n.published_text} · {n.source}
              </span>
              {n.verified && (
                <span className="tag" style={{ marginLeft: 0 }}>
                  <CheckCircle2 size={11} aria-hidden="true" />
                  <span>VERIFIED</span>
                </span>
              )}
            </div>
            <div className="title">
              {n.url ? (
                <a
                  href={n.url}
                  target="_blank"
                  rel="noreferrer"
                  style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
                >
                  <span>{n.title}</span>
                  <ExternalLink size={14} style={{ color: "var(--brass)", flexShrink: 0 }} aria-hidden="true" />
                </a>
              ) : (
                n.title
              )}
            </div>
            {n.body && (
              <div className="desc">
                {n.body.length > 280 ? n.body.slice(0, 280) + "…" : n.body}
              </div>
            )}
          </div>
        )}
      />
    </Screen>
  );
}
