<template>
  <div class="card glass-card border-0 shadow-lg p-4 rounded-4 mb-4">
    <div
      class="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2"
    >
      <h4 class="fw-semibold m-0 text-light">
        {{ title }}
        <span v-if="unread" class="agms-chip is-danger ms-2"
          >{{ unread }} new</span
        >
      </h4>
      <div class="d-flex gap-2 flex-wrap">
        <div class="filter-tabs" role="tablist">
          <button
            type="button"
            :class="{ active: filter === 'all' }"
            @click="filter = 'all'"
          >
            All
          </button>
          <button
            type="button"
            :class="{ active: filter === 'unread' }"
            @click="filter = 'unread'"
          >
            Unread
          </button>
        </div>
        <button
          type="button"
          class="btn btn-outline-light btn-sm"
          :disabled="!unread"
          @click="readAll"
        >
          <i class="bi bi-check2-all"></i> Mark all read
        </button>
      </div>
    </div>

    <div v-if="loading" class="d-grid gap-2">
      <SkeletonBlock v-for="n in 3" :key="n" height="3.4rem" />
    </div>
    <EmptyState
      v-else-if="error"
      icon="bi-wifi-off"
      title="Notifications could not be loaded"
      :message="error"
    >
      <button type="button" class="agms-btn agms-btn-sm" @click="load()">
        Retry
      </button>
    </EmptyState>
    <EmptyState
      v-else-if="!visible.length"
      icon="bi-bell-slash"
      :title="
        filter === 'unread' ? 'You are all caught up' : 'No notifications yet'
      "
      :message="emptyMessage"
    />
    <ul v-else class="inbox">
      <li
        v-for="n in visible"
        :key="n.id"
        :class="[{ unread: !n.read }, 't-' + n.type]"
      >
        <span class="n-icon"><i class="bi" :class="iconFor(n.type)"></i></span>
        <button type="button" class="n-body" @click="openItem(n)">
          <strong>{{ n.title }}</strong>
          <span class="n-msg">{{ n.message }}</span>
          <small class="text-white-50">{{ timeAgo(n.at) }}</small>
        </button>
        <div class="n-actions">
          <button
            v-if="!n.read"
            type="button"
            class="icon-btn"
            title="Mark as read"
            aria-label="Mark as read"
            @click="markOne(n)"
          >
            <i class="bi bi-check2"></i>
          </button>
          <button
            type="button"
            class="icon-btn"
            title="Delete"
            aria-label="Delete notification"
            @click="remove(n)"
          >
            <i class="bi bi-trash3"></i>
          </button>
        </div>
      </li>
    </ul>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from "vue";
import { useRouter } from "vue-router";
import EmptyState from "./ui/EmptyState.vue";
import SkeletonBlock from "./ui/SkeletonBlock.vue";
import { memberNotificationService } from "../services/member/memberNotificationService";
import { backendRevision } from "../stores/backendSync";
import { settings } from "../stores/settings";
import { auth } from "../stores/auth";
import { toast } from "../stores/toast";
import { guardWrite } from "../composables/useGuest";
import { confirmDialog } from "../stores/confirm";
import { timeAgo } from "../utils/format";

// eslint-disable-next-line no-undef
defineProps({
  title: { type: String, default: "Inbox" },
  emptyMessage: { type: String, default: "New activity will appear here." },
});

const router = useRouter();
const items = ref([]);
const loading = ref(true);
const error = ref("");
const filter = ref("all");

// Members can hide categories in Settings → Notifications.
const hiddenTypes = computed(() => {
  if (!auth.isMember) return [];
  const s = settings.notifications || {};
  const hidden = [];
  if (s.applicationUpdates === false) hidden.push("/member/application-status");
  return hidden;
});

const visible = computed(() =>
  items.value.filter(
    (n) =>
      (filter.value === "unread" ? !n.read : true) &&
      !hiddenTypes.value.includes(n.link)
  )
);
const unread = computed(() => items.value.filter((n) => !n.read).length);

const iconFor = (type) =>
  ({
    success: "bi-check-circle-fill",
    warning: "bi-exclamation-triangle-fill",
    urgent: "bi-exclamation-octagon-fill",
  }[type] || "bi-info-circle-fill");

async function load({ quiet = false } = {}) {
  if (!quiet) loading.value = true;
  error.value = "";
  try {
    items.value = await memberNotificationService.list();
  } catch (e) {
    error.value = e.message || "Please try again.";
  } finally {
    loading.value = false;
  }
}

async function markOne(n) {
  if (!guardWrite("Updating notifications", { allowMembers: true })) return;
  try {
    await memberNotificationService.markRead(n.id);
    n.read = true;
  } catch (e) {
    toast.error(e.message || "Could not update the notification.");
  }
}
async function readAll() {
  if (!guardWrite("Updating notifications", { allowMembers: true })) return;
  try {
    await memberNotificationService.markAllRead();
    items.value.forEach((n) => {
      n.read = true;
    });
  } catch (e) {
    toast.error(e.message || "Could not update notifications.");
  }
}
async function remove(n) {
  if (!guardWrite("Deleting notifications", { allowMembers: true })) return;
  const ok = await confirmDialog({
    title: "Delete this notification?",
    message: "It will be removed from your list.",
    confirmText: "Delete",
  });
  if (!ok) return;
  try {
    await memberNotificationService.remove(n.id);
    items.value = items.value.filter((x) => x.id !== n.id);
  } catch (e) {
    toast.error(e.message || "Could not delete the notification.");
  }
}
async function openItem(n) {
  if (!n.read && !auth.isGuest) await markOne(n);
  if (n.link) router.push(n.link);
}

onMounted(load);
watch(backendRevision, () => load({ quiet: true }));
</script>

<style scoped>
.inbox {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 0.5rem;
}
.inbox li {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.6rem 0.8rem;
  border-radius: var(--agms-radius-sm);
  background: var(--agms-surface);
  border-left: 3px solid transparent;
}
.inbox li.unread {
  border-left-color: var(--agms-accent-1);
  background: rgba(var(--agms-accent-rgb), 0.07);
}
.n-icon {
  font-size: 1.3rem;
  color: var(--agms-info);
}
.t-success .n-icon {
  color: var(--agms-success);
}
.t-warning .n-icon {
  color: var(--agms-warning);
}
.t-urgent .n-icon {
  color: var(--agms-danger);
}
.n-body {
  flex: 1;
  min-width: 0;
  text-align: left;
  background: none;
  border: 0;
  color: inherit;
  display: grid;
  gap: 0.1rem;
}
.n-msg {
  font-size: 0.88rem;
  color: var(--agms-text-dim);
  overflow-wrap: anywhere;
}
.n-actions {
  display: flex;
  gap: 0.2rem;
}
.icon-btn {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  border: 0;
  background: transparent;
  color: var(--agms-text-dim);
}
.icon-btn:hover {
  background: var(--agms-surface-hover);
  color: #fff;
}
.filter-tabs {
  display: inline-flex;
  padding: 3px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.07);
  border: 1px solid rgba(255, 255, 255, 0.1);
}
.filter-tabs button {
  border: 0;
  background: transparent;
  color: #c0c0c0;
  font-size: 0.8rem;
  font-weight: 600;
  padding: 0.3rem 0.8rem;
  border-radius: 9px;
}
.filter-tabs button.active {
  background: linear-gradient(90deg, #ff4b2b, #ff416c);
  color: #fff;
}
</style>
