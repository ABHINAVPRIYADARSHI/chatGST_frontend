import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2 } from "lucide-react";
import { api } from "../api.js";
import { OtpInput } from "../components/OtpInput.jsx";
import { Snackbar } from "../components/Snackbar.jsx";
import { Screen } from "../components/Common.jsx";
import { validateIdentifier } from "../utils/validation.js";

export default function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectPath = searchParams.get("redirect") || "/";

  const [mode, setMode] = useState("password");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [snackbar, setSnackbar] = useState(null);
  const [info, setInfo] = useState(null);
  const [busy, setBusy] = useState(false);

  function showSnackbar(msg) {
    setSnackbar({ message: msg, id: Date.now() });
  }

  async function handlePasswordLogin(e) {
    e.preventDefault();
    setSnackbar(null);

    const idErr = validateIdentifier(identifier);
    if (idErr) {
      showSnackbar(idErr);
      return;
    }
    if (!password) {
      showSnackbar("Please enter your password.");
      return;
    }

    setBusy(true);
    try {
      await api.loginWithPassword(identifier.trim(), password);
      navigate(redirectPath);
    } catch (err) {
      showSnackbar(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleSendOtp(e) {
    if (e) e.preventDefault();
    setSnackbar(null);

    const idErr = validateIdentifier(identifier);
    if (idErr) {
      showSnackbar(idErr);
      return;
    }

    setBusy(true);
    setInfo(null);
    try {
      const res = await api.sendOtp(identifier.trim(), "login");
      setOtpSent(true);
      setInfo(res.message || "Verification code sent.");
    } catch (err) {
      showSnackbar(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleVerifyOtp(codeToVerify) {
    const code = codeToVerify || otpCode;
    if (code.length !== 6) {
      showSnackbar("Please enter the complete 6-digit code.");
      return;
    }
    setBusy(true);
    setSnackbar(null);
    try {
      await api.loginWithOtp(identifier.trim(), code);
      navigate(redirectPath);
    } catch (err) {
      showSnackbar(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen title="Sign in to ChatGST" back="/">
      <div className="auth-card">
        <div className="auth-tabs" role="tablist">
          {[
            { key: "password", label: "Password Login" },
            { key: "otp", label: "Instant OTP Login" },
          ].map((tab) => {
            const active = mode === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                className={`auth-tab ${active ? "active" : ""}`}
                onClick={() => {
                  setMode(tab.key);
                  setSnackbar(null);
                }}
              >
                {active && (
                  <motion.span
                    layoutId="auth-tab-bg"
                    className="auth-tab-bg"
                    transition={{ type: "spring", stiffness: 500, damping: 38 }}
                  />
                )}
                {tab.label}
              </button>
            );
          })}
        </div>

        {info && (
          <div className="auth-info-banner" style={{ marginBottom: 16 }}>
            <CheckCircle2 size={16} style={{ flexShrink: 0 }} aria-hidden="true" />
            <span>{info}</span>
          </div>
        )}

        <AnimatePresence mode="wait">
          {mode === "password" ? (
            <motion.form
              key="password"
              onSubmit={handlePasswordLogin}
              noValidate
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15 }}
            >
              <div className="form-group">
                <label className="label" htmlFor="login-id">Email or Mobile Number</label>
                <input
                  id="login-id"
                  className="input"
                  type="text"
                  autoComplete="username"
                  placeholder="e.g. 9876543210 or name@domain.com"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                  <label className="label" htmlFor="login-pw">Password</label>
                  <Link to={`/forgot-password?identifier=${encodeURIComponent(identifier)}`} className="auth-link-sm">
                    Forgot password?
                  </Link>
                </div>
                <input
                  id="login-pw"
                  className="input"
                  type="password"
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn block" disabled={busy} style={{ marginTop: 12 }}>
                {busy ? "Signing in…" : "Sign in"}
              </button>
            </motion.form>
          ) : (
            <motion.div
              key="otp"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15 }}
            >
              {!otpSent ? (
                <form onSubmit={handleSendOtp}>
                  <div className="form-group">
                    <label className="label" htmlFor="login-otp-id">Email or Mobile Number</label>
                    <input
                      id="login-otp-id"
                      className="input"
                      type="text"
                      placeholder="e.g. 9876543210 or name@domain.com"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      required
                    />
                    <p className="muted" style={{ fontSize: 13, marginTop: 6 }}>
                      We'll send a 6-digit one-time code to verify your identity.
                    </p>
                  </div>
                  <button type="submit" className="btn block" disabled={busy} style={{ marginTop: 12 }}>
                    {busy ? "Sending code…" : "Send Verification Code"}
                  </button>
                </form>
              ) : (
                <div>
                  <p style={{ fontSize: 14, marginBottom: 12 }}>
                    Enter the 6-digit code sent to <b>{identifier}</b>:{" "}
                    <button
                      type="button"
                      className="chip"
                      onClick={() => {
                        setOtpSent(false);
                        setOtpCode("");
                      }}
                      style={{ minHeight: 28, fontSize: 12, marginLeft: 4 }}
                    >
                      Change
                    </button>
                  </p>
                  <OtpInput
                    length={6}
                    value={otpCode}
                    onChange={setOtpCode}
                    onComplete={handleVerifyOtp}
                    onResend={handleSendOtp}
                    disabled={busy}
                  />
                  <button
                    type="button"
                    className="btn block"
                    disabled={busy || otpCode.length !== 6}
                    onClick={() => handleVerifyOtp()}
                    style={{ marginTop: 16 }}
                  >
                    {busy ? "Verifying…" : "Verify & Sign in"}
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="auth-footer-divider">
          <p className="muted" style={{ textAlign: "center", margin: 0 }}>
            Don't have an account?{" "}
            <Link to={`/signup?redirect=${encodeURIComponent(redirectPath)}`} className="auth-accent-link">
              Create an account
            </Link>
          </p>
        </div>
      </div>
      <Snackbar message={snackbar} onClose={() => setSnackbar(null)} />
    </Screen>
  );
}
