import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle, ArrowLeft, Lock, Search, SearchX, X } from "lucide-react";
import { api } from "../api.js";
import { PageTransition, SkeletonList } from "./MotionPrimitives.jsx";

export function Screen({ title, back, action, children }) {
  const nav = useNavigate();

  useEffect(() => {
    if (!title || title === "ChatGST") {
      document.title = "ChatGST — GST law, cases and answers";
    } else {
      document.title = `${title} — ChatGST`;
    }
  }, [title]);

  return (
    <>
      <div className="topbar">
        <div className="topbar-inner">
          {back && (
            <button
              type="button"
              className="back"
              aria-label="Back"
              onClick={() => (back === true ? nav(-1) : nav(back))}
            >
              <ArrowLeft size={18} strokeWidth={2} aria-hidden="true" />
            </button>
          )}
          <h1 className="display">{title}</h1>
          {action}
        </div>
      </div>
      <main className="page">
        <PageTransition className="page-inner">{children}</PageTransition>
      </main>
    </>
  );
}

/** Fetch helper with loading/error state; re-runs when deps change; aborts stale requests. */
export function useApi(path, params, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  useEffect(() => {
    if (path === null) return;
    const ac = new AbortController();
    setState((s) => ({ ...s, loading: true, error: null }));
    api
      .get(path, params, ac.signal)
      .then((data) => setState({ data, loading: false, error: null }))
      .catch((e) => {
        if (e.name !== "AbortError") setState({ data: null, loading: false, error: e.message });
      });
    return () => ac.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, ...deps]);
  return state;
}

export function Chips({ options, value, onChange, allLabel = "All" }) {
  return (
    <div className="chips" role="tablist">
      <button
        type="button"
        role="tab"
        aria-selected={!value}
        className={`chip ${!value ? "on" : ""}`}
        onClick={() => onChange("")}
      >
        {allLabel}
      </button>
      {options.map((o) => {
        const selected = value === o.key;
        return (
          <button
            type="button"
            role="tab"
            aria-selected={selected}
            key={o.key}
            className={`chip ${selected ? "on" : ""}`}
            onClick={() => onChange(o.key)}
          >
            {o.label || o.key}
            {o.count != null && (
              <span className="muted" style={{ marginLeft: 3, color: "inherit", opacity: 0.72 }}>
                {o.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function SearchBox({ value, onChange, placeholder }) {
  const [v, setV] = useState(value || "");
  const t = useRef();
  useEffect(() => () => clearTimeout(t.current), []);

  const handleChange = (next) => {
    setV(next);
    clearTimeout(t.current);
    t.current = setTimeout(() => onChange(next.trim()), 350);
  };

  return (
    <div className="search-wrap">
      <Search size={16} className="search-icon" aria-hidden="true" />
      <input
        className="input"
        type="search"
        value={v}
        placeholder={placeholder || "Search…"}
        aria-label={placeholder || "Search"}
        onChange={(e) => handleChange(e.target.value)}
      />
      {v && (
        <button
          type="button"
          className="search-clear"
          aria-label="Clear search"
          onClick={() => handleChange("")}
        >
          <X size={15} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

/** Infinite "load more" list over a paginated endpoint. */
export function PagedList({ path, params, renderItem, empty = "Nothing found.", deps = [] }) {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const key = JSON.stringify([path, params, ...deps]);

  useEffect(() => {
    setItems([]);
    setPage(1);
    setTotal(0);
  }, [key]);

  useEffect(() => {
    const ac = new AbortController();
    setLoading(true);
    setError(null);
    api
      .get(path, { ...params, page, page_size: 25 }, ac.signal)
      .then((r) => {
        setItems((prev) => (page === 1 ? r.items : [...prev, ...r.items]));
        setTotal(r.total);
        setLoading(false);
      })
      .catch((e) => {
        if (e.name !== "AbortError") {
          setError(e.message);
          setLoading(false);
        }
      });
    return () => ac.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, page]);

  return (
    <>
      {error && (
        <div className="err" role="alert">
          <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}
      {!loading && !error && items.length === 0 && (
        <div className="empty-state">
          <SearchX size={28} strokeWidth={1.6} aria-hidden="true" />
          <p>{empty}</p>
        </div>
      )}
      {total > 0 && (
        <p className="muted mono" style={{ margin: "0 0 10px", fontSize: 12 }}>
          {total.toLocaleString("en-IN")} result{total === 1 ? "" : "s"}
        </p>
      )}
      {items.map(renderItem)}
      {loading && items.length === 0 && <SkeletonList count={4} />}
      {loading && items.length > 0 && <SkeletonList count={2} />}
      {!loading && items.length < total && (
        <button
          type="button"
          className="btn ghost block mono"
          style={{ fontSize: 11.5, letterSpacing: 1, marginTop: 6 }}
          onClick={() => setPage((p) => p + 1)}
        >
          LOAD MORE ({items.length} OF {total.toLocaleString("en-IN")})
        </button>
      )}
    </>
  );
}

export function DispositionPill({ c }) {
  if (!c.disposition || c.disposition === "unknown") return null;
  const label = {
    favour: "In Favour of the Assessee",
    against: "Against the Assessee",
    mixed: "Mixed Outcome",
  }[c.disposition];
  if (!label) return null;
  return (
    <span className={`pill ${c.disposition}${c.disposition_verified ? "" : " unverified"}`}>
      <span>{label}</span>
      {!c.disposition_verified && <span className="pill-auto">Auto-detected</span>}
    </span>
  );
}

export function RequireLogin({ children }) {
  const nav = useNavigate();
  const [me, setMe] = useState(undefined);
  useEffect(() => {
    api
      .get("/auth/me")
      .then(setMe)
      .catch(() => setMe(null));
  }, []);
  if (me === undefined) return <SkeletonList count={2} />;
  if (me === null) {
    return (
      <div className="card" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span className="tile-icon" aria-hidden="true">
            <Lock size={17} />
          </span>
          <div>
            <div className="title" style={{ fontSize: 15 }}>Sign in required</div>
            <div className="muted">Please sign in to access this feature.</div>
          </div>
        </div>
        <button type="button" className="btn sm" onClick={() => nav("/settings")}>
          Sign in
        </button>
      </div>
    );
  }
  return children;
}
