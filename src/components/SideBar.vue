<template>
  <aside
    class="anubis-sidebar"
    :class="{ open: ui.sidebarOpen }"
    aria-label="Main navigation"
    :aria-hidden="isMobile && !ui.sidebarOpen ? 'true' : undefined"
  >
    <div class="sidebar-brand">
      <router-link to="/home" class="brand-link" @click="closeSidebar">
        <img
          src="../assets/Logo.jpg"
          alt="Anubis Gym Logo"
          width="45"
          height="45"
          class="brand-logo"
        />
        <span class="brand-text">
          <span class="brand-title">Anubis Gym</span>
          <span class="brand-sub">Management System</span>
        </span>
      </router-link>
      <button
        type="button"
        class="sidebar-close"
        aria-label="Close navigation"
        @click="closeSidebar"
      >
        <i class="bi bi-x-lg"></i>
      </button>
    </div>
    <hr class="sidebar-divider" />

    <nav class="sidebar-scroll">
      <div v-for="section in nav" :key="section.section" class="nav-section">
        <div class="nav-section-label">{{ section.section }}</div>
        <ul class="nav-list">
          <li v-for="item in section.items" :key="item.label">
            <!-- Expandable group -->
            <template v-if="item.children">
              <button
                type="button"
                class="nav-link nav-group-toggle"
                :class="{
                  'has-active': groupActive(item),
                  open: isOpen(item.label),
                }"
                :aria-expanded="isOpen(item.label) ? 'true' : 'false'"
                @click="toggleGroup(item.label)"
              >
                <i class="bi nav-icon" :class="item.icon"></i>
                <span class="nav-text">{{ item.label }}</span>
                <span
                  v-if="!isOpen(item.label) && groupBadge(item) > 0"
                  class="nav-badge"
                  >{{ groupBadge(item) }}</span
                >
                <i class="bi bi-chevron-down nav-chevron"></i>
              </button>
              <div class="nav-sub" :class="{ open: isOpen(item.label) }">
                <ul class="nav-sub-inner">
                  <li v-for="child in item.children" :key="child.to">
                    <router-link
                      :to="child.to"
                      custom
                      v-slot="{ href, navigate }"
                    >
                      <a
                        :href="href"
                        class="nav-link nav-child"
                        :class="{ active: isActive(child) }"
                        :aria-current="isActive(child) ? 'page' : undefined"
                        :tabindex="isOpen(item.label) ? 0 : -1"
                        @click="go($event, navigate)"
                      >
                        <i class="bi nav-icon" :class="child.icon"></i>
                        <span class="nav-text">{{ child.label }}</span>
                        <span v-if="badgeOf(child) > 0" class="nav-badge">{{
                          badgeOf(child)
                        }}</span>
                      </a>
                    </router-link>
                  </li>
                </ul>
              </div>
            </template>

            <!-- Single link -->
            <router-link
              v-else
              :to="item.to"
              custom
              v-slot="{ href, navigate }"
            >
              <a
                :href="href"
                class="nav-link"
                :class="{ active: isActive(item) }"
                :aria-current="isActive(item) ? 'page' : undefined"
                @click="go($event, navigate)"
              >
                <i class="bi nav-icon" :class="item.icon"></i>
                <span class="nav-text">{{ item.label }}</span>
                <span v-if="badgeOf(item) > 0" class="nav-badge">{{
                  badgeOf(item)
                }}</span>
              </a>
            </router-link>
          </li>
        </ul>
      </div>
    </nav>

    <div class="sidebar-user">
      <img :src="avatar" alt="" class="user-avatar" />
      <div class="user-meta">
        <div class="user-name" :title="displayName">{{ displayName }}</div>
        <span class="user-role" :class="{ 'is-guest': isGuest }">{{
          roleLabel
        }}</span>
      </div>
      <button
        type="button"
        class="logout-btn"
        :title="isGuest ? 'Exit Guest Mode' : 'Log out'"
        :aria-label="isGuest ? 'Exit Guest Mode' : 'Log out'"
        @click="onLogout"
      >
        <i class="bi bi-box-arrow-right"></i>
      </button>
    </div>
  </aside>
</template>

<script setup>
import {
  reactive,
  computed,
  watch,
  onMounted,
  onBeforeUnmount,
  ref,
} from "vue";
import { useRoute, useRouter } from "vue-router";
import { ui, closeSidebar } from "../stores/ui";
import { logout } from "../stores/auth";
import { totalUnread } from "../stores/chat";
import { pendingRequests } from "../stores/activation";
import { confirmDialog } from "../stores/confirm";
import { toast } from "../stores/toast";
import { useCurrentUser } from "../composables/useCurrentUser";

const route = useRoute();
const router = useRouter();
const { isGuest, displayName, roleLabel, avatar } = useCurrentUser();

// Single source of truth for navigation. Every `to` maps to a real route.
const nav = [
  {
    section: "Overview",
    items: [{ label: "Dashboard", icon: "bi-speedometer2", to: "/home" }],
  },
  {
    section: "Management",
    items: [
      {
        label: "Members",
        icon: "bi-people-fill",
        children: [
          {
            label: "All Members",
            icon: "bi-grid-fill",
            to: "/members",
            exact: true,
          },
          {
            label: "Trainees",
            icon: "bi-person-lines-fill",
            to: "/members/trainees",
          },
          { label: "Coaches", icon: "bi-award-fill", to: "/members/coaches" },
          {
            label: "Specializations",
            icon: "bi-stars",
            to: "/specializations",
          },
        ],
      },
      {
        label: "Subscriptions",
        icon: "bi-gem",
        children: [
          {
            label: "Overview",
            icon: "bi-collection-fill",
            to: "/subscription",
            exact: true,
          },
          {
            label: "Subscription Plans",
            icon: "bi-card-list",
            to: "/showplans",
            match: ["/editplan"],
          },
          {
            label: "Create Plan",
            icon: "bi-plus-circle-fill",
            to: "/createplan",
          },
        ],
      },
      { label: "Equipment Inventory", icon: "bi-boxes", to: "/inventory" },
    ],
  },
  {
    section: "Finance",
    items: [
      {
        label: "Payments",
        icon: "bi-credit-card-2-front",
        children: [
          {
            label: "Payment Methods",
            icon: "bi-wallet2",
            to: "/payment",
            match: ["/payments"],
          },
          {
            label: "Activate User",
            icon: "bi-person-check-fill",
            to: "/activate",
            badge: "pending",
          },
        ],
      },
    ],
  },
  {
    section: "Content & Communication",
    items: [
      { label: "Posts & Events", icon: "bi-megaphone-fill", to: "/posts" },
      { label: "Notifications", icon: "bi-bell-fill", to: "/notifications" },
      {
        label: "Messages",
        icon: "bi-chat-left-text-fill",
        to: "/chats",
        badge: "unread",
        match: ["/messages"],
      },
    ],
  },
  {
    section: "System",
    items: [
      { label: "Settings", icon: "bi-gear-fill", to: "/settings" },
      { label: "About", icon: "bi-info-circle-fill", to: "/about" },
    ],
  },
];

const badgeOf = (item) => {
  if (item.badge === "unread") return totalUnread.value;
  if (item.badge === "pending") return pendingRequests.value.length;
  return 0;
};

const groupBadge = (group) =>
  group.children.reduce((sum, child) => sum + badgeOf(child), 0);

function isActive(item) {
  const path = route.path.replace(/\/+$/, "") || "/";
  const hit = (base) =>
    path === base || (!item.exact && path.startsWith(base + "/"));
  if (hit(item.to)) return true;
  return (item.match || []).some((m) => path === m || path.startsWith(m + "/"));
}

const groupActive = (group) => group.children.some(isActive);

// Open/close state for expandable groups. The group containing the current
// page opens automatically.
const open = reactive({});
const groups = nav.flatMap((s) => s.items).filter((i) => i.children);

function syncOpen() {
  groups.forEach((g) => {
    if (groupActive(g)) open[g.label] = true;
  });
}
syncOpen();
watch(() => route.path, syncOpen);

const isOpen = (label) => !!open[label];
const toggleGroup = (label) => {
  open[label] = !open[label];
};

const go = (event, navigate) => {
  navigate(event);
  closeSidebar();
};

// Mobile helpers -------------------------------------------------------
const width = ref(typeof window !== "undefined" ? window.innerWidth : 1200);
const isMobile = computed(() => width.value < 992);
const onResize = () => {
  width.value = window.innerWidth;
  if (width.value >= 992) closeSidebar();
};
const onKey = (e) => {
  if (e.key === "Escape" && ui.sidebarOpen) closeSidebar();
};

watch(
  () => ui.sidebarOpen,
  (isOpenNow) => {
    document.body.style.overflow = isOpenNow && isMobile.value ? "hidden" : "";
  }
);
watch(() => route.fullPath, closeSidebar);

onMounted(() => {
  window.addEventListener("resize", onResize);
  document.addEventListener("keydown", onKey);
});
onBeforeUnmount(() => {
  window.removeEventListener("resize", onResize);
  document.removeEventListener("keydown", onKey);
  document.body.style.overflow = "";
});

// Logout / Exit Guest Mode ---------------------------------------------
async function onLogout() {
  const guest = isGuest.value;
  const ok = await confirmDialog({
    title: guest ? "Exit Guest Mode?" : "Log out of AGMS?",
    message: guest
      ? "You will return to the login page. Nothing from this demo session is kept."
      : "You will be signed out and returned to the login page.",
    confirmText: guest ? "Exit Guest Mode" : "Log out",
    variant: "primary",
    icon: "bi-box-arrow-right",
  });
  if (!ok) return;
  logout();
  await router.push({ name: "Login" });
  toast.success(guest ? "Guest session ended." : "You have been signed out.");
}
</script>

<style scoped>
.anubis-sidebar {
  width: var(--agms-sidebar-w);
  flex: 0 0 var(--agms-sidebar-w);
  height: 100vh;
  height: 100dvh;
  position: sticky;
  top: 0;
  align-self: flex-start;
  display: flex;
  flex-direction: column;
  padding: 1.25rem 1rem 1rem;
  background: var(--agms-sidebar-bg);
  color: #f0f0f0;
  font-family: "Montserrat", sans-serif;
  border-right: 1px solid rgba(255, 255, 255, 0.06);
  box-shadow: 4px 0 24px rgba(0, 0, 0, 0.4);
  z-index: 1050;
}

/* Brand */
.sidebar-brand {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}
.brand-link {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  text-decoration: none;
  min-width: 0;
}
.brand-logo {
  width: 45px;
  height: 45px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid var(--agms-accent-1);
  box-shadow: 0 0 14px rgba(var(--agms-accent-rgb), 0.4);
}
.brand-text {
  display: flex;
  flex-direction: column;
  line-height: 1.15;
  min-width: 0;
}
.brand-title {
  font-size: 1.35rem;
  font-weight: 700;
  letter-spacing: 0.5px;
  background: linear-gradient(45deg, #ff416c, #ff4b2b);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}
.brand-sub {
  font-size: 0.66rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #8b929b;
}
.sidebar-close {
  display: none;
  background: rgba(255, 255, 255, 0.06);
  color: #ddd;
  border: 0;
  border-radius: 10px;
  width: 36px;
  height: 36px;
}
.sidebar-divider {
  border: 0;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  margin: 1rem 0 0.5rem;
  opacity: 1;
}

/* Scrollable nav */
.sidebar-scroll {
  flex: 1 1 auto;
  overflow-y: auto;
  overflow-x: hidden;
  margin: 0 -0.25rem;
  padding: 0 0.25rem;
}
.nav-section + .nav-section {
  margin-top: 0.9rem;
}
.nav-section-label {
  font-size: 0.64rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #6d747d;
  padding: 0.25rem 0.9rem;
}
.nav-list,
.nav-sub-inner {
  list-style: none;
  margin: 0;
  padding: 0;
}

.nav-link {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.8rem;
  width: 100%;
  padding: 0.65rem 0.9rem;
  margin-bottom: 0.25rem;
  border: 0;
  border-radius: 0.75rem;
  background: transparent;
  color: #c0c0c0;
  font-size: 0.92rem;
  font-weight: 500;
  text-align: left;
  text-decoration: none;
  cursor: pointer;
  transition: background-color 0.2s ease, color 0.2s ease, transform 0.2s ease,
    box-shadow 0.2s ease;
}
.nav-icon {
  font-size: 1.1rem;
  width: 1.3rem;
  text-align: center;
  color: #888;
  transition: color 0.2s ease, transform 0.2s ease;
  flex: 0 0 auto;
}
.nav-text {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.nav-link:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
  transform: translateX(4px);
}
.nav-link:hover .nav-icon {
  color: var(--agms-accent-1);
  transform: scale(1.1);
}
.nav-link.active {
  background: linear-gradient(90deg, #ff416c, #ff4b2b);
  color: #fff !important;
  font-weight: 600;
  box-shadow: 0 4px 15px rgba(var(--agms-accent-rgb), 0.4);
}
.nav-link.active .nav-icon {
  color: #fff;
}

/* Group toggle */
.nav-group-toggle.has-active:not(.open) {
  color: #fff;
  background: rgba(var(--agms-accent-rgb), 0.14);
}
.nav-group-toggle.has-active .nav-icon {
  color: var(--agms-accent-1);
}
.nav-chevron {
  font-size: 0.75rem;
  color: #777;
  transition: transform 0.3s var(--agms-ease);
}
.nav-group-toggle.open .nav-chevron {
  transform: rotate(180deg);
}

/* Smooth expand / collapse (grid row trick — no JS height measuring) */
.nav-sub {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 0.3s var(--agms-ease);
}
.nav-sub.open {
  grid-template-rows: 1fr;
}
.nav-sub-inner {
  overflow: hidden;
  min-height: 0;
  margin-left: 1.15rem;
  padding-left: 0.6rem;
  border-left: 1px solid rgba(255, 255, 255, 0.1);
}
.nav-child {
  font-size: 0.87rem;
  padding: 0.5rem 0.75rem;
}

.nav-badge {
  flex: 0 0 auto;
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.68rem;
  font-weight: 700;
  color: #fff;
  background: var(--agms-gradient);
  box-shadow: 0 0 10px rgba(var(--agms-accent-rgb), 0.5);
}
.nav-link.active .nav-badge {
  background: rgba(0, 0, 0, 0.35);
  box-shadow: none;
}

/* User card */
.sidebar-user {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  margin-top: 0.75rem;
  padding: 0.7rem 0.7rem;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.08);
}
.user-avatar {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid rgba(var(--agms-accent-rgb), 0.7);
  flex: 0 0 auto;
}
.user-meta {
  flex: 1;
  min-width: 0;
}
.user-name {
  font-size: 0.88rem;
  font-weight: 600;
  color: #fff;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.user-role {
  font-size: 0.7rem;
  color: #8b929b;
}
.user-role.is-guest {
  color: #ffd27a;
  font-weight: 700;
}
.logout-btn {
  background: rgba(255, 255, 255, 0.06);
  border: 0;
  color: #ddd;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  font-size: 1.1rem;
  transition: all 0.2s ease;
  flex: 0 0 auto;
}
.logout-btn:hover {
  background: var(--agms-gradient);
  color: #fff;
  transform: scale(1.06);
}

/* Mobile: off-canvas drawer */
@media (max-width: 991.98px) {
  .anubis-sidebar {
    position: fixed;
    left: 0;
    top: 0;
    bottom: 0;
    width: min(300px, 86vw);
    transform: translateX(-105%);
    transition: transform 0.3s var(--agms-ease), visibility 0s linear 0.3s;
    visibility: hidden;
  }
  .anubis-sidebar.open {
    transform: translateX(0);
    visibility: visible;
    transition: transform 0.3s var(--agms-ease), visibility 0s;
  }
  .sidebar-close {
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
}
</style>
