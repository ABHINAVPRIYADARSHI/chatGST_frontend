import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { api } from "../api.js";
import { OtpInput } from "../components/OtpInput.jsx";
import { Screen } from "../components/Common.jsx";

export default function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectPath = searchParams.get("redirect") || "/settings";

  const [mode, setMode] = useState("password"); // "password" | "otp"
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [error, setError] = useState(null);
  const [info, setInfo] = useState(null);
  const [busy, setBusy] = useState(false);

  async function handlePasswordLogin(e) {
    e.preventDefault();
    if (!identifier.trim() || !password) return;
    setBusy(true);
    setError(null);
    try {
      await api.loginWithPassword(identifier.trim(), password);
      navigate(redirectPath);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleSendOtp(e) {
    if (e) e.preventDefault();
    if (!identifier.trim()) {
      setError("Please enter your email or mobile number.");
      return;
    }
    setBusy(true);
    setError(null);
    setInfo(null);
    try {
      const res = await api.sendOtp(identifier.trim(), "login");
      setOtpSent(true);
      setInfo(res.message || "Verification code sent.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleVerifyOtp(codeToVerify) {
    const code = codeToVerify || otpCode;
    if (code.length !== 6) {
      setError("Please enter the complete 6-digit code.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await api.loginWithOtp(identifier.trim(), code);
      navigate(redirectPath);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen title="Sign in to ChatGST" back="/">
      <div className="auth-card">
        <div className="auth-tabs">
          <button
            type="button"
            className={`auth-tab ${mode === "password" ? "active" : ""}`}
            onClick={() => { setMode("password"); setError(null); }}
          >
            Password Login
          </button>
          <button
            type="button"
            className={`auth-tab ${mode === "otp" ? "active" : ""}`}
            onClick={() => { setMode("otp"); setError(null); }}
          >
            Instant OTP Login
          </button>
        </div>

        {error && <div className="err" style={{ marginBottom: 16 }}>{error}</div>}
        {info && <div className="auth-info-banner" style={{ marginBottom: 16 }}>{info}</div>}

        {mode === "password" ? (
          <form onSubmit={handlePasswordLogin}>
            <div className="form-group">
              <label className="label">Email or Mobile Number</label>
              <input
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
                <label className="label">Password</label>
                <Link to={`/forgot-password?identifier=${encodeURIComponent(identifier)}`} className="auth-link-sm">
                  Forgot password?
                </Link>
              </div>
              <input
                className="input"
                type="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button className="btn block" disabled={busy} style={{ marginTop: 12 }}>
              {busy ? "Signing in…" : "Sign in"}
            </button>
          </form>
        ) : (
          <div>
            {!otpSent ? (
              <form onSubmit={handleSendOtp}>
                <div className="form-group">
                  <label className="label">Email or Mobile Number</label>
                  <input
                    className="input"
                    type="text"
                    placeholder="e.g. 9876543210 or name@domain.com"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    required
                  />
                  <p className="muted" style={{ fontSize: "13px", marginTop: 6 }}>
                    We'll send a 6-digit one-time code to verify your identity.
                  </p>
                </div>
                <button className="btn block" disabled={busy} style={{ marginTop: 12 }}>
                  {busy ? "Sending code…" : "Send Verification Code"}
                </button>
              </form>
            ) : (
              <div>
                <p style={{ fontSize: "14px", marginBottom: 12 }}>
                  Enter the 6-digit code sent to <b>{identifier}</b>:
                  {" "}
                  <button
                    type="button"
                    className="chip"
                    onClick={() => { setOtpSent(false); setOtpCode(""); }}
                    style={{ fontSize: "12px", marginLeft: 4 }}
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
          </div>
        )}

        <div className="auth-footer-divider">
          <p className="muted" style={{ textAlign: "center", margin: 0 }}>
            Don't have an account?{" "}
            <Link to={`/signup?redirect=${encodeURIComponent(redirectPath)}`} className="auth-accent-link">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </Screen>
  );
}
