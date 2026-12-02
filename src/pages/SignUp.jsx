import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { api } from "../api.js";
import { OtpInput } from "../components/OtpInput.jsx";
import { PasswordChecklist } from "../components/PasswordChecklist.jsx";
import { Snackbar } from "../components/Snackbar.jsx";
import { Screen } from "../components/Common.jsx";
import {
  validateFullName,
  validateIdentifier,
  validatePassword,
} from "../utils/validation.js";

export default function SignUp() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectPath = searchParams.get("redirect") || "/settings";

  const [step, setStep] = useState(1);
  const [identifier, setIdentifier] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [snackbar, setSnackbar] = useState(null);
  const [busy, setBusy] = useState(false);

  function showSnackbar(msg) {
    setSnackbar({ message: msg, id: Date.now() });
  }

  async function handleInitialSubmit(e) {
    e.preventDefault();
    setSnackbar(null);

    const nameErr = validateFullName(fullName);
    if (nameErr) {
      showSnackbar(nameErr);
      return;
    }
    const idErr = validateIdentifier(identifier);
    if (idErr) {
      showSnackbar(idErr);
      return;
    }
    const pwErr = validatePassword(password, confirmPassword);
    if (pwErr) {
      showSnackbar(pwErr);
      return;
    }

    setBusy(true);
    try {
      await api.sendOtp(identifier.trim(), "register");
      setStep(2);
    } catch (err) {
      showSnackbar(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleResendOtp() {
    setSnackbar(null);
    try {
      await api.sendOtp(identifier.trim(), "register");
    } catch (err) {
      showSnackbar(err.message);
    }
  }

  async function handleCompleteRegistration(codeToVerify) {
    const code = codeToVerify || otpCode;
    if (code.length !== 6) {
      showSnackbar("Please enter the complete 6-digit code.");
      return;
    }
    setBusy(true);
    setSnackbar(null);
    try {
      const verifyRes = await api.verifyOtp(identifier.trim(), "register", code);
      const token = verifyRes.verification_token;
      await api.registerWithOtp(identifier.trim(), password, token, fullName.trim());
      navigate(redirectPath);
    } catch (err) {
      showSnackbar(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen title="Create ChatGST Account" back="/login">
      <div className="auth-card">
        <AnimatePresence mode="wait">
          {step === 1 ? (
            <motion.form
              key="step1"
              onSubmit={handleInitialSubmit}
              noValidate
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15 }}
            >
              <div className="form-group">
                <label className="label" htmlFor="signup-name">Full Name</label>
                <input
                  id="signup-name"
                  className="input"
                  type="text"
                  autoComplete="name"
                  placeholder="John Doe"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  minLength={2}
                  maxLength={100}
                  required
                />
              </div>

              <div className="form-group">
                <label className="label" htmlFor="signup-id">Mobile Number / Email </label>
                <input
                  id="signup-id"
                  className="input"
                  type="text"
                  autoComplete="username"
                  placeholder="e.g. 9876543210 or name@domain.com"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  required
                />
                <p className="muted" style={{ fontSize: 12, marginTop: 4 }}>
                  We'll verify this with a 6-digit SMS or Email code.
                </p>
              </div>

              <div className="form-group">
                <label className="label" htmlFor="signup-pw">Create Password</label>
                <input
                  id="signup-pw"
                  className="input"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Create a strong password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={8}
                  maxLength={72}
                  required
                />
              </div>

              <div className="form-group">
                <label className="label" htmlFor="signup-cpw">Confirm Password</label>
                <input
                  id="signup-cpw"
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
                <PasswordChecklist password={password} confirmPassword={confirmPassword} />
              </div>

              <button type="submit" className="btn block" disabled={busy} style={{ marginTop: 14 }}>
                {busy ? "Sending code…" : "Verify & Continue"}
              </button>
            </motion.form>
          ) : (
            <motion.div
              key="step2"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15 }}
            >
              <div style={{ textAlign: "center", marginBottom: 16 }}>
                <span className="tag" style={{ marginLeft: 0, fontSize: 11, padding: "4px 10px" }}>
                  Step 2 of 2: Verification
                </span>
                <p style={{ marginTop: 10, fontSize: 14 }}>
                  Enter the 6-digit code sent to <b>{identifier}</b>{" "}
                  <button
                    type="button"
                    className="chip"
                    onClick={() => {
                      setStep(1);
                      setOtpCode("");
                    }}
                    style={{ minHeight: 28, fontSize: 12, marginLeft: 4 }}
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
            </motion.div>
          )}
        </AnimatePresence>

        <div className="auth-footer-divider">
          <p className="muted" style={{ textAlign: "center", margin: 0 }}>
            Already have an account?{" "}
            <Link to={`/login?redirect=${encodeURIComponent(redirectPath)}`} className="auth-accent-link">
              Sign in
            </Link>
          </p>
        </div>
      </div>
      <Snackbar message={snackbar} onClose={() => setSnackbar(null)} />
    </Screen>
  );
}
