// Global toast notifications. Usage: import { toast } from "@/stores/toast";
//   toast.success("Saved"); toast.error("Failed", { title: "Oops" });
import { reactive } from "vue";
import { settings } from "./settings";

export const toastState = reactive({ items: [] });

let nextId = 1;
const timers = new Map(); // id -> { handle, remaining, startedAt }
const MAX_VISIBLE = 5;

function schedule(id, ms) {
  const entry = timers.get(id) || {};
  clearTimeout(entry.handle);
  const handle = setTimeout(() => dismissToast(id), ms);
  timers.set(id, { handle, remaining: ms, startedAt: Date.now() });
}

export function dismissToast(id) {
  const entry = timers.get(id);
  if (entry) clearTimeout(entry.handle);
  timers.delete(id);
  const idx = toastState.items.findIndex((t) => t.id === id);
  if (idx !== -1) toastState.items.splice(idx, 1);
}

export function pauseToast(id) {
  const entry = timers.get(id);
  if (!entry) return;
  clearTimeout(entry.handle);
  entry.remaining = Math.max(
    800,
    entry.remaining - (Date.now() - entry.startedAt)
  );
  const t = toastState.items.find((x) => x.id === id);
  if (t) t.paused = true;
}

export function resumeToast(id) {
  const entry = timers.get(id);
  if (!entry) return;
  const t = toastState.items.find((x) => x.id === id);
  if (t) t.paused = false;
  schedule(id, entry.remaining);
}

export function pushToast({
  type = "info",
  title = "",
  message = "",
  duration,
} = {}) {
  // Respect the "in-app toasts" preference, but never hide problems.
  if (
    settings.notifications.toasts === false &&
    (type === "success" || type === "info")
  ) {
    return null;
  }
  const ms = duration || (type === "error" ? 6500 : 4000);
  const id = nextId++;
  toastState.items.push({
    id,
    type,
    title,
    message,
    duration: ms,
    paused: false,
  });
  while (toastState.items.length > MAX_VISIBLE) {
    dismissToast(toastState.items[0].id);
  }
  schedule(id, ms);
  return id;
}

export const toast = {
  success: (message, opts = {}) =>
    pushToast({ type: "success", message, ...opts }),
  error: (message, opts = {}) => pushToast({ type: "error", message, ...opts }),
  warning: (message, opts = {}) =>
    pushToast({ type: "warning", message, ...opts }),
  info: (message, opts = {}) => pushToast({ type: "info", message, ...opts }),
};
