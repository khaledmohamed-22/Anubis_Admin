// Small, dependency-free formatting helpers (no Vue imports so they can be unit tested).

export function formatNumber(value, options) {
  const n = Number(value);
  return new Intl.NumberFormat("en-US", options).format(
    Number.isFinite(n) ? n : 0
  );
}

export function formatCurrency(value, currency = "EGP") {
  return `${formatNumber(Math.round(Number(value) || 0))} ${currency}`;
}

export function formatCompact(value) {
  return formatNumber(value, { notation: "compact", maximumFractionDigits: 1 });
}

function toDate(input) {
  const d = input instanceof Date ? input : new Date(input);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function formatDate(input, options) {
  const d = toDate(input);
  if (!d) return "—";
  return d.toLocaleDateString(
    "en-US",
    options || { year: "numeric", month: "short", day: "numeric" }
  );
}

export function formatTime(input) {
  const d = toDate(input);
  if (!d) return "";
  return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

export function formatDateTime(input) {
  const d = toDate(input);
  if (!d) return "—";
  return `${formatDate(d)}, ${formatTime(d)}`;
}

export function formatFullDate(input = new Date()) {
  return formatDate(input, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function timeAgo(input, now = new Date()) {
  const d = toDate(input);
  if (!d) return "";
  const seconds = Math.round((now.getTime() - d.getTime()) / 1000);
  if (seconds < 0) return "just now";
  if (seconds < 45) return "just now";
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(d, { month: "short", day: "numeric" });
}

// "Today" / "Yesterday" / "Mon, Dec 8" style separators for chat history.
export function dayLabel(input, now = new Date()) {
  const d = toDate(input);
  if (!d) return "";
  const startOf = (x) =>
    new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diffDays = Math.round((startOf(now) - startOf(d)) / 86400000);
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  return formatDate(d, { weekday: "short", month: "short", day: "numeric" });
}

export function greeting(now = new Date()) {
  const h = now.getHours();
  if (h < 5) return "Working late";
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

export function initials(name = "") {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function formatBytes(bytes) {
  const n = Number(bytes) || 0;
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function fullName(person) {
  const n = person && person.name;
  if (!n) return "Unknown";
  return [n.first_name, n.last_name].filter(Boolean).join(" ") || "Unknown";
}
