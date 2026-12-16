// Persisted application settings (localStorage) with live appearance application.
import { reactive } from "vue";
import { readJSON, writeJSON, removeKey } from "../utils/storage";
import { STORAGE_KEYS } from "../config";

// Settings are stored per account scope: the administrator keeps the original
// key; every member gets their own key, so members never share preferences.
let scopeKey = STORAGE_KEYS.settings;
let scopeRole = "admin";

export function memberScopeKey(userId) {
  return STORAGE_KEYS.memberSettingsPrefix + userId;
}

export function defaultSettings(role = scopeRole) {
  if (role === "member") return defaultMemberSettings();
  return {
    general: {
      gymName: "Anubis Gym",
      tagline: "Forge your legacy",
      email: "info@anubisgym.test",
      phone: "+20 100 000 0000",
      address: "Aswan, Egypt",
      timezone: "Africa/Cairo",
      currency: "EGP",
      language: "en",
      openTime: "06:00",
      closeTime: "23:00",
      workingDays: ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu"],
    },
    profile: {
      firstName: "Admin",
      lastName: "User",
      email: "admin@anubisgym.test",
      phone: "",
      bio: "",
      avatar: "", // data URL (resized) or empty
    },
    account: {
      username: "admin",
      recoveryEmail: "",
    },
    notifications: {
      toasts: true,
      newRegistrations: true,
      payments: true,
      pendingRequests: true,
      equipment: true,
      messages: true,
      weeklyDigest: false,
      urgentEmail: false,
    },
    appearance: {
      fontSize: "default", // small | default | large
      density: "comfortable", // comfortable | compact
      animations: true,
      glass: true,
      highContrast: false,
    },
    security: {
      sessionTimeoutMin: 30, // 0 = never
      twoFactor: false,
      loginAlerts: true,
    },
  };
}

// Member preferences. Gym-wide and administrator settings do not exist here.
function defaultMemberSettings() {
  return {
    general: {},
    profile: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      bio: "",
      avatar: "",
    },
    account: { username: "", recoveryEmail: "" },
    preferences: { language: "en", timezone: "Africa/Cairo" },
    notifications: {
      toasts: true,
      applicationUpdates: true,
      messages: true,
      announcements: true,
      membershipReminders: true,
    },
    appearance: {
      fontSize: "default",
      density: "comfortable",
      animations: true,
      glass: true,
      highContrast: false,
    },
    security: {
      sessionTimeoutMin: 30,
      twoFactor: false,
      loginAlerts: true,
    },
  };
}

function mergeDeep(base, extra) {
  const out = Array.isArray(base) ? [...base] : { ...base };
  if (!extra || typeof extra !== "object") return out;
  Object.keys(extra).forEach((key) => {
    const b = base[key];
    const e = extra[key];
    if (
      b &&
      typeof b === "object" &&
      !Array.isArray(b) &&
      e &&
      typeof e === "object"
    ) {
      out[key] = mergeDeep(b, e);
    } else if (e !== undefined && (b === undefined || typeof b === typeof e)) {
      out[key] = e;
    }
  });
  return out;
}

export const settings = reactive(
  mergeDeep(defaultSettings("admin"), readJSON(STORAGE_KEYS.settings, {}))
);

function persist() {
  return writeJSON(scopeKey, JSON.parse(JSON.stringify(settings)));
}

// Switch the active settings to another account scope (called by the auth
// store on login/logout). Replaces every section so nothing leaks across users.
export function switchSettingsScope(role, userId) {
  scopeRole = role === "member" ? "member" : "admin";
  scopeKey =
    scopeRole === "member" && userId
      ? memberScopeKey(userId)
      : STORAGE_KEYS.settings;
  const next = mergeDeep(defaultSettings(scopeRole), readJSON(scopeKey, {}));
  Object.keys(settings).forEach((k) => {
    if (!(k in next)) delete settings[k];
  });
  Object.keys(next).forEach((k) => {
    settings[k] = next[k];
  });
  applyAppearance();
}

const FONT_SIZES = { small: "15px", default: "16px", large: "17.5px" };

export function applyAppearance() {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  const a = settings.appearance;
  root.style.fontSize = FONT_SIZES[a.fontSize] || FONT_SIZES.default;
  root.dataset.density = a.density;
  root.dataset.motion = a.animations ? "on" : "off";
  root.dataset.glass = a.glass ? "on" : "off";
  root.dataset.contrast = a.highContrast ? "high" : "normal";
}

// Replace the values of one section and persist. Returns true if stored.
export function saveSection(section, values) {
  settings[section] = mergeDeep(settings[section], values);
  const ok = persist();
  if (section === "appearance") applyAppearance();
  return ok;
}

export function resetSettings() {
  const fresh = defaultSettings(scopeRole);
  Object.keys(fresh).forEach((k) => {
    settings[k] = fresh[k];
  });
  removeKey(scopeKey);
  applyAppearance();
}

export function exportSettingsJSON() {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      settings: JSON.parse(JSON.stringify(settings)),
    },
    null,
    2
  );
}

export function adminFullName() {
  const p = settings.profile;
  return (
    [p.firstName, p.lastName].filter(Boolean).join(" ").trim() ||
    "Administrator"
  );
}

// Apply once on load so the saved appearance is active before first paint of the shell.
applyAppearance();
