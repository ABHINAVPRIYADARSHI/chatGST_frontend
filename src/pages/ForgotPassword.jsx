import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { api } from "../api.js";
import { OtpInput } from "../components/OtpInput.jsx";
import { Screen } from "../components/Common.jsx";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialId = searchParams.get("identifier") || "";

  const [step, setStep] = useState(1); // 1: send OTP, 2: verify OTP, 3: set new password, 4: success
  const [identifier, setIdentifier] = useState(initialId);
  const [otpCode, setOtpCode] = useState("");
  const [verificationToken, setVerificationToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  async function handleSendOtp(e) {
    if (e) e.preventDefault();
    if (!identifier.trim()) {
      setError("Please enter your registered email or mobile number.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await api.sendOtp(identifier.trim(), "reset_password");
      setStep(2);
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
      const res = await api.verifyOtp(identifier.trim(), "reset_password", code);
      setVerificationToken(res.verification_token);
      setStep(3);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleResetPassword(e) {
    e.preventDefault();
    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await api.forgotPassword(identifier.trim(), verificationToken, newPassword);
      setStep(4);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen title="Reset Password" back="/login">
      <div className="auth-card">
        {error && <div className="err" style={{ marginBottom: 16 }}>{error}</div>}

        {step === 1 && (
          <form onSubmit={handleSendOtp}>
            <p className="muted" style={{ fontSize: "14px", marginTop: 0, marginBottom: 16 }}>
              Enter your registered email address or mobile number to receive a one-time password (OTP).
            </p>
            <div className="form-group">
              <label className="label">Registered Email or Mobile</label>
              <input
                className="input"
                type="text"
                placeholder="e.g. 9876543210 or name@domain.com"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                required
              />
            </div>
            <button className="btn block" disabled={busy} style={{ marginTop: 12 }}>
              {busy ? "Sending code…" : "Send Reset Code"}
            </button>
          </form>
        )}

        {step === 2 && (
          <div>
            <p style={{ fontSize: "14px", marginBottom: 12 }}>
              Enter the 6-digit reset code sent to <b>{identifier}</b>:
              {" "}
              <button
                type="button"
                className="chip"
                onClick={() => { setStep(1); setOtpCode(""); }}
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
              {busy ? "Verifying…" : "Verify Code"}
            </button>
          </div>
        )}

        {step === 3 && (
          <form onSubmit={handleResetPassword}>
            <div className="form-group">
              <label className="label">New Password</label>
              <input
                className="input"
                type="password"
                placeholder="At least 8 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                minLength={8}
                maxLength={72}
                required
              />
            </div>
            <div className="form-group">
              <label className="label">Confirm New Password</label>
              <input
                className="input"
                type="password"
                placeholder="Re-enter new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                minLength={8}
                maxLength={72}
                required
              />
            </div>
            <button className="btn block" disabled={busy} style={{ marginTop: 12 }}>
              {busy ? "Updating password…" : "Save New Password"}
            </button>
          </form>
        )}

        {step === 4 && (
          <div style={{ textAlign: "center", padding: "12px 0" }}>
            <div style={{ fontSize: "36px", marginBottom: 8 }}>✓</div>
            <h3 style={{ margin: "0 0 8px" }}>Password Reset Complete</h3>
            <p className="muted" style={{ fontSize: "14px", marginBottom: 18 }}>
              Your password has been securely updated. You can now sign in with your new credentials.
            </p>
            <button type="button" className="btn block" onClick={() => navigate("/login")}>
              Go to Sign in
            </button>
          </div>
        )}

        <div className="auth-footer-divider">
          <p className="muted" style={{ textAlign: "center", margin: 0 }}>
            Remembered your password?{" "}
            <Link to="/login" className="auth-accent-link">
              Back to Sign in
            </Link>
          </p>
        </div>
      </div>
    </Screen>
  );
}
