// Offline avatar generator. Replaces the defunct via.placeholder.com images
// with an inline SVG data URI (gradient circle + initials), so avatars never
// depend on an external service.
import { initials } from "./format";

const PALETTE = [
  ["#ff416c", "#ff4b2b"],
  ["#8e2de2", "#4a00e0"],
  ["#11998e", "#38ef7d"],
  ["#f7971e", "#ffb347"],
  ["#2193b0", "#6dd5ed"],
  ["#ee0979", "#ff6a00"],
  ["#614385", "#516395"],
];

function hash(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) >>> 0;
  }
  return h;
}

export function avatarFor(name = "?", size = 96) {
  const label = initials(name);
  const [c1, c2] = PALETTE[hash(String(name)) % PALETTE.length];
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 96 96">` +
    `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>` +
    `<rect width="96" height="96" fill="url(#g)"/>` +
    `<text x="48" y="48" dy=".35em" text-anchor="middle" font-family="Montserrat,Arial,sans-serif" ` +
    `font-size="36" font-weight="700" fill="#fff">${label}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

// A neutral "receipt" illustration used by the demo activation requests.
export function demoReceipt(amount = 0, name = "") {
  const safeName = String(name).replace(/[<>&"']/g, "");
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="480" viewBox="0 0 360 480">` +
    `<rect width="360" height="480" fill="#15151a"/>` +
    `<rect x="20" y="20" width="320" height="440" rx="16" fill="#1f1f27" stroke="#ff416c" stroke-opacity=".5"/>` +
    `<text x="180" y="70" text-anchor="middle" font-family="Arial" font-size="20" font-weight="700" fill="#ff416c">DEMO RECEIPT</text>` +
    `<text x="180" y="100" text-anchor="middle" font-family="Arial" font-size="12" fill="#9aa3ad">Sample image — not a real payment proof</text>` +
    `<line x1="40" y1="124" x2="320" y2="124" stroke="#333" stroke-dasharray="4 4"/>` +
    `<text x="40" y="170" font-family="Arial" font-size="14" fill="#c0c0c0">Trainee</text>` +
    `<text x="320" y="170" text-anchor="end" font-family="Arial" font-size="14" fill="#fff">${safeName}</text>` +
    `<text x="40" y="210" font-family="Arial" font-size="14" fill="#c0c0c0">Amount</text>` +
    `<text x="320" y="210" text-anchor="end" font-family="Arial" font-size="18" font-weight="700" fill="#ffb020">${
      Number(amount) || 0
    } EGP</text>` +
    `<text x="40" y="250" font-family="Arial" font-size="14" fill="#c0c0c0">Status</text>` +
    `<text x="320" y="250" text-anchor="end" font-family="Arial" font-size="14" fill="#2ecc71">Completed</text>` +
    `<line x1="40" y1="280" x2="320" y2="280" stroke="#333" stroke-dasharray="4 4"/>` +
    `<rect x="40" y="310" width="280" height="90" rx="8" fill="#2a2a33"/>` +
    `<text x="180" y="362" text-anchor="middle" font-family="Arial" font-size="14" fill="#6b7280">Transfer confirmation</text>` +
    `</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
