import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { AlertCircle, CheckCircle2, LogOut, Plus, Scale } from "lucide-react";
import { api, auth } from "../api.js";
import { OtpInput } from "../components/OtpInput.jsx";
import { Screen } from "../components/Common.jsx";
import { SkeletonList } from "../components/MotionPrimitives.jsx";

export default function Settings() {
  const navigate = useNavigate();
  const [me, setMe] = useState(undefined);
  const [fullName, setFullName] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveErr, setSaveErr] = useState(null);

  const [linkingType, setLinkingType] = useState(null);
  const [linkInput, setLinkInput] = useState("");
  const [linkOtp, setLinkOtp] = useState("");
  const [linkStep, setLinkStep] = useState(1);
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
      <div className="reading-measure">
        {me === undefined && <SkeletonList count={2} />}

        {me === null && (
          <div className="card" style={{ textAlign: "center", padding: "36px 24px" }}>
            <div className="tile-icon" style={{ width: 48, height: 48, margin: "0 auto 14px" }} aria-hidden="true">
              <Scale size={24} />
            </div>
            <h3 className="display" style={{ margin: "0 0 8px", fontSize: 22 }}>
              Sign in to ChatGST
            </h3>
            <p className="muted" style={{ maxWidth: 380, margin: "0 auto 22px", fontSize: 14 }}>
              Sign in or create an account to access advanced GST queries, save dispute cases, and post in the forum.
            </p>
            <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
              <Link to="/login?redirect=/settings" className="btn" style={{ minWidth: 130 }}>
                Sign in
              </Link>
              <Link to="/signup?redirect=/settings" className="btn ghost" style={{ minWidth: 130 }}>
                Create Account
              </Link>
            </div>
          </div>
        )}

        {me && (
          <>
            <div className="card" style={{ marginBottom: 16, padding: "18px 20px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, gap: 10 }}>
                <h3 className="display" style={{ margin: 0, fontSize: 18 }}>
                  Security &amp; Credentials
                </h3>
                <button
                  type="button"
                  className="btn ghost sm"
                  onClick={() => {
                    auth.clear();
                    setMe(null);
                    navigate("/login");
                  }}
                >
                  <LogOut size={14} aria-hidden="true" />
                  <span>Sign out</span>
                </button>
              </div>

              <div style={{ padding: "12px 0", borderBottom: "1px solid var(--hair)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                  <div>
                    <div className="label" style={{ marginBottom: 2 }}>Email Address</div>
                    <div style={{ fontWeight: 600 }}>{me.email || "Not registered"}</div>
                  </div>
                  <div>
                    {me.email ? (
                      <span className="pill favour" style={{ marginTop: 0 }}>
                        <CheckCircle2 size={13} aria-hidden="true" />
                        <span>Verified</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        className="chip"
                        onClick={() => {
                          setLinkingType("email");
                          setLinkStep(1);
                          setLinkErr(null);
                          setLinkInput("");
                        }}
                      >
                        <Plus size={14} aria-hidden="true" />
                        <span>Link Email</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div style={{ padding: "12px 0", borderBottom: "1px solid var(--hair)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                  <div>
                    <div className="label" style={{ marginBottom: 2 }}>Mobile Number</div>
                    <div style={{ fontWeight: 600 }}>{me.phone_number || "Not registered"}</div>
                  </div>
                  <div>
                    {me.phone_number ? (
                      <span className="pill favour" style={{ marginTop: 0 }}>
                        <CheckCircle2 size={13} aria-hidden="true" />
                        <span>Verified</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        className="chip"
                        onClick={() => {
                          setLinkingType("phone");
                          setLinkStep(1);
                          setLinkErr(null);
                          setLinkInput("");
                        }}
                      >
                        <Plus size={14} aria-hidden="true" />
                        <span>Link Mobile</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <AnimatePresence>
                {linkingType && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                    style={{ overflow: "hidden" }}
                  >
                    <div style={{ marginTop: 14, padding: 14, background: "var(--parchment)", borderRadius: 8, border: "1px dashed var(--brass)" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                        <span style={{ fontWeight: 700, fontSize: 14 }}>
                          Link {linkingType === "phone" ? "Mobile Number" : "Email Address"}
                        </span>
                        <button type="button" className="chip" style={{ minHeight: 28, fontSize: 12 }} onClick={() => setLinkingType(null)}>
                          Cancel
                        </button>
                      </div>
                      {linkErr && (
                        <div className="err" role="alert" style={{ marginBottom: 10 }}>
                          <AlertCircle size={15} style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
                          <span>{linkErr}</span>
                        </div>
                      )}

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
                          <button type="submit" className="btn block" disabled={linkBusy}>
                            {linkBusy ? "Sending OTP…" : "Send Verification Code"}
                          </button>
                        </form>
                      ) : (
                        <div>
                          <p style={{ fontSize: 13.5, margin: "0 0 10px" }}>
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
                  </motion.div>
                )}
              </AnimatePresence>

              {linkSuccess && (
                <div className="auth-info-banner" style={{ marginTop: 12 }}>
                  <CheckCircle2 size={16} aria-hidden="true" />
                  <span>{linkSuccess}</span>
                </div>
              )}
            </div>

            <form onSubmit={saveName} className="card" style={{ padding: "18px 20px" }}>
              <h3 className="display" style={{ margin: "0 0 6px", fontSize: 18 }}>
                Profile Details
              </h3>
              <label className="muted" htmlFor="profile-fullname" style={{ display: "block", marginBottom: 10 }}>
                Full name (displayed on forum questions and replies)
              </label>
              {saveErr && (
                <div className="err" role="alert" style={{ marginBottom: 10 }}>
                  <AlertCircle size={15} style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
                  <span>{saveErr}</span>
                </div>
              )}
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <input
                  id="profile-fullname"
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
                <button type="submit" className="btn" disabled={saving}>
                  {saving ? "Saving…" : "Save"}
                </button>
              </div>
              {saved && (
                <p style={{ margin: "8px 0 0", color: "var(--fav)", fontSize: 13.5, display: "flex", alignItems: "center", gap: 5 }}>
                  <CheckCircle2 size={15} aria-hidden="true" />
                  <span>Saved</span>
                </p>
              )}
            </form>
          </>
        )}
      </div>
    </Screen>
  );
}
