// Geometry helpers for the lightweight SVG charts (no Vue, unit-testable).

// Round a maximum up to a "nice" axis value (1, 2, 2.5, 5, 10 × 10^k).
export function niceMax(value) {
  const v = Number(value);
  if (!Number.isFinite(v) || v <= 0) return 1;
  const exp = Math.floor(Math.log10(v));
  const base = Math.pow(10, exp);
  const frac = v / base;
  const steps = [1, 2, 2.5, 5, 10];
  const step = steps.find((s) => frac <= s + 1e-9) || 10;
  return step * base;
}

export function niceTicks(max, count = 4) {
  const top = niceMax(max);
  const ticks = [];
  for (let i = 0; i <= count; i++) ticks.push((top / count) * i);
  return ticks;
}

export function scaleLinear(domainMin, domainMax, rangeMin, rangeMax) {
  const span = domainMax - domainMin || 1;
  return (v) => rangeMin + ((v - domainMin) / span) * (rangeMax - rangeMin);
}

// Smooth path through points using Catmull-Rom → cubic Bézier conversion.
// Control-point Y is clamped to [minY, maxY] so curves never overshoot the plot.
export function smoothPath(
  points,
  minY = -Infinity,
  maxY = Infinity,
  tension = 1
) {
  if (!points.length) return "";
  if (points.length === 1) return `M${points[0].x},${points[0].y}`;
  const clampY = (y) => Math.min(maxY, Math.max(minY, y));
  let d = `M${points[0].x},${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] || points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] || p2;
    const c1x = p1.x + ((p2.x - p0.x) / 6) * tension;
    const c1y = clampY(p1.y + ((p2.y - p0.y) / 6) * tension);
    const c2x = p2.x - ((p3.x - p1.x) / 6) * tension;
    const c2y = clampY(p2.y - ((p3.y - p1.y) / 6) * tension);
    d += ` C${round(c1x)},${round(c1y)} ${round(c2x)},${round(c2y)} ${p2.x},${
      p2.y
    }`;
  }
  return d;
}

export function areaPath(points, baselineY, minY, maxY, tension = 1) {
  if (!points.length) return "";
  const line = smoothPath(points, minY, maxY, tension);
  const last = points[points.length - 1];
  const first = points[0];
  return `${line} L${last.x},${baselineY} L${first.x},${baselineY} Z`;
}

function round(n) {
  return Math.round(n * 100) / 100;
}

// Segments for a donut drawn with stroke-dasharray on a circle of radius r.
// Returns [{ dash, gap, offset, fraction }] where offset is the negative start length.
export function donutSegments(values, radius, gapLength = 3) {
  const total = values.reduce((a, b) => a + Math.max(0, Number(b) || 0), 0);
  const circumference = 2 * Math.PI * radius;
  if (total <= 0) return [];
  const nonZero = values.filter((v) => Number(v) > 0).length;
  const gap = nonZero > 1 ? gapLength : 0;
  let cursor = 0;
  return values.map((v) => {
    const value = Math.max(0, Number(v) || 0);
    const fraction = value / total;
    const full = fraction * circumference;
    const dash = Math.max(0, full - gap);
    const seg = { dash, gap: circumference - dash, offset: -cursor, fraction };
    cursor += full;
    return seg;
  });
}

export function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}
