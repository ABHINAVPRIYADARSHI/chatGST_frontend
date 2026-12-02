import { Check, Circle } from "lucide-react";
import { PASSWORD_RULES } from "../utils/validation.js";

export function PasswordChecklist({ password, confirmPassword }) {
  const showMatch = confirmPassword !== undefined && (password.length > 0 || confirmPassword.length > 0);
  const matches = password.length > 0 && password === confirmPassword;

  return (
    <ul className="pw-checklist" aria-label="Password requirements">
      {PASSWORD_RULES.map((rule) => {
        const passed = rule.test(password);
        return (
          <li key={rule.id} className={`pw-check-item ${passed ? "is-pass" : ""}`}>
            {passed ? (
              <Check size={14} aria-hidden="true" />
            ) : (
              <Circle size={12} aria-hidden="true" />
            )}
            <span>{rule.label}</span>
          </li>
        );
      })}
      {showMatch && (
        <li className={`pw-check-item ${matches ? "is-pass" : ""}`}>
          {matches ? (
            <Check size={14} aria-hidden="true" />
          ) : (
            <Circle size={12} aria-hidden="true" />
          )}
          <span>{matches ? "Passwords match" : "Passwords must match"}</span>
        </li>
      )}
    </ul>
  );
}
