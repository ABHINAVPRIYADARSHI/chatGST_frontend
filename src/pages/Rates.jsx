import { useState } from "react";
import { PagedList, Screen, SearchBox, useApi } from "../components/Common.jsx";

export default function Rates() {
  const [q, setQ] = useState("");
  const sched = useApi("/rates/schedules");
  return (
    <Screen title="GST rates" back="/">
      <SearchBox onChange={setQ} placeholder="Item or HSN, e.g. toys, 9503, mobile phone" />
      {q.length >= 2 ? (
        <PagedList
          path="/rates/search"
          params={{ q }}
          empty="No matching item. Try a broader word or the HSN chapter."
          renderItem={(r, i) => (
            <div className="card" key={`${r.hsn}-${i}`}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 4 }}>
                <span className="tag mono" style={{ marginLeft: 0 }}>HSN {r.hsn}</span>
                <span className="pill favour" style={{ marginTop: 0 }}>
                  IGST {r.igst}%
                </span>
              </div>
              <div className="title">{r.description}</div>
              <div className="court">
                {r.schedule_label} — CGST {r.cgst}% + SGST {r.sgst}%
              </div>
              <div className="muted" style={{ marginTop: 4 }}>{r.source}</div>
            </div>
          )}
        />
      ) : (
        <>
          <p className="muted" style={{ marginTop: 0, marginBottom: 12 }}>
            Type at least 2 characters to search, or browse the schedules:
          </p>
          {(sched.data || []).map((s) => (
            <div className="card" key={s.key}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <div className="title">{s.label}</div>
                <span className="tag mono" style={{ marginLeft: 0 }}>IGST {s.igst}%</span>
              </div>
              <div className="court">CGST {s.cgst}% + SGST {s.sgst}%</div>
              <div className="muted" style={{ marginTop: 4 }}>
                {s.item_count.toLocaleString("en-IN")} items · {s.source}
              </div>
            </div>
          ))}
        </>
      )}
    </Screen>
  );
}
