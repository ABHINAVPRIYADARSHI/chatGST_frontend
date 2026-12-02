import { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertCircle, CheckCircle2, X } from "lucide-react";

export function Snackbar({ message, onClose, duration = 5000, variant = "error" }) {
  const text = typeof message === "string" ? message : message?.message;
  const key = typeof message === "string" ? message : message?.id ?? text;

  useEffect(() => {
    if (!text) return;
    const timer = setTimeout(() => {
      onClose?.();
    }, duration);
    return () => clearTimeout(timer);
  }, [message, text, duration, onClose]);

  const Icon = variant === "success" ? CheckCircle2 : AlertCircle;

  return (
    <div className="snackbar-portal">
      <AnimatePresence>
        {text && (
          <motion.div
            key={key}
            role="alert"
            aria-live="assertive"
            className={`snackbar snackbar-${variant}`}
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.97 }}
            transition={{ duration: 0.18 }}
          >
            <Icon size={17} style={{ flexShrink: 0 }} aria-hidden="true" />
            <span className="snackbar-text">{text}</span>
            <button
              type="button"
              className="snackbar-close"
              onClick={onClose}
              aria-label="Dismiss notification"
            >
              <X size={15} aria-hidden="true" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
