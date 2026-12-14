// Lightweight client-side session store.
//
// IMPORTANT: the original project has no authentication backend (the login
// page redirected to /home for any input). This store keeps that contract but
// makes the session explicit so the router can guard pages and Guest Demo
// Mode can be a separate, read-only role. To connect a real API, replace the
// body of `loginAdmin` with an HTTP call and only create the session when the
// server accepts the credentials.
import { reactive } from "vue";
import {
  readJSON,
  writeJSON,
  readSession,
  writeSession,
  removeSession,
} from "../utils/storage";
import { STORAGE_KEYS } from "../config";
import { closeSidebar } from "./ui";

function browserName() {
  const ua = (typeof navigator !== "undefined" && navigator.userAgent) || "";
  if (/Edg\//.test(ua)) return "Edge";
  if (/OPR\//.test(ua)) return "Opera";
  if (/Chrome\//.test(ua)) return "Chrome";
  if (/Firefox\//.test(ua)) return "Firefox";
  if (/Safari\//.test(ua)) return "Safari";
  return "Unknown browser";
}

export const auth = reactive({
  session: readSession(STORAGE_KEYS.session, null),
  get isAuthenticated() {
    return !!this.session;
  },
  get isGuest() {
    return !!this.session && this.session.role === "guest";
  },
  get isAdmin() {
    return !!this.session && this.session.role === "admin";
  },
});

function recordLogin(entry) {
  const history = readJSON(STORAGE_KEYS.loginHistory, []);
  history.unshift({
    ...entry,
    browser: browserName(),
    at: new Date().toISOString(),
  });
  writeJSON(STORAGE_KEYS.loginHistory, history.slice(0, 10));
}

export function getLoginHistory() {
  return readJSON(STORAGE_KEYS.loginHistory, []);
}

export function startSession(session) {
  auth.session = session;
  writeSession(STORAGE_KEYS.session, session);
}

// Resolves when the session is created; rejects with an Error(message) on failure.
export async function loginAdmin({ username, password }) {
  const user = String(username || "").trim();
  if (!user || !password) {
    throw new Error("Enter both your username and password.");
  }
  // TODO(api): authenticate against the backend here.
  startSession({
    role: "admin",
    username: user,
    loginAt: new Date().toISOString(),
  });
  recordLogin({ role: "admin", username: user });
}

export function loginGuest() {
  startSession({
    role: "guest",
    username: "guest",
    loginAt: new Date().toISOString(),
  });
  recordLogin({ role: "guest", username: "guest" });
}

export function logout() {
  auth.session = null;
  removeSession(STORAGE_KEYS.session);
  closeSidebar();
}

// Used by write handlers: returns false (and the caller should show feedback)
// when the current session is not allowed to modify data.
export function canWrite() {
  return auth.isAdmin;
}
