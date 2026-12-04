import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { AlertCircle, Check, Copy, ExternalLink, Info } from "lucide-react";
import { DispositionPill, Screen, useApi } from "../components/Common.jsx";
import { SkeletonList } from "../components/MotionPrimitives.jsx";

function stripScrMarginMarkers(line) {
  return line.replace(/(?<=\s)[A-H]$/g, "").replace(/^[A-H](?=\s+\[)/g, "").trim();
}

function splitHeaderAndCauseTitle(line) {
  const vsMatch = line.match(/^(.+?)\s+(v\.|vs\.?|versus)\s+(.+)$/i);
  if (!vsMatch) return null;
  let left = vsMatch[1].replace(/\s+[A-H]$/, "").trim();
  let right = vsMatch[3].trim();

  let citation = null;
  const citMatch = left.match(
    /^(\[\d{4}\]\s*\d+\s*S\.?C\.?R\.?(?:\s*\d+)+|\(\d{4}\)\s*\d+\s*[A-Z][A-Za-z.]+\s*\d+|\d{4}\s*INSC\s*\d+)\s+(.+)$/i
  );
  if (citMatch) {
    citation = citMatch[1].trim();
    left = citMatch[2].trim();
  }

  const trailing = [];
  const trailMatch = right.match(
    /^(.+?)\s+(\((?:Criminal|Civil|Writ|Special|Tax|Appeal|SLP|WP)[^)]+\).*)$/i
  );
  if (trailMatch) {
    right = trailMatch[1].trim();
    trailing.push(trailMatch[2].trim());
  }

  if (left.length > 140 || right.length > 140) return null;
  return { citation, party1: left, party2: right, trailing };
}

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
    const trimmedLines = cleanedLines.map(stripScrMarginMarkers).filter(Boolean);
    if (trimmedLines.length === 0) continue;

    // Detect "who vs who" cause title in the opening section (all court/tribunal/AAR types)
    if (parsed.length < 10) {
      const vsLineIdx = trimmedLines.findIndex((l) => /^(?:v\.|vs\.?|versus)$/i.test(l));
      if (vsLineIdx > 0 && vsLineIdx < trimmedLines.length - 1) {
        const beforeLines = trimmedLines.slice(0, vsLineIdx);
        const afterLines = trimmedLines.slice(vsLineIdx + 1);

        let party1 = beforeLines.join(" ");
        const citMatch = party1.match(
          /^(\[\d{4}\]\s*\d+\s*S\.?C\.?R\.?(?:\s*\d+)+|\(\d{4}\)\s*\d+\s*[A-Z][A-Za-z.]+\s*\d+|\d{4}\s*INSC\s*\d+)\s+(.+)$/i
        );
        if (citMatch) {
          parsed.push({ type: "meta", text: citMatch[1].trim() });
          party1 = citMatch[2].trim();
        } else if (beforeLines.length > 1 && /^\[\d{4}\]|\(\d{4}\)|\d{4}\s*INSC/i.test(beforeLines[0])) {
          parsed.push({ type: "meta", text: beforeLines[0] });
          party1 = beforeLines.slice(1).join(" ");
        }

        const party2Lines = [];
        const restLines = [];
        let hitTrailing = false;
        for (const al of afterLines) {
          if (
            !hitTrailing &&
            (/^\(/.test(al) ||
              /^\[.*JJ?\.\]$/.test(al) ||
              /^(?:JANUARY|FEBRUARY|MARCH|APRIL|MAY|JUNE|JULY|AUGUST|SEPTEMBER|OCTOBER|NOVEMBER|DECEMBER)\s+\d{1,2},?\s+\d{4}$/i.test(
                al
              ))
          ) {
            hitTrailing = true;
          }
          if (hitTrailing) restLines.push(al);
          else party2Lines.push(al);
        }

        if (party1 && party2Lines.length > 0) {
          parsed.push({ type: "cause_title", party1, party2: party2Lines.join(" ") });
          for (const rl of restLines) {
            if (
              /^\[.*JJ?\.\]$/.test(rl) ||
              /^(?:JANUARY|FEBRUARY|MARCH|APRIL|MAY|JUNE|JULY|AUGUST|SEPTEMBER|OCTOBER|NOVEMBER|DECEMBER)\s+\d{1,2},?\s+\d{4}$/i.test(
                rl
              ) ||
              /^\([^)]+\)$/.test(rl)
            ) {
              parsed.push({ type: "meta", text: rl });
            } else {
              parsed.push({ type: "paragraph", text: rl });
            }
          }
          continue;
        }
      }

      if (trimmedLines.length <= 4) {
        const vsIdx = trimmedLines.findIndex((l) => /\s+(?:v\.|vs\.?|versus)\s+/i.test(l));
        if (vsIdx !== -1) {
          const split = splitHeaderAndCauseTitle(trimmedLines[vsIdx]);
          if (split) {
            for (let k = 0; k < vsIdx; k++) {
              parsed.push({ type: "header", text: trimmedLines[k], centered: true });
            }
            if (split.citation) parsed.push({ type: "meta", text: split.citation });
            parsed.push({ type: "cause_title", party1: split.party1, party2: split.party2 });
            for (const t of split.trailing) parsed.push({ type: "meta", text: t });
            for (let k = vsIdx + 1; k < trimmedLines.length; k++) {
              parsed.push({ type: "paragraph", text: trimmedLines[k] });
            }
            continue;
          }
        }
      }
    }

    const isCourtOrOrderHeader =
      trimmedLines.length <= 4 &&
      trimmedLines.every((l) =>
        /^(IN THE HIGH COURT|SUPREME COURT|DATED\s+THIS|BEFORE|THE HON'BLE|HON'BLE|ORDER$|JUDGMENT$|RULING$|CORAM$|BRIEF FACTS)/i.test(
          l
        )
      );

    if (isCourtOrOrderHeader) {
      for (const line of trimmedLines) {
        const isCentered = /^(IN THE HIGH COURT|SUPREME COURT|BEFORE|ORDER$|JUDGMENT$|RULING$|CORAM$)/i.test(line);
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
      const isSectionLead = /^(?:Held|Headnote|Issue|Facts|Order|Judgment|Ruling)\s*:/i.test(line);

      if (isNewPoint || isPartyMarker || isSectionLead) {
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

  // Split inline "– Held:" into its own paragraph for readability
  const expanded = [];
  for (const b of parsed) {
    if (b.type === "paragraph" && /\s+[–—-]\s+Held\s*:/i.test(b.text)) {
      const idx = b.text.search(/\s+[–—-]\s+Held\s*:/i);
      const before = b.text.slice(0, idx).trim();
      const after = b.text.slice(idx).replace(/^\s*[–—-]\s*/, "").trim();
      if (before) expanded.push({ type: "paragraph", text: before });
      if (after) expanded.push({ type: "paragraph", text: after });
    } else {
      expanded.push(b);
    }
  }

  const merged = [];
  for (let i = 0; i < expanded.length; i++) {
    const cur = expanded[i];
    if (merged.length > 0) {
      const prev = merged[merged.length - 1];
      if (prev.type === "paragraph" && cur.type === "paragraph") {
        const prevText = prev.text.trim();
        const curText = cur.text.trim();
        const endsWithPunct = /[.!?:]['"”)]?$/.test(prevText);
        const startsWithLower = /^[a-z]/.test(curText);
        const startsWithNumOrBullet = /^(?:(?:\d+|[a-zA-Z])[\.\)]|\([a-zA-Z0-9]+\)|[•\-\*])\s+/.test(curText);
        const isPartyOrFiling = /^(?:THIS\s+(?:WRIT\s+PETITION|APPEAL|APPLICATION)|BETWEEN|AND|VERSUS|Held\s*:)/i.test(
          curText
        );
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

  // Convert BETWEEN: <party1> AND: <party2(s)> into a centered stacked cause_title block
  const finalBlocks = [];
  for (let i = 0; i < merged.length; i++) {
    const b = merged[i];
    if (
      b.type === "paragraph" &&
      /^BETWEEN:?$/i.test(b.text.trim()) &&
      i + 3 < merged.length &&
      merged[i + 2].type === "paragraph" &&
      /^(?:AND|VERSUS):?$/i.test(merged[i + 2].text.trim())
    ) {
      const party2Parts = [merged[i + 3].text];
      let j = i + 4;
      while (
        j < merged.length &&
        merged[j].type === "paragraph" &&
        /^\d+\.\s+/.test(merged[j].text.trim()) &&
        !/\b(?:IN\s+THIS\s+PETITION|THIS\s+WRIT|HEARD|ORDER)\b/i.test(merged[j].text)
      ) {
        party2Parts.push(merged[j].text);
        j++;
      }
      finalBlocks.push({
        type: "cause_title",
        party1: merged[i + 1].text,
        party2: party2Parts.join("\n"),
      });
      i = j - 1;
      continue;
    }
    finalBlocks.push(b);
  }

  return finalBlocks;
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
              if (block.type === "meta") {
                return (
                  <div key={idx} className="case-meta-line">
                    {block.text}
                  </div>
                );
              }
              if (block.type === "cause_title") {
                return (
                  <div key={idx} className="case-cause-title">
                    <div className="case-cause-party">{block.party1}</div>
                    <div className="case-cause-vs">versus</div>
                    <div className="case-cause-party" style={{ whiteSpace: "pre-line" }}>
                      {block.party2}
                    </div>
                  </div>
                );
              }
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
                  {c.disposition && c.disposition !== "unknown" && !c.disposition_verified
                    ? "Catalogued entry — the outcome label above was auto-detected and has not been independently read and verified."
                    : "Catalogued entry — the outcome of this order has not been independently read and verified, so no favour/against label is shown."}
                </span>
              </div>
            )}

            <div>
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
