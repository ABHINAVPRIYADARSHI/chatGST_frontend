import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { api } from "../api.js";
import { OtpInput } from "../components/OtpInput.jsx";
import { Screen } from "../components/Common.jsx";

export default function SignUp() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectPath = searchParams.get("redirect") || "/settings";

  const [step, setStep] = useState(1); // 1: details, 2: verify OTP
  const [identifier, setIdentifier] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  async function handleInitialSubmit(e) {
    e.preventDefault();
    setError(null);

    const cleanId = identifier.trim();
    if (!cleanId) {
      setError("Please enter your email address or mobile number.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setBusy(true);
    try {
      await api.sendOtp(cleanId, "register");
      setStep(2);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleResendOtp() {
    setError(null);
    try {
      await api.sendOtp(identifier.trim(), "register");
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleCompleteRegistration(codeToVerify) {
    const code = codeToVerify || otpCode;
    if (code.length !== 6) {
      setError("Please enter the complete 6-digit code.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const verifyRes = await api.verifyOtp(identifier.trim(), "register", code);
      const token = verifyRes.verification_token;
      await api.registerWithOtp(identifier.trim(), password, token, fullName.trim() || null);
      navigate(redirectPath);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen title="Create ChatGST Account" back="/login">
      <div className="auth-card">
        {error && <div className="err" style={{ marginBottom: 16 }}>{error}</div>}

        {step === 1 ? (
          <form onSubmit={handleInitialSubmit}>
            <div className="form-group">
              <label className="label">Email or Indian Mobile Number</label>
              <input
                className="input"
                type="text"
                autoComplete="username"
                placeholder="e.g. 9876543210 or name@domain.com"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                required
              />
              <p className="muted" style={{ fontSize: "12px", marginTop: 4 }}>
                We'll verify this with a 6-digit SMS or Email code.
              </p>
            </div>

            <div className="form-group">
              <label className="label">Full Name (Optional)</label>
              <input
                className="input"
                type="text"
                autoComplete="name"
                placeholder="John Doe"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="label">Create Password</label>
              <input
                className="input"
                type="password"
                autoComplete="new-password"
                placeholder="At least 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={8}
                maxLength={72}
                required
              />
            </div>

            <div className="form-group">
              <label className="label">Confirm Password</label>
              <input
                className="input"
                type="password"
                autoComplete="new-password"
                placeholder="Re-enter your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                minLength={8}
                maxLength={72}
                required
              />
            </div>

            <button className="btn block" disabled={busy} style={{ marginTop: 14 }}>
              {busy ? "Sending code…" : "Verify & Continue"}
            </button>
          </form>
        ) : (
          <div>
            <div style={{ textAlign: "center", marginBottom: 16 }}>
              <span className="chip" style={{ background: "var(--brass-bg)", color: "var(--brass)", fontWeight: 600 }}>
                Step 2 of 2: Verification
              </span>
              <p style={{ marginTop: 8, fontSize: "14px" }}>
                Enter the 6-digit code sent to <b>{identifier}</b>
                {" "}
                <button
                  type="button"
                  className="chip"
                  onClick={() => { setStep(1); setOtpCode(""); }}
                  style={{ fontSize: "12px", marginLeft: 4 }}
                >
                  Edit
                </button>
              </p>
            </div>

            <OtpInput
              length={6}
              value={otpCode}
              onChange={setOtpCode}
              onComplete={handleCompleteRegistration}
              onResend={handleResendOtp}
              disabled={busy}
            />

            <button
              type="button"
              className="btn block"
              disabled={busy || otpCode.length !== 6}
              onClick={() => handleCompleteRegistration()}
              style={{ marginTop: 16 }}
            >
              {busy ? "Activating account…" : "Complete Registration"}
            </button>
          </div>
        )}

        <div className="auth-footer-divider">
          <p className="muted" style={{ textAlign: "center", margin: 0 }}>
            Already have an account?{" "}
            <Link to={`/login?redirect=${encodeURIComponent(redirectPath)}`} className="auth-accent-link">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </Screen>
  );
}
