import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, ExternalLink, FileText } from "lucide-react";
import { Chips, PagedList, Screen, SearchBox, useApi } from "../components/Common.jsx";

const LABELS = {
  ct: "CGST",
  ctr: "CGST Rate",
  igst: "IGST",
  igstr: "IGST Rate",
  cess: "Cess",
  cessr: "Cess Rate",
  utgst: "UTGST",
  utgstr: "UTGST Rate",
};

export default function Notifications() {
  const [cat, setCat] = useState("ct");
  const [year, setYear] = useState("");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(null);
  const cats = useApi("/notifications/categories");
  const years = useApi("/notifications/years", { category: cat }, [cat]);
  const catOptions = (cats.data || []).map((c) => ({ ...c, label: LABELS[c.key] || c.key }));

  return (
    <Screen title="Notifications" back="/acts">
      <SearchBox onChange={setQ} placeholder="Search notifications…" />
      <Chips
        options={catOptions}
        value={cat}
        onChange={(v) => {
          setCat(v || "ct");
          setYear("");
        }}
        allLabel="CGST"
      />
      <Chips options={years.data || []} value={year} onChange={setYear} allLabel="All years" />
      <PagedList
        path="/notifications"
        params={{ category: cat, year, q }}
        renderItem={(n) => {
          const isOpen = open === n.id;
          const hasSummary = n.summary?.length > 0;
          return (
            <button
              type="button"
              className="card"
              key={n.id}
              aria-expanded={hasSummary ? isOpen : undefined}
              onClick={() => setOpen(isOpen ? null : n.id)}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
                <div style={{ flex: 1 }}>
                  <div className="date mono">{n.date_text}</div>
                  <div className="title">{n.head}</div>
                </div>
                {hasSummary && (
                  <motion.span
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.16 }}
                    style={{ color: "var(--ink-soft)", flexShrink: 0, marginTop: 2 }}
                  >
                    <ChevronDown size={17} aria-hidden="true" />
                  </motion.span>
                )}
              </div>
              <div className="desc">{n.subject}</div>
              <AnimatePresence initial={false}>
                {isOpen && hasSummary && (
                  <motion.ul
                    className="desc"
                    style={{ paddingLeft: 18, overflow: "hidden", marginBottom: 0 }}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.18 }}
                  >
                    {n.summary.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </motion.ul>
                )}
              </AnimatePresence>
              {n.pdf_url && (
                <a
                  className="btn ghost sm"
                  style={{ marginTop: 10 }}
                  href={n.pdf_url}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                >
                  <FileText size={14} aria-hidden="true" />
                  <span>Open PDF</span>
                  <ExternalLink size={13} aria-hidden="true" />
                </a>
              )}
            </button>
          );
        }}
      />
    </Screen>
  );
}
