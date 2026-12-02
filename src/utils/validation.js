export const PASSWORD_RULES = [
  {
    id: "length",
    label: "At least 8 characters",
    test: (pw) => pw.length >= 8,
  },
  {
    id: "uppercase",
    label: "At least 1 uppercase letter (A–Z)",
    test: (pw) => /[A-Z]/.test(pw),
  },
  {
    id: "lowercase",
    label: "At least 1 lowercase letter (a–z)",
    test: (pw) => /[a-z]/.test(pw),
  },
  {
    id: "number",
    label: "At least 1 number (0–9)",
    test: (pw) => /[0-9]/.test(pw),
  },
  {
    id: "special",
    label: "At least 1 special character (!@#$…)",
    test: (pw) => /[^A-Za-z0-9\s]/.test(pw),
  },
  {
    id: "nospace",
    label: "No spaces allowed",
    test: (pw) => pw.length > 0 && !/\s/.test(pw),
  },
];

export function validateFullName(name) {
  const trimmed = name.trim();
  if (!trimmed) {
    return "Please enter your full name.";
  }
  if (trimmed.length < 2) {
    return "Full name must be at least 2 characters long.";
  }
  if (trimmed.length > 100) {
    return "Full name must be 100 characters or fewer.";
  }
  if (!/^[\p{L}\s.'-]+$/u.test(trimmed)) {
    return "Full name can only contain letters, spaces, periods, hyphens, and apostrophes.";
  }
  return null;
}

export function validateIdentifier(identifier) {
  const trimmed = identifier.trim();
  if (!trimmed) {
    return "Please enter your email address or mobile number.";
  }
  if (trimmed.includes("@")) {
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(trimmed)) {
      return "Please enter a valid email address.";
    }
    return null;
  }

  let digits = trimmed.replace(/\D/g, "");
  if (digits.startsWith("91") && digits.length === 12) {
    digits = digits.slice(2);
  } else if (digits.startsWith("0") && digits.length === 11) {
    digits = digits.slice(1);
  }

  if (digits.length !== 10 || !"6789".includes(digits[0])) {
    return "Please enter a valid email address or 10-digit Indian mobile number.";
  }
  return null;
}

export function validatePassword(password, confirmPassword) {
  if (password.length < 8) {
    return "Password must be at least 8 characters long.";
  }
  if (password.length > 72) {
    return "Password must be 72 characters or fewer.";
  }
  if (/\s/.test(password)) {
    return "Password cannot contain spaces.";
  }
  if (!/[A-Z]/.test(password)) {
    return "Password must contain at least one uppercase letter.";
  }
  if (!/[a-z]/.test(password)) {
    return "Password must contain at least one lowercase letter.";
  }
  if (!/[0-9]/.test(password)) {
    return "Password must contain at least one number.";
  }
  if (!/[^A-Za-z0-9\s]/.test(password)) {
    return "Password must contain at least one special character.";
  }
  if (confirmPassword !== undefined && password !== confirmPassword) {
    return "Passwords do not match.";
  }
  return null;
}
