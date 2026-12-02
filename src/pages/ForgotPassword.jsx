import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2 } from "lucide-react";
import { api } from "../api.js";
import { OtpInput } from "../components/OtpInput.jsx";
import { PasswordChecklist } from "../components/PasswordChecklist.jsx";
import { Snackbar } from "../components/Snackbar.jsx";
import { Screen } from "../components/Common.jsx";
import { validateIdentifier, validatePassword } from "../utils/validation.js";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialId = searchParams.get("identifier") || "";

  const [step, setStep] = useState(1);
  const [identifier, setIdentifier] = useState(initialId);
  const [otpCode, setOtpCode] = useState("");
  const [verificationToken, setVerificationToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [snackbar, setSnackbar] = useState(null);
  const [busy, setBusy] = useState(false);

  function showSnackbar(msg) {
    setSnackbar({ message: msg, id: Date.now() });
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
    try {
      await api.sendOtp(identifier.trim(), "reset_password");
      setStep(2);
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
      const res = await api.verifyOtp(identifier.trim(), "reset_password", code);
      setVerificationToken(res.verification_token);
      setStep(3);
    } catch (err) {
      showSnackbar(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleResetPassword(e) {
    e.preventDefault();
    setSnackbar(null);

    const pwErr = validatePassword(newPassword, confirmPassword);
    if (pwErr) {
      showSnackbar(pwErr);
      return;
    }

    setBusy(true);
    try {
      await api.forgotPassword(identifier.trim(), verificationToken, newPassword);
      setStep(4);
    } catch (err) {
      showSnackbar(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen title="Reset Password" back="/login">
      <div className="auth-card">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.form
              key="step1"
              onSubmit={handleSendOtp}
              noValidate
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15 }}
            >
              <p className="muted" style={{ fontSize: 14, marginTop: 0, marginBottom: 16 }}>
                Enter your registered email address or mobile number to receive a one-time password (OTP).
              </p>
              <div className="form-group">
                <label className="label" htmlFor="fp-id">Registered Email or Mobile</label>
                <input
                  id="fp-id"
                  className="input"
                  type="text"
                  placeholder="e.g. 9876543210 or name@domain.com"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn block" disabled={busy} style={{ marginTop: 12 }}>
                {busy ? "Sending code…" : "Send Reset Code"}
              </button>
            </motion.form>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15 }}
            >
              <p style={{ fontSize: 14, marginBottom: 12 }}>
                Enter the 6-digit reset code sent to <b>{identifier}</b>:{" "}
                <button
                  type="button"
                  className="chip"
                  onClick={() => {
                    setStep(1);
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
                {busy ? "Verifying…" : "Verify Code"}
              </button>
            </motion.div>
          )}

          {step === 3 && (
            <motion.form
              key="step3"
              onSubmit={handleResetPassword}
              noValidate
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15 }}
            >
              <div className="form-group">
                <label className="label" htmlFor="fp-newpw">New Password</label>
                <input
                  id="fp-newpw"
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
                <label className="label" htmlFor="fp-cpw">Confirm New Password</label>
                <input
                  id="fp-cpw"
                  className="input"
                  type="password"
                  placeholder="Re-enter new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  minLength={8}
                  maxLength={72}
                  required
                />
                <PasswordChecklist password={newPassword} confirmPassword={confirmPassword} />
              </div>
              <button type="submit" className="btn block" disabled={busy} style={{ marginTop: 12 }}>
                {busy ? "Updating password…" : "Save New Password"}
              </button>
            </motion.form>
          )}

          {step === 4 && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.2 }}
              style={{ textAlign: "center", padding: "12px 0" }}
            >
              <div style={{ color: "var(--fav)", marginBottom: 10 }}>
                <CheckCircle2 size={40} style={{ margin: "0 auto" }} aria-hidden="true" />
              </div>
              <h3 className="display" style={{ margin: "0 0 8px", fontSize: 20 }}>
                Password Reset Complete
              </h3>
              <p className="muted" style={{ fontSize: 14, marginBottom: 18 }}>
                Your password has been securely updated. You can now sign in with your new credentials.
              </p>
              <button type="button" className="btn block" onClick={() => navigate("/login")}>
                Go to Sign in
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="auth-footer-divider">
          <p className="muted" style={{ textAlign: "center", margin: 0 }}>
            Remembered your password?{" "}
            <Link to="/login" className="auth-accent-link">
              Back to Sign in
            </Link>
          </p>
        </div>
      </div>
      <Snackbar message={snackbar} onClose={() => setSnackbar(null)} />
    </Screen>
  );
}
