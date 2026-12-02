import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { AlertCircle, Check, Copy, ExternalLink, Info } from "lucide-react";
import { DispositionPill, Screen, useApi } from "../components/Common.jsx";
import { SkeletonList } from "../components/MotionPrimitives.jsx";

function parseCaseText(raw) {
  if (!raw) return [];
  const clean = raw.replace(/\r\n/g, "\n").replace(/\f/g, "\n\n");
  const rawBlocks = clean.split(/\n\s*\n+/);
  const parsed = [];

  for (const block of rawBlocks) {
    const rawLines = block.split("\n");
    const cleanedLines = rawLines.filter((l) => {
      const t = l.trim();
      if (!t) return false;
      if (/^[-–—\s]*\d+[-–—\s]*$/.test(t)) return false;
      if (/^page\s+\d+(\s+of\s+\d+)?$/i.test(t)) return false;
      return true;
    });
    const trimmedLines = cleanedLines.map((l) => l.trim());
    if (trimmedLines.length === 0) continue;

    const isCourtOrOrderHeader =
      trimmedLines.length <= 3 &&
      trimmedLines.every((l) =>
        /^(IN THE HIGH COURT|SUPREME COURT|DATED\s+THIS|BEFORE|THE HON'BLE|HON'BLE|ORDER$|JUDGMENT$|CORAM$)/i.test(l)
      );

    if (isCourtOrOrderHeader) {
      for (const line of trimmedLines) {
        const isCentered = /^(IN THE HIGH COURT|SUPREME COURT|BEFORE|ORDER$|JUDGMENT$|CORAM$)/i.test(line);
        parsed.push({ type: "header", text: line, centered: isCentered });
      }
      continue;
    }

    const hasWideGaps = rawLines.filter((l) => l.trim()).some((l) => /\S\s{4,}\S/.test(l));
    const isShortLineList = trimmedLines.length > 2 && trimmedLines.every((l) => l.length < 55);
    if (hasWideGaps && isShortLineList) {
      parsed.push({ type: "tabular", lines: rawLines.filter((l) => l.trim()) });
      continue;
    }

    let currentItem = "";
    for (const line of trimmedLines) {
      const isNewPoint = /^(?:(?:\d+|[a-zA-Z])[\.\)]|\([a-zA-Z0-9]+\)|[•\-\*])\s+/.test(line);
      const isPartyMarker = /^(?:BETWEEN|AND|VERSUS|PETITIONER|RESPONDENT):?$/i.test(line);

      if (isNewPoint || isPartyMarker) {
        if (currentItem) parsed.push({ type: "paragraph", text: currentItem });
        currentItem = line;
      } else {
        if (currentItem) {
          if (currentItem.endsWith("-") && !currentItem.endsWith(" -")) {
            currentItem = currentItem.slice(0, -1) + line;
          } else {
            currentItem += " " + line;
          }
        } else {
          currentItem = line;
        }
      }
    }
    if (currentItem) parsed.push({ type: "paragraph", text: currentItem });
  }

  const merged = [];
  for (let i = 0; i < parsed.length; i++) {
    const cur = parsed[i];
    if (merged.length > 0) {
      const prev = merged[merged.length - 1];
      if (prev.type === "paragraph" && cur.type === "paragraph") {
        const prevText = prev.text.trim();
        const curText = cur.text.trim();
        const endsWithPunct = /[.!?:]['"”)]?$/.test(prevText);
        const startsWithLower = /^[a-z]/.test(curText);
        const startsWithNumOrBullet = /^(?:(?:\d+|[a-zA-Z])[\.\)]|\([a-zA-Z0-9]+\)|[•\-\*])\s+/.test(curText);
        const isPartyOrFiling = /^(?:THIS\s+(?:WRIT\s+PETITION|APPEAL|APPLICATION)|BETWEEN|AND|VERSUS)\b/i.test(curText);
        const endsWithContinuationWord =
          /\b(?:the|a|an|of|in|to|for|and|or|that|with|by|from|under|as|is|are|was|were|which|at|on|such)\s*$/i.test(
            prevText
          );
        const endsWithCommaOrHyphen = /[,-]\s*$/.test(prevText);

        const shouldMerge =
          !isPartyOrFiling &&
          ((!endsWithPunct && !startsWithNumOrBullet) ||
            startsWithLower ||
            endsWithContinuationWord ||
            endsWithCommaOrHyphen);

        if (shouldMerge) {
          if (prev.text.endsWith("-") && !prev.text.endsWith(" -")) {
            prev.text = prev.text.slice(0, -1) + curText;
          } else {
            prev.text = prevText + " " + curText;
          }
          continue;
        }
      }
    }
    merged.push({ ...cur });
  }

  return merged;
}

function CaseFullText({ text }) {
  const [mode, setMode] = useState("raw");
  const [fontSize, setFontSize] = useState("md");
  const [copied, setCopied] = useState(false);

  const blocks = useMemo(() => parseCaseText(text), [text]);

  const handleCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div style={{ marginTop: 20 }}>
      <div className="case-reader-toolbar">
        <div className="sec" style={{ margin: 0 }}>
          Full Text
        </div>
        <div className="case-reader-controls">
          <div className="btn-group">
            <button
              type="button"
              className={`case-btn-toggle ${mode === "raw" ? "active" : ""}`}
              onClick={() => setMode("raw")}
            >
              Original layout
            </button>
            <button
              type="button"
              className={`case-btn-toggle ${mode === "formatted" ? "active" : ""}`}
              onClick={() => setMode("formatted")}
            >
              Formatted
            </button>
          </div>

          <div className="btn-group">
            <button
              type="button"
              className={`case-btn-toggle ${fontSize === "sm" ? "active" : ""}`}
              onClick={() => setFontSize("sm")}
              title="Small font size"
            >
              A-
            </button>
            <button
              type="button"
              className={`case-btn-toggle ${fontSize === "md" ? "active" : ""}`}
              onClick={() => setFontSize("md")}
              title="Normal font size"
            >
              A
            </button>
            <button
              type="button"
              className={`case-btn-toggle ${fontSize === "lg" ? "active" : ""}`}
              onClick={() => setFontSize("lg")}
              title="Large font size"
            >
              A+
            </button>
          </div>

          <button
            type="button"
            className="case-btn-toggle"
            onClick={handleCopy}
            title="Copy full text to clipboard"
          >
            {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
            <span>{copied ? "Copied" : "Copy text"}</span>
          </button>
        </div>
      </div>

      <div className="case-reader-card">
        {mode === "raw" ? (
          <pre className={`case-raw-pre font-${fontSize}`}>{text}</pre>
        ) : (
          <div className={`case-body-formatted font-${fontSize}`}>
            {blocks.map((block, idx) => {
              if (block.type === "header") {
                return (
                  <div key={idx} className={`case-heading-line ${block.centered ? "centered" : ""}`}>
                    {block.text}
                  </div>
                );
              }
              if (block.type === "tabular") {
                return (
                  <pre key={idx} className="case-raw-pre" style={{ margin: "10px 0" }}>
                    {block.lines.join("\n")}
                  </pre>
                );
              }
              const isPartyHeading = /^(?:BETWEEN|AND|VERSUS):?$/i.test(block.text.trim());
              if (isPartyHeading) {
                return (
                  <div key={idx} className="case-heading-line" style={{ color: "var(--brass)", marginTop: 14 }}>
                    {block.text}
                  </div>
                );
              }
              return (
                <p key={idx} className="case-paragraph">
                  {block.text}
                </p>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default function CaseDetail() {
  const { id } = useParams();
  const { data: c, loading, error } = useApi(`/cases/${id}`);
  return (
    <Screen title="Case details" back>
      {loading && <SkeletonList count={3} />}
      {error && (
        <div className="err" role="alert">
          <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}
      {c && (
        <div className="case-container">
          <div className="card" style={{ padding: "20px 22px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 14, flexWrap: "wrap" }}>
              <div style={{ flex: 1, minWidth: 240 }}>
                {c.date_text && <div className="mono muted" style={{ fontSize: 12 }}>{c.date_text}</div>}
                <h2 className="display" style={{ margin: "4px 0 6px", fontSize: 22, lineHeight: 1.3 }}>
                  {c.title}
                </h2>
                <div style={{ color: "var(--brass)", fontWeight: 600, fontSize: 14 }}>
                  {c.court_line}
                  <span className={`tag ${c.tag === "CATALOGUED" ? "catalogued" : ""}`}>{c.tag}</span>
                </div>
                <DispositionPill c={c} />
              </div>
              {c.pdf_url && (
                <a className="btn sm" href={c.pdf_url} target="_blank" rel="noreferrer">
                  <span>Open original PDF</span>
                  <ExternalLink size={14} aria-hidden="true" />
                </a>
              )}
            </div>

            {c.tag === "CATALOGUED" && (
              <div className="note" style={{ marginTop: 14, marginBottom: 0 }}>
                <Info size={16} style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
                <span>
                  Catalogued entry — the outcome of this order has not been independently read and verified, so no favour/against label is shown.
                </span>
              </div>
            )}

            <div className="reading-measure">
              {c.citation && (
                <>
                  <div className="sec">Citation</div>
                  <div>{c.citation}</div>
                </>
              )}
              {c.case_no && (
                <>
                  <div className="sec">Case number</div>
                  <div className="mono" style={{ fontSize: 13.5 }}>{c.case_no}</div>
                </>
              )}
              {c.issue && (
                <>
                  <div className="sec">Issue</div>
                  <div>{c.issue}</div>
                </>
              )}
              {c.summary && (
                <>
                  <div className="sec">Summary</div>
                  <div style={{ lineHeight: 1.65 }}>{c.summary}</div>
                </>
              )}
            </div>
          </div>
          {c.full_text && <CaseFullText text={c.full_text} />}
        </div>
      )}
    </Screen>
  );
}
