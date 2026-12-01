import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, auth } from "../api.js";
import { OtpInput } from "../components/OtpInput.jsx";
import { Screen } from "../components/Common.jsx";

export default function Settings() {
  const navigate = useNavigate();
  const [me, setMe] = useState(undefined);
  const [fullName, setFullName] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveErr, setSaveErr] = useState(null);

  // Link secondary identifier state
  const [linkingType, setLinkingType] = useState(null); // "phone" | "email" | null
  const [linkInput, setLinkInput] = useState("");
  const [linkOtp, setLinkOtp] = useState("");
  const [linkStep, setLinkStep] = useState(1); // 1: input, 2: otp
  const [linkBusy, setLinkBusy] = useState(false);
  const [linkErr, setLinkErr] = useState(null);
  const [linkSuccess, setLinkSuccess] = useState(null);

  const load = () =>
    api
      .get("/auth/me")
      .then((u) => {
        setMe(u);
        setFullName(u.full_name || "");
      })
      .catch(() => setMe(null));

  useEffect(() => {
    load();
  }, []);

  async function saveName(e) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setSaveErr(null);
    try {
      const updated = await api.put("/auth/me", { full_name: fullName });
      setMe(updated);
      setFullName(updated.full_name || "");
      setSaved(true);
    } catch (err) {
      setSaveErr(err.message);
    }
    setSaving(false);
  }

  async function handleSendLinkOtp(e) {
    e.preventDefault();
    if (!linkInput.trim()) return;
    setLinkBusy(true);
    setLinkErr(null);
    try {
      await api.sendOtp(linkInput.trim(), "link_contact");
      setLinkStep(2);
    } catch (err) {
      setLinkErr(err.message);
    } finally {
      setLinkBusy(false);
    }
  }

  async function handleVerifyLinkOtp(codeToVerify) {
    const code = codeToVerify || linkOtp;
    if (code.length !== 6) return;
    setLinkBusy(true);
    setLinkErr(null);
    try {
      const verifyRes = await api.verifyOtp(linkInput.trim(), "link_contact", code);
      const updatedUser = await api.linkContact(linkInput.trim(), verifyRes.verification_token);
      setMe(updatedUser);
      setLinkSuccess(`Successfully linked and verified ${linkInput.trim()}`);
      setLinkingType(null);
      setLinkInput("");
      setLinkOtp("");
      setLinkStep(1);
    } catch (err) {
      setLinkErr(err.message);
    } finally {
      setLinkBusy(false);
    }
  }

  return (
    <Screen title="Account Settings" back="/">
      {me === undefined && <p className="muted">Loading profile…</p>}

      {me === null && (
        <div className="card" style={{ textAlign: "center", padding: "32px 20px" }}>
          <div style={{ fontSize: "36px", marginBottom: 12 }}>⚖</div>
          <h3 style={{ margin: "0 0 8px" }}>Sign in to ChatGST</h3>
          <p className="muted" style={{ maxWidth: 360, margin: "0 auto 20px" }}>
            Sign in or create an account to access advanced GST queries, save dispute cases, and post in the forum.
          </p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <Link to="/login?redirect=/settings" className="btn" style={{ minWidth: 120 }}>
              Sign in
            </Link>
            <Link to="/signup?redirect=/settings" className="chip" style={{ padding: "8px 16px", textDecoration: "none" }}>
              Create Account
            </Link>
          </div>
        </div>
      )}

      {me && (
        <>
          <div className="card" style={{ marginBottom: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <h3 style={{ margin: 0, fontSize: "17px" }}>Security & Credentials</h3>
              <button
                className="chip"
                onClick={() => {
                  auth.clear();
                  setMe(null);
                  navigate("/login");
                }}
              >
                Sign out
              </button>
            </div>

            {/* Email status */}
            <div style={{ padding: "10px 0", borderBottom: "1px solid var(--hair)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: "12px", color: "var(--ink-soft)", textTransform: "uppercase" }}>Email Address</div>
                  <div style={{ fontWeight: 600, marginTop: 2 }}>{me.email || "Not registered"}</div>
                </div>
                <div>
                  {me.email ? (
                    <span className="chip" style={{ background: "var(--fav-bg)", color: "var(--fav)", borderColor: "var(--fav-b)" }}>
                      ✓ Verified
                    </span>
                  ) : (
                    <button
                      type="button"
                      className="chip"
                      onClick={() => { setLinkingType("email"); setLinkStep(1); setLinkErr(null); setLinkInput(""); }}
                    >
                      + Link Email
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Mobile number status */}
            <div style={{ padding: "10px 0", borderBottom: "1px solid var(--hair)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: "12px", color: "var(--ink-soft)", textTransform: "uppercase" }}>Mobile Number</div>
                  <div style={{ fontWeight: 600, marginTop: 2 }}>{me.phone_number || "Not registered"}</div>
                </div>
                <div>
                  {me.phone_number ? (
                    <span className="chip" style={{ background: "var(--fav-bg)", color: "var(--fav)", borderColor: "var(--fav-b)" }}>
                      ✓ Verified
                    </span>
                  ) : (
                    <button
                      type="button"
                      className="chip"
                      onClick={() => { setLinkingType("phone"); setLinkStep(1); setLinkErr(null); setLinkInput(""); }}
                    >
                      + Link Mobile
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Link Contact Inline Form */}
            {linkingType && (
              <div style={{ marginTop: 14, padding: 14, background: "var(--parchment)", borderRadius: 6, border: "1px dashed var(--brass)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                  <span style={{ fontWeight: 600, fontSize: "14px" }}>
                    Link {linkingType === "phone" ? "Mobile Number" : "Email Address"}
                  </span>
                  <button type="button" className="chip" onClick={() => setLinkingType(null)} style={{ fontSize: "11px" }}>
                    Cancel
                  </button>
                </div>
                {linkErr && <div className="err" style={{ marginBottom: 10 }}>{linkErr}</div>}

                {linkStep === 1 ? (
                  <form onSubmit={handleSendLinkOtp}>
                    <input
                      className="input"
                      type={linkingType === "phone" ? "tel" : "email"}
                      placeholder={linkingType === "phone" ? "e.g. 9876543210" : "e.g. name@domain.com"}
                      value={linkInput}
                      onChange={(e) => setLinkInput(e.target.value)}
                      required
                    />
                    <button className="btn block" disabled={linkBusy}>
                      {linkBusy ? "Sending OTP…" : "Send Verification Code"}
                    </button>
                  </form>
                ) : (
                  <div>
                    <p style={{ fontSize: "13px", margin: "0 0 10px" }}>
                      Enter the 6-digit code sent to <b>{linkInput}</b>:
                    </p>
                    <OtpInput
                      length={6}
                      value={linkOtp}
                      onChange={setLinkOtp}
                      onComplete={handleVerifyLinkOtp}
                      onResend={() => api.sendOtp(linkInput.trim(), "link_contact")}
                      disabled={linkBusy}
                    />
                    <button
                      type="button"
                      className="btn block"
                      disabled={linkBusy || linkOtp.length !== 6}
                      onClick={() => handleVerifyLinkOtp()}
                      style={{ marginTop: 12 }}
                    >
                      {linkBusy ? "Verifying…" : "Verify & Link"}
                    </button>
                  </div>
                )}
              </div>
            )}

            {linkSuccess && (
              <p className="muted" style={{ margin: "10px 0 0", color: "var(--fav)" }}>
                {linkSuccess} ✓
              </p>
            )}
          </div>

          {/* Profile Name update */}
          <form onSubmit={saveName} className="card">
            <h3 style={{ margin: "0 0 8px", fontSize: "17px" }}>Profile Details</h3>
            <label className="muted" style={{ display: "block", marginBottom: 6, fontSize: "13px" }}>
              Full name (displayed on forum questions and replies)
            </label>
            {saveErr && <div className="err" style={{ marginBottom: 8 }}>{saveErr}</div>}
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <input
                className="input"
                style={{ marginBottom: 0, flex: 1 }}
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  setSaved(false);
                }}
                placeholder="Enter your full name"
                maxLength={100}
              />
              <button className="btn" disabled={saving}>
                {saving ? "Saving…" : "Save"}
              </button>
            </div>
            {saved && (
              <p className="muted" style={{ margin: "6px 0 0", color: "var(--fav)" }}>
                Saved ✓
              </p>
            )}
          </form>
        </>
      )}
    </Screen>
  );
}
