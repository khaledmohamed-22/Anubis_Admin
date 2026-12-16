// Bridges the framework-free member backend into Vue reactivity: counters in
// the sidebar/top bar update when applications, messages or notifications
// change (including from another browser tab) and the member session follows
// decisions made by an administrator.
import { reactive, computed } from "vue";
import { auth, syncMemberSession } from "./auth";
import { backend } from "../services/member/backend";
import { currentActor } from "../services/member/actor";

const state = reactive({ rev: 0 });

function bump() {
  state.rev += 1;
  syncMemberSession();
}

let started = false;
export function startBackendSync() {
  if (started) return;
  started = true;
  try {
    backend.subscribe(bump);
  } catch (_e) {
    /* real backend: replace with polling or websockets */
  }
}

const safe = (fn, fallback = 0) => {
  void state.rev; // re-run when the backend changes
  try {
    return fn();
  } catch (_e) {
    return fallback;
  }
};

// Applications waiting for an administrator (admin sidebar badge).
export const pendingApplications = computed(() =>
  auth.isAdmin ? safe(() => backend.pendingApplicationCount()) : 0
);

// Unread member<->admin messages for the signed-in admin or member.
export const memberUnreadMessages = computed(() =>
  auth.isAdmin || auth.isMember
    ? safe(() => backend.unreadMessageCount(currentActor()))
    : 0
);

export const unreadNotifications = computed(() =>
  auth.isAdmin || auth.isMember
    ? safe(() => backend.unreadNotificationCount(currentActor()))
    : 0
);

export const backendRevision = computed(() => state.rev);
