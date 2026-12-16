// Client-side session store with three explicit roles:
//   "admin"  - administrator (full existing dashboard)
//   "member" - gym member (Member Portal, own data only)
//   "guest"  - Guest Demo Mode (read-only, no private member/admin data)
//
// IMPORTANT: the original project has no authentication backend (the admin
// login accepts any non-empty credentials; see loginAdmin). The member login
// goes through services/member (development mock today). Route guards and
// these helpers only control the UI. Real authorization MUST be enforced by the
// backend on every protected operation.
import { reactive } from "vue";
import {
  readJSON,
  writeJSON,
  removeKey,
  readSession,
  writeSession,
  removeSession,
} from "../utils/storage";
import { STORAGE_KEYS } from "../config";
import { closeSidebar } from "./ui";
import { switchSettingsScope } from "./settings";
import { backend } from "../services/member/backend";
import { demoMemberSessionFields } from "../data/demoMember";

const REMEMBER_DAYS = 14;

function browserName() {
  const ua = (typeof navigator !== "undefined" && navigator.userAgent) || "";
  if (/Edg\//.test(ua)) return "Edge";
  if (/OPR\//.test(ua)) return "Opera";
  if (/Chrome\//.test(ua)) return "Chrome";
  if (/Firefox\//.test(ua)) return "Firefox";
  if (/Safari\//.test(ua)) return "Safari";
  return "Unknown browser";
}

// Build the member session from a backend snapshot. Never contains a password,
// a hash or a document.
export function buildMemberSession(snapshot) {
  return {
    role: "member",
    userId: snapshot.userId,
    username: snapshot.username,
    profile: { ...snapshot.profile },
    applicationId: snapshot.applicationId,
    applicationStatus: snapshot.applicationStatus,
    canResubmit: !!snapshot.canResubmit,
    membershipStatus: snapshot.membershipStatus,
    loginAt: new Date().toISOString(),
  };
}

function restoreSession() {
  const stored = readSession(STORAGE_KEYS.session, null);
  let session = stored;
  if (!session) {
    const remembered = readJSON(STORAGE_KEYS.memberRemember, null);
    if (remembered && remembered.userId && remembered.expires > Date.now()) {
      try {
        const snap = backend.peekSnapshot(remembered.userId);
        if (snap) session = buildMemberSession(snap);
      } catch (_e) {
        /* real backend: restoring needs a token refresh, not implemented */
      }
    }
  }
  if (session && session.role === "guest") {
    // Guest Demo Mode carries sample member fields so the Member Portal demo
    // can render. It is still a guest: no member permissions.
    return {
      ...demoMemberSessionFields(),
      portal: "admin",
      ...session,
      profile: demoMemberSessionFields().profile,
    };
  }
  if (session && session.role === "member") {
    // The account may have been removed or changed since this session was saved.
    try {
      const snap = backend.peekSnapshot(session.userId);
      if (!snap) return null;
      return {
        ...session,
        ...buildMemberSession(snap),
        loginAt: session.loginAt,
      };
    } catch (_e) {
      return session;
    }
  }
  return session;
}

export const auth = reactive({
  session: restoreSession(),
  get isAuthenticated() {
    return !!this.session;
  },
  get role() {
    return this.session ? this.session.role : "";
  },
  get isGuest() {
    return !!this.session && this.session.role === "guest";
  },
  get isAdmin() {
    return !!this.session && this.session.role === "admin";
  },
  get isMember() {
    return !!this.session && this.session.role === "member";
  },
  get isApprovedMember() {
    return this.isMember && this.session.applicationStatus === "approved";
  },
  // Which half of the app a guest is looking at ("member" | "admin").
  // Never null: lets templates read fields while the session is being cleared
  get safe() {
    return this.session || {};
  },
  get portal() {
    if (!this.session) return "";
    if (this.session.role === "member") return "member";
    if (this.session.role === "guest") return this.session.portal || "admin";
    return "admin";
  },
  get inMemberPortal() {
    return this.portal === "member";
  },
  get userId() {
    return this.session ? this.session.userId || "" : "";
  },
});

// Settings follow the account, so load the right scope for a restored session.
switchSettingsScope(
  auth.session ? auth.session.role : "admin",
  auth.session ? auth.session.userId : ""
);

function recordLogin(entry) {
  const key = entry.userId
    ? `${STORAGE_KEYS.loginHistory}.${entry.userId}`
    : STORAGE_KEYS.loginHistory;
  const history = readJSON(key, []);
  history.unshift({
    role: entry.role,
    username: entry.username,
    browser: browserName(),
    at: new Date().toISOString(),
  });
  writeJSON(key, history.slice(0, 10));
}

export function getLoginHistory() {
  const key = auth.userId
    ? `${STORAGE_KEYS.loginHistory}.${auth.userId}`
    : STORAGE_KEYS.loginHistory;
  return readJSON(key, []);
}

export function startSession(session) {
  auth.session = session;
  writeSession(STORAGE_KEYS.session, session);
  switchSettingsScope(session.role, session.userId);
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

export async function loginMember({ identifier, password, remember = false }) {
  const id = String(identifier || "").trim();
  if (!id || !password) {
    throw new Error("Enter your email or username and your password.");
  }
  const snapshot = await backend.login({ identifier: id, password });
  const session = buildMemberSession(snapshot);
  startSession(session);
  if (remember) {
    writeJSON(STORAGE_KEYS.memberRemember, {
      userId: session.userId,
      expires: Date.now() + REMEMBER_DAYS * 86400000,
    });
  } else {
    removeKey(STORAGE_KEYS.memberRemember);
  }
  recordLogin({
    role: "member",
    username: session.username,
    userId: session.userId,
  });
  return session;
}

// A member session after registration: the account was just created.
export function startMemberSessionFromSnapshot(snapshot) {
  startSession(buildMemberSession(snapshot));
  recordLogin({
    role: "member",
    username: snapshot.username,
    userId: snapshot.userId,
  });
}

// Re-read the account state (application/membership status) so UI and guards
// follow decisions made by an administrator. Synchronous with the mock.
export function syncMemberSession() {
  if (!auth.isMember) return;
  let snap = null;
  try {
    snap = backend.peekSnapshot(auth.session.userId);
  } catch (_e) {
    return;
  }
  if (!snap) {
    logout();
    return;
  }
  const next = {
    ...auth.session,
    ...buildMemberSession(snap),
    loginAt: auth.session.loginAt,
  };
  const changed = JSON.stringify(next) !== JSON.stringify(auth.session);
  if (changed) {
    auth.session = next;
    writeSession(STORAGE_KEYS.session, next);
  }
}

// `portal` says which demo the guest asked for: "admin" (default) or "member".
export function loginGuest(portal = "admin") {
  startSession({
    role: "guest",
    username: "guest",
    portal: portal === "member" ? "member" : "admin",
    ...demoMemberSessionFields(),
    loginAt: new Date().toISOString(),
  });
  recordLogin({ role: "guest", username: "guest" });
}

// A guest may browse both demos; the router calls this as they move between them.
export function setGuestPortal(portal) {
  if (!auth.isGuest || auth.session.portal === portal) return;
  auth.session = { ...auth.session, portal };
  writeSession(STORAGE_KEYS.session, auth.session);
}

export function logout() {
  auth.session = null;
  removeSession(STORAGE_KEYS.session);
  removeKey(STORAGE_KEYS.memberRemember);
  switchSettingsScope("admin", "");
  closeSidebar();
}

// Where each role lands after signing in (or when it opens "home").
export function homeFor(session = auth.session) {
  if (!session) return "/";
  if (session.role === "guest") {
    return session.portal === "member" ? "/member/dashboard" : "/home";
  }
  if (session.role === "member") {
    return session.applicationStatus === "approved"
      ? "/member/dashboard"
      : "/member/application-status";
  }
  return "/home";
}

// Used by write handlers: returns false (and the caller should show feedback)
// when the current session is not allowed to modify data.
export function canWrite() {
  return auth.isAdmin;
}
