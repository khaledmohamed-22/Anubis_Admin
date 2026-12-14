// Pure validation helpers (no Vue) used by Login, Settings and form pages.

export function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value || "").trim());
}

// Accepts an optional leading +, then 7–15 digits (spaces, dashes, brackets allowed).
export function isPhone(value) {
  const v = String(value || "").trim();
  if (!/^\+?[\d\s\-()]+$/.test(v)) return false;
  const digits = v.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15;
}

export function isUsername(value) {
  return /^[a-zA-Z0-9._-]{3,32}$/.test(String(value || "").trim());
}

export function isTime(value) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(String(value || ""));
}

export const PASSWORD_RULES = [
  { key: "length", label: "At least 8 characters", test: (p) => p.length >= 8 },
  { key: "lower", label: "One lowercase letter", test: (p) => /[a-z]/.test(p) },
  { key: "upper", label: "One uppercase letter", test: (p) => /[A-Z]/.test(p) },
  { key: "number", label: "One number", test: (p) => /\d/.test(p) },
  {
    key: "symbol",
    label: "One symbol (e.g. ! @ # $)",
    test: (p) => /[^A-Za-z0-9]/.test(p),
  },
];

export function passwordChecks(password) {
  const p = String(password || "");
  return PASSWORD_RULES.map((r) => ({
    key: r.key,
    label: r.label,
    passed: r.test(p),
  }));
}

// Returns { score: 0-4, label, percent } for the strength meter.
export function passwordStrength(password) {
  const p = String(password || "");
  if (!p) return { score: 0, label: "Too short", percent: 0 };
  const passed = passwordChecks(p).filter((c) => c.passed).length;
  let score = Math.max(0, passed - 1); // 0..4
  if (p.length < 8) score = Math.min(score, 1);
  if (p.length >= 14 && passed >= 4) score = 4;
  const labels = ["Very weak", "Weak", "Fair", "Good", "Strong"];
  return { score, label: labels[score], percent: (score / 4) * 100 || 8 };
}

export function validateNewPassword({ current, next, confirm }) {
  const errors = {};
  if (!current) errors.current = "Enter your current password.";
  if (!next) {
    errors.next = "Enter a new password.";
  } else if (passwordChecks(next).some((c) => !c.passed)) {
    errors.next = "New password does not meet all requirements.";
  } else if (current && next === current) {
    errors.next = "New password must be different from the current one.";
  }
  if (!confirm) {
    errors.confirm = "Confirm your new password.";
  } else if (next !== confirm) {
    errors.confirm = "Passwords do not match.";
  }
  return errors;
}
