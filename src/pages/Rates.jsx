import { useState } from "react";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { PagedList, Screen, SearchBox, useApi } from "../components/Common.jsx";

function renderRateItem(r, i) {
  return (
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
  );
}

export default function Rates() {
  const [q, setQ] = useState("");
  const [selectedSchedule, setSelectedSchedule] = useState(null);
  const sched = useApi("/rates/schedules");

  const searchParams = selectedSchedule
    ? q.length >= 2
      ? { q, schedule: selectedSchedule.key }
      : { schedule: selectedSchedule.key }
    : { q };

  return (
    <Screen title="GST rates" back="/">
      <SearchBox
        onChange={setQ}
        placeholder={
          selectedSchedule
            ? `Search in ${selectedSchedule.label} (item or HSN)…`
            : "Item or HSN, e.g. toys, 9503, mobile phone"
        }
      />

      {selectedSchedule && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap", marginBottom: 12 }}>
          <button
            type="button"
            className="chip"
            onClick={() => setSelectedSchedule(null)}
            style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
          >
            <ArrowLeft size={14} aria-hidden="true" />
            All schedules
          </button>
          <div className="muted" style={{ fontSize: 13 }}>
            <b>{selectedSchedule.label}</b> · IGST {selectedSchedule.igst}% (CGST {selectedSchedule.cgst}% + SGST {selectedSchedule.sgst}%)
          </div>
        </div>
      )}

      {selectedSchedule || q.length >= 2 ? (
        <PagedList
          path="/rates/search"
          params={searchParams}
          empty="No matching item. Try a broader word or the HSN chapter."
          renderItem={renderRateItem}
        />
      ) : (
        <>
          <p className="muted" style={{ marginTop: 0, marginBottom: 12 }}>
            Type at least 2 characters to search, or select a schedule to browse its items:
          </p>
          {(sched.data || []).map((s) => (
            <button
              type="button"
              className="card"
              key={s.key}
              onClick={() => setSelectedSchedule(s)}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <div className="title">{s.label}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span className="tag mono" style={{ marginLeft: 0 }}>IGST {s.igst}%</span>
                  <ChevronRight size={16} className="muted" aria-hidden="true" />
                </div>
              </div>
              <div className="court">CGST {s.cgst}% + SGST {s.sgst}%</div>
              <div className="muted" style={{ marginTop: 4 }}>
                {s.item_count.toLocaleString("en-IN")} items · {s.source}
              </div>
            </button>
          ))}
        </>
      )}
    </Screen>
  );
}
