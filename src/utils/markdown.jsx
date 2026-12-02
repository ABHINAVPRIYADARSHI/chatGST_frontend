function renderInline(str, keyPrefix) {
  const parts = str.split(/(\*\*[^*]+\*\*|_[^_]+_|`[^`]+`)/g);
  return parts.map((p, i) => {
    const k = `${keyPrefix}-${i}`;
    if (p.startsWith("**") && p.endsWith("**") && p.length > 4) return <strong key={k}>{p.slice(2, -2)}</strong>;
    if (p.startsWith("_") && p.endsWith("_") && p.length > 2) return <em key={k}>{p.slice(1, -1)}</em>;
    if (p.startsWith("`") && p.endsWith("`") && p.length > 2) {
      return (
        <code
          key={k}
          className="mono"
          style={{ background: "var(--brass-bg)", padding: "1px 5px", borderRadius: 4, fontSize: "0.9em" }}
        >
          {p.slice(1, -1)}
        </code>
      );
    }
    return p;
  });
}

export function renderMd(text) {
  if (!text) return null;
  const segments = text.split(/(```[\s\S]*?```)/g);
  return segments.map((seg, si) => {
    if (seg.startsWith("```") && seg.endsWith("```")) {
      const code = seg.slice(3, -3).replace(/^\w*\n/, "");
      return (
        <pre key={si} className="md-codeblock mono">
          <code>{code}</code>
        </pre>
      );
    }
    return seg
      .split(/\n{2,}/)
      .filter((b) => b.trim())
      .map((block, bi) => {
        const lines = block.split("\n");
        if (lines.every((l) => /^[-*]\s+/.test(l.trim()))) {
          return (
            <ul key={`${si}-${bi}`} className="md-list">
              {lines.map((l, li) => (
                <li key={li}>{renderInline(l.trim().replace(/^[-*]\s+/, ""), `${si}-${bi}-${li}`)}</li>
              ))}
            </ul>
          );
        }
        if (lines.every((l) => /^\d+\.\s+/.test(l.trim()))) {
          return (
            <ol key={`${si}-${bi}`} className="md-list">
              {lines.map((l, li) => (
                <li key={li}>{renderInline(l.trim().replace(/^\d+\.\s+/, ""), `${si}-${bi}-${li}`)}</li>
              ))}
            </ol>
          );
        }
        return (
          <p key={`${si}-${bi}`} className="md-para">
            {lines.map((l, li) => (
              <span key={li}>
                {li > 0 && <br />}
                {renderInline(l, `${si}-${bi}-${li}`)}
              </span>
            ))}
          </p>
        );
      });
  });
}
