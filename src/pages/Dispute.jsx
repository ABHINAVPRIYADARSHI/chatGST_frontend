import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { AlertCircle, Check, Copy, FileText, Info, UploadCloud, X } from "lucide-react";
import { api } from "../api.js";
import { RequireLogin, Screen } from "../components/Common.jsx";

const TYPES = ["notice", "letter", "summons", "order"];

function Inner() {
  const [file, setFile] = useState(null);
  const [docType, setDocType] = useState("notice");
  const [proceeding, setProceeding] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [res, setRes] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [copied, setCopied] = useState(false);

  async function run(e) {
    e.preventDefault();
    if (!file) return;
    setBusy(true);
    setError(null);
    setRes(null);
    const f = new FormData();
    f.append("file", file);
    f.append("doc_type", docType);
    f.append("proceeding", proceeding);
    f.append("notes", notes);
    try {
      setRes(await api.upload("/dispute/analyze", f));
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  }

  function handleDrop(e) {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer?.files?.[0];
    if (dropped) setFile(dropped);
  }

  function handleCopyReply() {
    if (!res?.draftReply || !navigator.clipboard) return;
    navigator.clipboard.writeText(res.draftReply);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="reading-measure">
      <form onSubmit={run} className="card" style={{ padding: "18px 20px" }}>
        <div className="label">Document Type</div>
        <div className="chips" role="radiogroup" aria-label="Document type">
          {TYPES.map((t) => (
            <button
              type="button"
              key={t}
              className={`chip ${docType === t ? "on" : ""}`}
              style={{ textTransform: "capitalize" }}
              onClick={() => setDocType(t)}
            >
              {t}
            </button>
          ))}
        </div>

        <label className="label" htmlFor="dispute-proceeding">
          Proceeding
        </label>
        <input
          id="dispute-proceeding"
          className="input"
          placeholder="Proceeding (e.g. Section 73 demand, ITC mismatch)"
          value={proceeding}
          onChange={(e) => setProceeding(e.target.value)}
          maxLength={200}
        />

        <label className="label" htmlFor="dispute-notes">
          Facts &amp; Notes
        </label>
        <textarea
          id="dispute-notes"
          className="input"
          rows={3}
          placeholder="Facts / notes from your side (optional)"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          maxLength={3000}
        />

        <label className="label">Upload Notice / Order (PDF or Image)</label>
        <label
          className={`dropzone ${dragging ? "drag" : ""}`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
        >
          <input
            type="file"
            accept="application/pdf,image/png,image/jpeg,image/webp"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
          />
          {file ? (
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <FileText size={20} style={{ color: "var(--brass)" }} aria-hidden="true" />
              <div style={{ textAlign: "left" }}>
                <div className="title" style={{ fontSize: 14 }}>{file.name}</div>
                <div className="muted mono" style={{ fontSize: 11.5 }}>
                  {(file.size / 1024).toFixed(1)} KB
                </div>
              </div>
              <button
                type="button"
                className="search-clear"
                style={{ position: "static" }}
                aria-label="Remove selected file"
                onClick={(e) => {
                  e.preventDefault();
                  setFile(null);
                }}
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>
          ) : (
            <>
              <UploadCloud size={26} style={{ color: "var(--brass)" }} aria-hidden="true" />
              <div className="title" style={{ fontSize: 14.5 }}>
                Click to choose a file or drag &amp; drop
              </div>
              <div className="muted" style={{ fontSize: 12.5 }}>
                Supports PDF, PNG, JPEG, or WebP
              </div>
            </>
          )}
        </label>

        <button type="submit" className="btn block" disabled={!file || busy}>
          {busy ? "Analysing… (can take a minute)" : "Analyse & draft reply"}
        </button>
      </form>

      {error && (
        <div className="err" role="alert" style={{ marginTop: 12 }}>
          <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <AnimatePresence>
        {res && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
          >
            <div className="note" style={{ marginTop: 14 }}>
              <Info size={16} style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
              <span>{res.disclaimer}</span>
            </div>

            {res.extracted && (
              <>
                <div className="sec">Extracted</div>
                <pre className="reply mono" style={{ fontSize: 12.5 }}>
                  {JSON.stringify(res.extracted, null, 2)}
                </pre>
              </>
            )}

            {res.legalProvisions?.length > 0 && (
              <>
                <div className="sec">Legal provisions (taxpayer-favourable reading)</div>
                {res.legalProvisions.map((p, i) => (
                  <div className="card" key={i}>
                    <div className="title">{p.provision}</div>
                    <div className="desc">{p.interpretation}</div>
                  </div>
                ))}
              </>
            )}

            {res.caseLaw?.length > 0 && (
              <>
                <div className="sec">Case law — Supreme Court → High Court → GSTAT → AAAR → AAR</div>
                {res.caseLaw.map((c, i) => (
                  <div className="card" key={i}>
                    <div className="court" style={{ marginTop: 0 }}>
                      {c.court}
                    </div>
                    <div className="title">{c.case}</div>
                    {c.citation && <div className="muted mono" style={{ marginTop: 2 }}>{c.citation}</div>}
                    <div className="desc">{c.ratio}</div>
                  </div>
                ))}
              </>
            )}

            {res.libraryAuthorities?.length > 0 && (
              <>
                <div className="sec">From the app library</div>
                {res.libraryAuthorities.map((a) => (
                  <Link key={a.id} className="card" to={`/cases/detail/${a.id}`}>
                    <div className="court" style={{ marginTop: 0 }}>
                      {a.court}
                    </div>
                    <div className="title">{a.case}</div>
                  </Link>
                ))}
              </>
            )}

            {res.draftReply && (
              <>
                <div className="sec">Draft reply</div>
                <pre className="reply">{res.draftReply}</pre>
                <button type="button" className="btn ghost" onClick={handleCopyReply}>
                  {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
                  <span>{copied ? "Copied reply" : "Copy reply"}</span>
                </button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Dispute() {
  return (
    <Screen title="Dispute reply" back="/">
      <RequireLogin>
        <Inner />
      </RequireLogin>
    </Screen>
  );
}
