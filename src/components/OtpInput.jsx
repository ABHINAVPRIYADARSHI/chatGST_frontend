import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";

export function OtpInput({ length = 6, value = "", onChange, onComplete, onResend, resendCooldown = 60, disabled = false }) {
  const [digits, setDigits] = useState(() => {
    const arr = Array(length).fill("");
    for (let i = 0; i < Math.min(value.length, length); i++) {
      arr[i] = value[i];
    }
    return arr;
  });
  const [timeLeft, setTimeLeft] = useState(resendCooldown);
  const inputsRef = useRef([]);

  useEffect(() => {
    const arr = Array(length).fill("");
    for (let i = 0; i < Math.min(value.length, length); i++) {
      arr[i] = value[i];
    }
    setDigits(arr);
  }, [value, length]);

  useEffect(() => {
    if (timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  function handleChange(idx, e) {
    const char = e.target.value.slice(-1);
    if (char && !/^\d$/.test(char)) return;

    const next = [...digits];
    next[idx] = char;
    setDigits(next);

    const fullVal = next.join("");
    onChange && onChange(fullVal);

    if (char && idx < length - 1) {
      inputsRef.current[idx + 1]?.focus();
    }

    if (fullVal.length === length && !fullVal.includes("")) {
      onComplete && onComplete(fullVal);
    }
  }

  function handleKeyDown(idx, e) {
    if (e.key === "Backspace" && !digits[idx] && idx > 0) {
      inputsRef.current[idx - 1]?.focus();
    } else if (e.key === "ArrowLeft" && idx > 0) {
      inputsRef.current[idx - 1]?.focus();
    } else if (e.key === "ArrowRight" && idx < length - 1) {
      inputsRef.current[idx + 1]?.focus();
    }
  }

  function handlePaste(e) {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
    if (!pasted) return;

    const next = Array(length).fill("");
    for (let i = 0; i < pasted.length; i++) {
      next[i] = pasted[i];
    }
    setDigits(next);

    const fullVal = next.join("");
    onChange && onChange(fullVal);

    const nextFocusIdx = Math.min(pasted.length, length - 1);
    inputsRef.current[nextFocusIdx]?.focus();

    if (fullVal.length === length) {
      onComplete && onComplete(fullVal);
    }
  }

  function handleResend() {
    if (timeLeft > 0 || disabled) return;
    setTimeLeft(resendCooldown);
    onResend && onResend();
  }

  return (
    <div className="otp-container">
      <div className="otp-boxes">
        {digits.map((d, idx) => (
          <motion.input
            key={idx}
            ref={(el) => (inputsRef.current[idx] = el)}
            type="text"
            inputMode="numeric"
            autoComplete={idx === 0 ? "one-time-code" : "off"}
            maxLength={1}
            value={d}
            disabled={disabled}
            onChange={(e) => handleChange(idx, e)}
            onKeyDown={(e) => handleKeyDown(idx, e)}
            onPaste={handlePaste}
            className="otp-digit-input"
            aria-label={`Digit ${idx + 1} of ${length}`}
            animate={d ? { scale: [1, 1.06, 1] } : { scale: 1 }}
            transition={{ duration: 0.16 }}
          />
        ))}
      </div>
      {onResend && (
        <div className="otp-resend-row">
          {timeLeft > 0 ? (
            <span className="muted" style={{ fontSize: 13 }}>
              Resend code in <strong className="mono">{timeLeft}s</strong>
            </span>
          ) : (
            <button
              type="button"
              onClick={handleResend}
              disabled={disabled}
              className="btn ghost sm"
            >
              Resend verification code
            </button>
          )}
        </div>
      )}
    </div>
  );
}
