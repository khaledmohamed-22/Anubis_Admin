// ============================================================================
// DEVELOPMENT MOCK BACKEND for the Member Portal.
//
// The project has no endpoints for member accounts, registration applications,
// document review, member messaging or member notifications. Until those exist
// this adapter keeps the UI usable and testable. It is NOT a real backend:
//
//  * Data lives in this browser only (localStorage key STORAGE_KEYS.memberDb).
//  * Passwords are never stored. Only a salted PBKDF2 hash is kept.
//  * Uploaded document FILES are never persisted. They are held in memory for
//    the lifetime of the page; after a reload only the metadata remains and the
//    preview is reported as unavailable. A real backend stores files securely
//    on the server.
//  * Every function takes an `actor` ({ role, userId }) and enforces the same
//    authorization rules a real API must enforce on the server. Client-side
//    route guards alone are not security.
//
// The service modules in services/member/*.js are the only code that should
// import this file, so swapping in a real API means re-implementing those.
// ============================================================================
import { readJSON, writeJSON, removeKey } from "../../utils/storage";
import {
  STORAGE_KEYS,
  DOCUMENT_REQUIREMENTS,
  DOCUMENT_RULES,
} from "../../config";
import {
  APPLICATION_STATUS as S,
  DOCUMENT_STATUS as D,
  MEMBERSHIP_STATUS as M,
  EDITABLE_STATUSES,
} from "./constants";

export const latency = { min: 120, max: 320 };
const wait = () =>
  latency.max <= 0
    ? Promise.resolve()
    : new Promise((resolve) =>
        setTimeout(
          resolve,
          latency.min + Math.random() * (latency.max - latency.min)
        )
      );

// --- helpers ----------------------------------------------------------------
const uid = (prefix) =>
  `${prefix}_${Date.now().toString(36)}${Math.random()
    .toString(36)
    .slice(2, 8)}`;
const nowISO = () => new Date().toISOString();
const clone = (value) => JSON.parse(JSON.stringify(value));
const norm = (value) =>
  String(value || "")
    .trim()
    .toLowerCase();

export class ServiceError extends Error {
  constructor(message, code = "error") {
    super(message);
    this.name = "ServiceError";
    this.code = code;
  }
}
const forbidden = () =>
  new ServiceError("You don't have permission to do that.", "forbidden");
const notFound = (what = "Record") =>
  new ServiceError(`${what} was not found.`, "not_found");

function assertAdmin(actor) {
  if (!actor || actor.role !== "admin") throw forbidden();
}
function assertMember(actor) {
  if (!actor || actor.role !== "member" || !actor.userId) throw forbidden();
}
function assertSelfOrAdmin(actor, userId) {
  if (!actor) throw forbidden();
  if (actor.role === "admin") return;
  if (actor.role === "member" && actor.userId === userId) return;
  throw forbidden();
}

// --- storage ----------------------------------------------------------------
function emptyDb() {
  return {
    version: 1,
    accounts: [],
    applications: [],
    notifications: [],
    threads: [],
    memberships: [],
    membershipEvents: [],
  };
}

function loadDb() {
  const stored = readJSON(STORAGE_KEYS.memberDb, null);
  if (stored && stored.version === 1 && Array.isArray(stored.accounts)) {
    return { ...emptyDb(), ...stored };
  }
  return emptyDb();
}

let db = loadDb();
const listeners = new Set();

// In-memory only. Never persisted (see header).
const fileStore = new Map();

function persist() {
  writeJSON(STORAGE_KEYS.memberDb, db);
  listeners.forEach((fn) => fn());
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

// Keep several tabs in sync (admin and member open side by side).
if (typeof window !== "undefined" && window.addEventListener) {
  window.addEventListener("storage", (event) => {
    if (event.key === STORAGE_KEYS.memberDb) {
      db = loadDb();
      listeners.forEach((fn) => fn());
    }
  });
}

export function resetMockBackend() {
  db = emptyDb();
  fileStore.clear();
  removeKey(STORAGE_KEYS.memberDb);
  listeners.forEach((fn) => fn());
}

// --- password hashing (WebCrypto PBKDF2) -----------------------------------
const toB64 = (buffer) => {
  let s = "";
  new Uint8Array(buffer).forEach((b) => {
    s += String.fromCharCode(b);
  });
  return btoa(s);
};
const fromB64 = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));

// Resolve WebCrypto without relying on `globalThis` (some webpack/babel setups
// replace it, which caused "Cannot read properties of undefined (reading 'crypto')").
import globalThis from "vue";
function getCrypto() {
  if (typeof window !== "undefined" && window.crypto) return window.crypto;
  if (typeof self !== "undefined" && self.crypto) return self.crypto;
  if (typeof globalThis !== "undefined" && globalThis.crypto)
    return globalThis.crypto;
  return null;
}

async function hashPassword(password, saltB64) {
  const c = getCrypto();
  const subtle = c && c.subtle;
  if (!subtle) {
    throw new ServiceError(
      "Secure password hashing needs HTTPS or localhost. Open the app from one of those.",
      "insecure_context"
    );
  }
  const key = await subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const bits = await subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: fromB64(saltB64),
      iterations: 100000,
      hash: "SHA-256",
    },
    key,
    256
  );
  return toB64(bits);
}

const newSalt = () => {
  const c = getCrypto();
  if (!c || !c.getRandomValues) {
    throw new ServiceError(
      "Secure random numbers are not available in this browser. Use a current browser over HTTPS or localhost.",
      "unsupported"
    );
  }
  return toB64(c.getRandomValues(new Uint8Array(16)));
};

// --- views of records (never leak hashes or File objects) ------------------
function publicProfile(account) {
  return {
    firstName: account.firstName,
    lastName: account.lastName,
    email: account.email,
    phone: account.phone,
    dateOfBirth: account.dateOfBirth || "",
    gender: account.gender || "",
    bio: account.bio || "",
    avatar: account.avatar || "",
  };
}

function snapshotFor(account) {
  const application = db.applications.find((a) => a.userId === account.id);
  const membership = db.memberships.find((m) => m.userId === account.id);
  return {
    userId: account.id,
    username: account.username,
    profile: publicProfile(account),
    applicationId: application ? application.id : null,
    applicationStatus: application ? application.status : S.DRAFT,
    canResubmit: application ? !!application.canResubmit : false,
    membershipStatus: membershipStatus(membership),
  };
}

function membershipStatus(membership) {
  if (!membership) return M.NONE;
  if (membership.status === M.ACTIVE && membership.endDate) {
    if (new Date(membership.endDate).getTime() < Date.now()) return M.EXPIRED;
  }
  return membership.status;
}

function viewDocument(doc) {
  return { ...clone(doc), previewAvailable: fileStore.has(doc.id) };
}

function viewApplication(app, { withMember = false } = {}) {
  const out = clone(app);
  out.documents = app.documents.map(viewDocument);
  if (withMember) {
    const account = db.accounts.find((a) => a.id === app.userId);
    out.member = account
      ? {
          userId: account.id,
          username: account.username,
          ...publicProfile(account),
        }
      : null;
  }
  return out;
}

function pushHistory(app, status, by, note) {
  app.history.push({ status, at: nowISO(), by, note: note || "" });
  app.status = status;
  app.updatedAt = nowISO();
}

function notify(recipient, { title, message, type = "info", link = "" }) {
  db.notifications.unshift({
    id: uid("n"),
    recipient,
    title,
    message,
    type,
    link,
    at: nowISO(),
    read: false,
  });
  if (db.notifications.length > 500) db.notifications.length = 500;
}

// --- validation shared with the UI -----------------------------------------
export function validateFileFor(file, requirementKey) {
  const requirement = DOCUMENT_REQUIREMENTS.find(
    (r) => r.key === requirementKey
  );
  const accept = (requirement && requirement.accept) || DOCUMENT_RULES.accept;
  if (!file || !file.name) return "Choose a file.";
  if (!accept.includes(file.type)) {
    return accept.includes("application/pdf")
      ? "Unsupported file type. Upload a PDF, JPG, PNG or WebP file."
      : "Unsupported file type. Upload a JPG, PNG or WebP image.";
  }
  if (file.size > DOCUMENT_RULES.maxMB * 1024 * 1024) {
    return `File is too large. The limit is ${DOCUMENT_RULES.maxMB} MB.`;
  }
  if (file.size === 0) return "This file is empty.";
  return "";
}

// ============================================================================
// Auth
// ============================================================================
export async function isIdentifierTaken({ email, username }) {
  await wait();
  return {
    email: !!email && db.accounts.some((a) => norm(a.email) === norm(email)),
    username:
      !!username &&
      db.accounts.some((a) => norm(a.username) === norm(username)),
  };
}

export async function login({ identifier, password }) {
  await wait();
  const id = norm(identifier);
  const account = db.accounts.find(
    (a) => norm(a.email) === id || norm(a.username) === id
  );
  // Same message for unknown user and wrong password (no account enumeration).
  const bad = new ServiceError(
    "Incorrect email/username or password.",
    "invalid_credentials"
  );
  if (!account) {
    // Do comparable work so timing does not reveal whether the account exists.
    try {
      await hashPassword(String(password || ""), newSalt());
    } catch (_e) {
      /* ignore */
    }
    throw bad;
  }
  const hash = await hashPassword(String(password || ""), account.salt);
  if (hash !== account.passwordHash) throw bad;
  return snapshotFor(account);
}

export async function getSnapshot(actor) {
  assertMember(actor);
  await wait();
  const account = db.accounts.find((a) => a.id === actor.userId);
  if (!account) throw notFound("Account");
  return snapshotFor(account);
}

// Synchronous read used by the router guard to keep the session fresh.
export function peekSnapshot(userId) {
  const account = db.accounts.find((a) => a.id === userId);
  return account ? snapshotFor(account) : null;
}

export async function changePassword(actor, { current, next }) {
  assertMember(actor);
  await wait();
  const account = db.accounts.find((a) => a.id === actor.userId);
  if (!account) throw notFound("Account");
  const currentHash = await hashPassword(String(current || ""), account.salt);
  if (currentHash !== account.passwordHash) {
    throw new ServiceError(
      "Your current password is incorrect.",
      "bad_password"
    );
  }
  account.salt = newSalt();
  account.passwordHash = await hashPassword(next, account.salt);
  persist();
}

// ============================================================================
// Documents (upload) and registration
// ============================================================================
// Simulates an upload with progress. The File is kept in memory only.
export async function uploadFile({ file, requirementKey, onProgress }) {
  const problem = validateFileFor(file, requirementKey);
  if (problem) throw new ServiceError(problem, "invalid_file");
  const steps = latency.max <= 0 ? 1 : 8;
  for (let i = 1; i <= steps; i++) {
    await wait();
    if (onProgress) onProgress(Math.round((i / steps) * 100));
  }
  const id = uid("doc");
  fileStore.set(id, file);
  return {
    id,
    requirementKey,
    name: file.name,
    size: file.size,
    type: file.type,
  };
}

export function discardUpload(id) {
  fileStore.delete(id);
}

export async function submitRegistration({
  profile,
  username,
  password,
  uploads,
}) {
  await wait();
  const p = profile || {};
  if (!norm(p.firstName) || !norm(p.lastName)) {
    throw new ServiceError("First and last name are required.", "invalid");
  }
  if (!norm(p.email) || !password) {
    throw new ServiceError("Email and password are required.", "invalid");
  }
  if (db.accounts.some((a) => norm(a.email) === norm(p.email))) {
    throw new ServiceError(
      "An account with this email already exists.",
      "email_taken"
    );
  }
  const uname = norm(username) || norm(p.email);
  if (db.accounts.some((a) => norm(a.username) === uname)) {
    throw new ServiceError("This username is already taken.", "username_taken");
  }
  const list = Array.isArray(uploads) ? uploads : [];
  const missing = DOCUMENT_REQUIREMENTS.filter(
    (r) => r.required && !list.some((u) => u.requirementKey === r.key)
  );
  if (missing.length) {
    throw new ServiceError(
      `Missing required document: ${missing.map((m) => m.label).join(", ")}.`,
      "missing_documents"
    );
  }
  list.forEach((u) => {
    if (!fileStore.has(u.id)) {
      throw new ServiceError(
        `The upload "${u.name}" expired. Please upload it again.`,
        "upload_expired"
      );
    }
  });

  const salt = newSalt();
  const account = {
    id: uid("usr"),
    role: "member",
    username: uname,
    email: String(p.email).trim(),
    firstName: String(p.firstName).trim(),
    lastName: String(p.lastName).trim(),
    phone: String(p.phone || "").trim(),
    dateOfBirth: p.dateOfBirth || "",
    gender: p.gender || "",
    bio: "",
    avatar: "",
    salt,
    passwordHash: await hashPassword(password, salt),
    createdAt: nowISO(),
  };
  db.accounts.push(account);

  const at = nowISO();
  const application = {
    id: uid("app"),
    userId: account.id,
    status: S.PENDING,
    submittedAt: at,
    updatedAt: at,
    adminFeedback: "",
    rejectionReason: "",
    canResubmit: false,
    requestedDocuments: [],
    documents: list.map((u) => ({
      id: u.id,
      requirementKey: u.requirementKey,
      name: u.name,
      size: u.size,
      type: u.type,
      status: D.UPLOADED,
      uploadedAt: at,
      reviewedAt: "",
      note: "",
    })),
    history: [
      {
        status: S.PENDING,
        at,
        by: "member",
        note: "Application submitted.",
      },
    ],
    adminNotes: [],
  };
  db.applications.push(application);

  notify("admin", {
    title: "New member application",
    message: `${account.firstName} ${account.lastName} submitted a registration application.`,
    type: "info",
    link: "/applications",
  });
  notify(account.id, {
    title: "Application submitted",
    message:
      "Your registration was received. An administrator will review your documents.",
    type: "info",
    link: "/member/application-status",
  });
  persist();
  return snapshotFor(account);
}

// ============================================================================
// Applications
// ============================================================================
export async function getMyApplication(actor) {
  assertMember(actor);
  await wait();
  const app = db.applications.find((a) => a.userId === actor.userId);
  return app ? viewApplication(app) : null;
}

export async function listApplications(actor) {
  assertAdmin(actor);
  await wait();
  return db.applications
    .map((a) => viewApplication(a, { withMember: true }))
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
}

export function pendingApplicationCount() {
  return db.applications.filter(
    (a) => a.status === S.PENDING || a.status === S.UNDER_REVIEW
  ).length;
}

export function applicationCounts() {
  const counts = { total: db.applications.length };
  Object.values(S).forEach((s) => {
    counts[s] = db.applications.filter((a) => a.status === s).length;
  });
  return counts;
}

function findApp(applicationId) {
  const app = db.applications.find((a) => a.id === applicationId);
  if (!app) throw notFound("Application");
  return app;
}

// Member uploads a replacement (or an additional) document.
export async function replaceDocument(actor, { requirementKey, upload }) {
  assertMember(actor);
  await wait();
  const app = db.applications.find((a) => a.userId === actor.userId);
  if (!app) throw notFound("Application");
  if (
    !EDITABLE_STATUSES.includes(app.status) &&
    !(app.status === S.REJECTED && app.canResubmit)
  ) {
    throw new ServiceError(
      "Documents can't be changed while your application is in this state.",
      "not_editable"
    );
  }
  if (!upload || !fileStore.has(upload.id)) {
    throw new ServiceError(
      "The upload expired. Please upload it again.",
      "upload_expired"
    );
  }
  const at = nowISO();
  const existing = app.documents.find(
    (d) => d.requirementKey === requirementKey
  );
  if (existing) {
    fileStore.delete(existing.id);
    app.documents = app.documents.filter((d) => d !== existing);
  }
  app.documents.push({
    id: upload.id,
    requirementKey,
    name: upload.name,
    size: upload.size,
    type: upload.type,
    status: D.UPLOADED,
    uploadedAt: at,
    reviewedAt: "",
    note: "",
  });
  app.updatedAt = at;
  persist();
  return viewApplication(app);
}

// Member sends the corrected application back for review.
export async function resubmitApplication(actor, { note } = {}) {
  assertMember(actor);
  await wait();
  const app = db.applications.find((a) => a.userId === actor.userId);
  if (!app) throw notFound("Application");
  const allowed =
    app.status === S.REQUIRES_DOCUMENTS ||
    (app.status === S.REJECTED && app.canResubmit);
  if (!allowed) {
    throw new ServiceError(
      "This application can't be resubmitted.",
      "not_allowed"
    );
  }
  const outstanding = app.documents.filter(
    (d) => d.status === D.REQUIRES_REPLACEMENT || d.status === D.REJECTED
  );
  if (outstanding.length) {
    throw new ServiceError(
      `Replace the documents marked for correction first (${outstanding.length} left).`,
      "outstanding_documents"
    );
  }
  const missing = DOCUMENT_REQUIREMENTS.filter(
    (r) => r.required && !app.documents.some((d) => d.requirementKey === r.key)
  );
  if (missing.length) {
    throw new ServiceError(
      `Upload the missing document: ${missing.map((m) => m.label).join(", ")}.`,
      "missing_documents"
    );
  }
  app.canResubmit = false;
  app.requestedDocuments = [];
  pushHistory(app, S.PENDING, "member", note || "Application resubmitted.");
  const account = db.accounts.find((a) => a.id === app.userId);
  notify("admin", {
    title: "Application resubmitted",
    message: `${
      account ? account.firstName + " " + account.lastName : "A member"
    } resubmitted their application.`,
    type: "info",
    link: "/applications",
  });
  persist();
  return viewApplication(app);
}

// Administrator review actions.
export async function reviewApplication(
  actor,
  {
    applicationId,
    action,
    note = "",
    reason = "",
    documentKeys = [],
    allowResubmit = true,
  }
) {
  assertAdmin(actor);
  await wait();
  const app = findApp(applicationId);
  const account = db.accounts.find((a) => a.id === app.userId);
  const by = actor.name || "administrator";
  const name = account ? account.firstName : "Member";

  if (note) app.adminNotes.push({ at: nowISO(), by, text: note });

  switch (action) {
    case "start_review": {
      if (app.status !== S.PENDING) {
        throw new ServiceError(
          "Only pending applications can be put under review.",
          "invalid_state"
        );
      }
      pushHistory(app, S.UNDER_REVIEW, by, "Review started.");
      app.documents.forEach((d) => {
        if (d.status === D.UPLOADED) d.status = D.UNDER_REVIEW;
      });
      notify(app.userId, {
        title: "Your application is under review",
        message: "An administrator started reviewing your documents.",
        type: "info",
        link: "/member/application-status",
      });
      break;
    }
    case "approve": {
      if (![S.PENDING, S.UNDER_REVIEW].includes(app.status)) {
        throw new ServiceError(
          "This application can't be approved in its current state.",
          "invalid_state"
        );
      }
      const unverified = DOCUMENT_REQUIREMENTS.filter(
        (r) =>
          r.required &&
          !app.documents.some(
            (d) => d.requirementKey === r.key && d.status === D.VERIFIED
          )
      );
      if (unverified.length) {
        throw new ServiceError(
          `Verify every required document before approving (${unverified
            .map((u) => u.label)
            .join(", ")}).`,
          "documents_not_verified"
        );
      }
      app.adminFeedback = note || "";
      app.rejectionReason = "";
      app.canResubmit = false;
      pushHistory(app, S.APPROVED, by, note || "Application approved.");
      notify(app.userId, {
        title: "Application approved",
        message: `Welcome to Anubis Gym, ${name}! Your application was approved.`,
        type: "success",
        link: "/member/dashboard",
      });
      break;
    }
    case "reject": {
      if (
        ![S.PENDING, S.UNDER_REVIEW, S.REQUIRES_DOCUMENTS].includes(app.status)
      ) {
        throw new ServiceError(
          "This application can't be rejected in its current state.",
          "invalid_state"
        );
      }
      if (!norm(reason)) {
        throw new ServiceError(
          "Give a reason so the member understands the decision.",
          "reason_required"
        );
      }
      app.rejectionReason = String(reason).trim();
      app.adminFeedback = note || "";
      app.canResubmit = !!allowResubmit;
      pushHistory(app, S.REJECTED, by, app.rejectionReason);
      notify(app.userId, {
        title: "Application rejected",
        message: `Your application was not approved. Reason: ${app.rejectionReason}`,
        type: "urgent",
        link: "/member/application-status",
      });
      break;
    }
    case "request_documents": {
      if (![S.PENDING, S.UNDER_REVIEW].includes(app.status)) {
        throw new ServiceError(
          "Additional documents can only be requested during review.",
          "invalid_state"
        );
      }
      if (!norm(note) && !documentKeys.length) {
        throw new ServiceError(
          "Say what is needed or pick the documents to replace.",
          "note_required"
        );
      }
      app.adminFeedback = note || "";
      app.requestedDocuments = [...documentKeys];
      app.documents.forEach((d) => {
        if (documentKeys.includes(d.requirementKey)) {
          d.status = D.REQUIRES_REPLACEMENT;
          d.reviewedAt = nowISO();
        }
      });
      pushHistory(
        app,
        S.REQUIRES_DOCUMENTS,
        by,
        note || "Additional documents requested."
      );
      notify(app.userId, {
        title: "Additional documents required",
        message: note || "Please upload the requested documents to continue.",
        type: "warning",
        link: "/member/documents",
      });
      break;
    }
    default:
      throw new ServiceError("Unknown review action.", "invalid_action");
  }
  persist();
  return viewApplication(app, { withMember: true });
}

export async function setDocumentStatus(
  actor,
  { applicationId, documentId, status, note = "" }
) {
  assertAdmin(actor);
  await wait();
  if (
    ![D.VERIFIED, D.REJECTED, D.REQUIRES_REPLACEMENT, D.UNDER_REVIEW].includes(
      status
    )
  ) {
    throw new ServiceError("Unknown document status.", "invalid");
  }
  const app = findApp(applicationId);
  const doc = app.documents.find((d) => d.id === documentId);
  if (!doc) throw notFound("Document");
  if ([S.APPROVED].includes(app.status)) {
    throw new ServiceError(
      "This application is already approved.",
      "invalid_state"
    );
  }
  doc.status = status;
  doc.note = note;
  doc.reviewedAt = nowISO();
  app.updatedAt = nowISO();
  persist();
  return viewApplication(app, { withMember: true });
}

// Short-lived object URL for previewing a document. The caller must revoke it.
export async function getDocumentPreview(actor, { applicationId, documentId }) {
  await wait();
  const app = findApp(applicationId);
  assertSelfOrAdmin(actor, app.userId);
  const doc = app.documents.find((d) => d.id === documentId);
  if (!doc) throw notFound("Document");
  const file = fileStore.get(doc.id);
  if (!file) {
    throw new ServiceError(
      "Preview unavailable. The development backend keeps files in memory only, so they are gone after a reload.",
      "preview_unavailable"
    );
  }
  return {
    url: URL.createObjectURL(file),
    name: doc.name,
    type: doc.type,
  };
}

// ============================================================================
// Profile
// ============================================================================
export async function getProfile(actor, userId) {
  assertSelfOrAdmin(actor, userId);
  await wait();
  const account = db.accounts.find((a) => a.id === userId);
  if (!account) throw notFound("Account");
  return publicProfile(account);
}

export async function updateProfile(actor, userId, values) {
  assertSelfOrAdmin(actor, userId);
  await wait();
  const account = db.accounts.find((a) => a.id === userId);
  if (!account) throw notFound("Account");
  if (
    values.email &&
    norm(values.email) !== norm(account.email) &&
    db.accounts.some(
      (a) => a.id !== userId && norm(a.email) === norm(values.email)
    )
  ) {
    throw new ServiceError(
      "Another account already uses this email.",
      "email_taken"
    );
  }
  [
    "firstName",
    "lastName",
    "email",
    "phone",
    "dateOfBirth",
    "gender",
    "bio",
    "avatar",
  ].forEach((k) => {
    if (values[k] !== undefined) account[k] = String(values[k]).trim();
  });
  persist();
  return snapshotFor(account);
}

// ============================================================================
// Membership (kept separate from application approval)
// ============================================================================
export async function getMembership(actor, userId) {
  assertSelfOrAdmin(actor, userId);
  await wait();
  const membership = db.memberships.find((m) => m.userId === userId);
  const events = db.membershipEvents
    .filter((e) => e.userId === userId)
    .sort((a, b) => new Date(b.at) - new Date(a.at));
  return {
    membership: membership
      ? { ...clone(membership), status: membershipStatus(membership) }
      : null,
    events: clone(events),
  };
}

// A member asks about a plan. This is an inquiry, never an activation.
export async function requestPlan(actor, { planId, planName }) {
  assertMember(actor);
  await wait();
  const account = db.accounts.find((a) => a.id === actor.userId);
  if (!account) throw notFound("Account");
  db.membershipEvents.push({
    id: uid("ev"),
    userId: actor.userId,
    type: "inquiry",
    planId: planId || "",
    planName,
    at: nowISO(),
    note: "Subscription inquiry sent to the gym.",
  });
  const thread = ensureThread(actor.userId);
  thread.messages.push({
    id: uid("m"),
    from: "member",
    text: `Hello, I'd like to subscribe to the "${planName}" plan. Please let me know the next steps.`,
    at: nowISO(),
    read: false,
  });
  notify("admin", {
    title: "Subscription inquiry",
    message: `${account.firstName} ${account.lastName} asked about the "${planName}" plan.`,
    type: "info",
    link: "/chats",
  });
  persist();
}

// DEV ONLY: stands in for the payment/activation backend so the member
// membership screens can be exercised. A real system activates memberships
// from confirmed payments.
export async function recordMembership(actor, input) {
  assertAdmin(actor);
  await wait();
  const app = db.applications.find((a) => a.userId === input.userId);
  if (!app || app.status !== S.APPROVED) {
    throw new ServiceError(
      "Only approved members can have a membership.",
      "not_approved"
    );
  }
  const start = input.startDate ? new Date(input.startDate) : new Date();
  const end = new Date(start.getTime() + Number(input.durationDays) * 86400000);
  db.memberships = db.memberships.filter((m) => m.userId !== input.userId);
  db.memberships.push({
    userId: input.userId,
    planId: input.planId || "",
    planName: input.planName,
    price: Number(input.price) || 0,
    currency: input.currency || "",
    durationDays: Number(input.durationDays),
    startDate: start.toISOString(),
    endDate: end.toISOString(),
    status: M.ACTIVE,
    source: "dev-mock",
  });
  db.membershipEvents.push({
    id: uid("ev"),
    userId: input.userId,
    type: "activated",
    planId: input.planId || "",
    planName: input.planName,
    at: nowISO(),
    note: "Membership recorded by an administrator (development mock).",
  });
  notify(input.userId, {
    title: "Membership activated",
    message: `Your "${input.planName}" membership is now active.`,
    type: "success",
    link: "/member/membership",
  });
  persist();
}

// ============================================================================
// Notifications
// ============================================================================
function recipientOf(actor) {
  if (!actor) throw forbidden();
  if (actor.role === "admin") return "admin";
  if (actor.role === "member" && actor.userId) return actor.userId;
  throw forbidden();
}

export async function listNotifications(actor) {
  const to = recipientOf(actor);
  await wait();
  return clone(db.notifications.filter((n) => n.recipient === to));
}

export function unreadNotificationCount(actor) {
  try {
    const to = recipientOf(actor);
    return db.notifications.filter((n) => n.recipient === to && !n.read).length;
  } catch (_e) {
    return 0;
  }
}

export async function markNotifications(
  actor,
  { id = null, read = true } = {}
) {
  const to = recipientOf(actor);
  await wait();
  db.notifications.forEach((n) => {
    if (n.recipient === to && (id === null || n.id === id)) n.read = read;
  });
  persist();
}

export async function deleteNotification(actor, id) {
  const to = recipientOf(actor);
  await wait();
  db.notifications = db.notifications.filter(
    (n) => !(n.recipient === to && n.id === id)
  );
  persist();
}

// ============================================================================
// Conversations (one support thread per member, isolated by userId)
// ============================================================================
function ensureThread(userId) {
  let thread = db.threads.find((t) => t.userId === userId);
  if (!thread) {
    thread = { id: uid("th"), userId, messages: [] };
    db.threads.push(thread);
  }
  return thread;
}

function viewThread(thread, viewer) {
  const account = db.accounts.find((a) => a.id === thread.userId);
  const mine = viewer === "admin" ? "admin" : "member";
  const messages = thread.messages.map((m) => ({
    id: m.id,
    text: m.text,
    at: m.at,
    from: m.from === mine ? "me" : "them",
    status: m.from === mine ? (m.read ? "read" : "sent") : "read",
  }));
  const unread = thread.messages.filter(
    (m) => m.from !== mine && !m.read
  ).length;
  return {
    id: thread.id,
    userId: thread.userId,
    memberName: account ? `${account.firstName} ${account.lastName}` : "Member",
    memberEmail: account ? account.email : "",
    memberAvatar: account ? account.avatar : "",
    messages,
    unread,
  };
}

export async function getMemberThread(actor) {
  assertMember(actor);
  await wait();
  const thread = ensureThread(actor.userId);
  persist();
  return viewThread(thread, "member");
}

export async function listAdminThreads(actor) {
  assertAdmin(actor);
  await wait();
  return db.threads
    .filter((t) => t.messages.length > 0)
    .map((t) => viewThread(t, "admin"));
}

export async function sendMessage(actor, { threadId, text }) {
  const body = String(text || "").trim();
  if (!body) throw new ServiceError("Write a message first.", "empty");
  if (body.length > 2000)
    throw new ServiceError(
      "Messages are limited to 2000 characters.",
      "too_long"
    );
  if (!actor) throw forbidden();
  await wait();
  let thread;
  let from;
  if (actor.role === "member") {
    assertMember(actor);
    thread = ensureThread(actor.userId); // members can only write to their own thread
    from = "member";
  } else {
    assertAdmin(actor);
    thread = db.threads.find((t) => t.id === threadId);
    if (!thread) throw notFound("Conversation");
    from = "admin";
  }
  thread.messages.push({
    id: uid("m"),
    from,
    text: body,
    at: nowISO(),
    read: false,
  });
  if (from === "admin") {
    notify(thread.userId, {
      title: "New message from the gym",
      message: body.length > 90 ? body.slice(0, 90) + "…" : body,
      type: "info",
      link: "/member/messages",
    });
  }
  persist();
  return viewThread(thread, from === "admin" ? "admin" : "member");
}

export async function markThreadRead(actor, threadId = null) {
  if (!actor) throw forbidden();
  const viewer = actor.role === "admin" ? "admin" : "member";
  if (viewer === "member") assertMember(actor);
  await wait();
  db.threads.forEach((t) => {
    if (viewer === "member" && t.userId !== actor.userId) return;
    if (viewer === "admin" && threadId && t.id !== threadId) return;
    t.messages.forEach((m) => {
      if (m.from !== viewer) m.read = true;
    });
  });
  persist();
}

export function unreadMessageCount(actor) {
  if (!actor) return 0;
  if (actor.role === "member") {
    const t = db.threads.find((x) => x.userId === actor.userId);
    return t
      ? t.messages.filter((m) => m.from === "admin" && !m.read).length
      : 0;
  }
  if (actor.role === "admin") {
    return db.threads.reduce(
      (sum, t) =>
        sum + t.messages.filter((m) => m.from === "member" && !m.read).length,
      0
    );
  }
  return 0;
}
