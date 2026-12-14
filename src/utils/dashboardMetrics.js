// Pure functions that turn raw API arrays into dashboard figures.
// Everything here is derived from real responses; when the API does not
// provide the needed fields the function says so (null / hasDates:false) and
// the dashboard falls back to clearly labelled demo data.
import { fullName } from "./format";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export function monthLabels(count, now = new Date()) {
  const labels = [];
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    labels.push(MONTHS[d.getMonth()]);
  }
  return labels;
}

function planOf(trainee) {
  const p = trainee && trainee.SubscriptionPlan;
  if (!p) return null;
  return typeof p === "object" ? p : { _id: p, name: null };
}

export function memberStats(trainees = []) {
  const total = trainees.length;
  const withPlan = trainees.filter((t) => planOf(t)).length;
  const hasFlag = trainees.some((t) => typeof t.is_Subscribed === "boolean");
  const active = hasFlag
    ? trainees.filter((t) => t.is_Subscribed === true).length
    : withPlan;
  return { total, active, withPlan, inactive: Math.max(0, total - active) };
}

export function coachStats(coaches = []) {
  const total = coaches.length;
  const verified = coaches.filter((c) => c.is_verified).length;
  return { total, verified, unverified: total - verified };
}

// New registrations and cumulative total per month. Requires createdAt values.
export function registrationsByMonth(
  trainees = [],
  months = 6,
  now = new Date()
) {
  const dated = trainees
    .map((t) => (t.createdAt ? new Date(t.createdAt) : null))
    .filter((d) => d && !Number.isNaN(d.getTime()));
  const hasDates = dated.length > 0 && dated.length >= trainees.length * 0.5;
  const labels = monthLabels(months, now);
  if (!hasDates) return { hasDates: false, labels, added: [], cumulative: [] };

  const start = new Date(now.getFullYear(), now.getMonth() - (months - 1), 1);
  const added = new Array(months).fill(0);
  let before = 0;
  dated.forEach((d) => {
    if (d < start) {
      before += 1;
      return;
    }
    const idx =
      (d.getFullYear() - start.getFullYear()) * 12 +
      (d.getMonth() - start.getMonth());
    if (idx >= 0 && idx < months) added[idx] += 1;
  });
  const cumulative = [];
  let running = before;
  added.forEach((n) => {
    running += n;
    cumulative.push(running);
  });
  return { hasDates: true, labels, added, cumulative };
}

export function planDistribution(trainees = [], plans = []) {
  const counts = new Map();
  const planNameById = new Map(plans.map((p) => [String(p._id), p.name]));
  trainees.forEach((t) => {
    const p = planOf(t);
    let name = "No plan";
    if (p) name = p.name || planNameById.get(String(p._id)) || "Unnamed plan";
    counts.set(name, (counts.get(name) || 0) + 1);
  });
  return Array.from(counts, ([label, value]) => ({ label, value })).sort(
    (a, b) => b.value - a.value
  );
}

export function activityBuckets(trainees = []) {
  const buckets = [
    { label: "No visits", min: 0, max: 0, value: 0 },
    { label: "1–5 days", min: 1, max: 5, value: 0 },
    { label: "6–10 days", min: 6, max: 10, value: 0 },
    { label: "11–20 days", min: 11, max: 20, value: 0 },
    { label: "21+ days", min: 21, max: Infinity, value: 0 },
  ];
  trainees.forEach((t) => {
    const days = Number(t.gone_Days) || 0;
    const b = buckets.find((x) => days >= x.min && days <= x.max);
    if (b) b.value += 1;
  });
  return buckets;
}

export function effortBreakdown(trainees = []) {
  const counts = new Map();
  trainees.forEach((t) => {
    const key = t.effort_level || "Not set";
    counts.set(key, (counts.get(key) || 0) + 1);
  });
  return Array.from(counts, ([label, value]) => ({ label, value })).sort(
    (a, b) => b.value - a.value
  );
}

// Estimated monthly recurring revenue from subscribed trainees whose populated
// plan carries price + duration. Returns null if the data isn't available.
export function estimateMonthlyRevenue(trainees = []) {
  let sum = 0;
  let counted = 0;
  trainees.forEach((t) => {
    const p = planOf(t);
    const subscribed =
      typeof t.is_Subscribed === "boolean" ? t.is_Subscribed : !!p;
    if (!p || !subscribed) return;
    const price = Number(p.price);
    const days = Number(p.duration_days);
    if (
      Number.isFinite(price) &&
      price > 0 &&
      Number.isFinite(days) &&
      days > 0
    ) {
      sum += (price / days) * 30;
      counted += 1;
    }
  });
  return counted > 0 ? { amount: Math.round(sum), counted } : null;
}

export function recentRegistrations(trainees = [], limit = 5) {
  const withDate = trainees.some((t) => t.createdAt);
  const list = withDate
    ? [...trainees].sort(
        (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
      )
    : [...trainees].reverse(); // APIs usually append new records last
  return list.slice(0, limit).map((t) => ({
    id: t._id,
    name: fullName(t),
    image: t.profile_Image || "",
    plan: planOf(t) ? planOf(t).name || "Plan assigned" : "No plan",
    date: t.createdAt || null,
  }));
}

export const CONDITIONS = ["New", "Good", "Fair", "Needs Repair"];

export function inventoryStats(items = []) {
  const byCondition = CONDITIONS.map((label) => ({
    label,
    value: items
      .filter((i) => i.condition === label)
      .reduce((s, i) => s + (Number(i.quantity) || 0), 0),
  }));
  const totalQty = items.reduce((s, i) => s + (Number(i.quantity) || 0), 0);
  const needsRepair = items.filter((i) => i.condition === "Needs Repair");
  return { types: items.length, totalQty, byCondition, needsRepair };
}
