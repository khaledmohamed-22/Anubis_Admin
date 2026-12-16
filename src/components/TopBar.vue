<template>
  <div class="topbar">
    <button
      type="button"
      class="topbar-icon-btn menu-btn"
      aria-label="Open navigation"
      @click="openSidebar"
    >
      <i class="bi bi-list"></i>
    </button>

    <div class="topbar-title">
      <span v-if="route.meta.parent" class="crumb"
        >{{ route.meta.parent }} <i class="bi bi-chevron-right"></i
      ></span>
      <span class="current">{{ route.meta.title || "Anubis Gym" }}</span>
    </div>

    <div class="topbar-right">
      <span class="topbar-date d-none d-md-inline-flex">
        <i class="bi bi-calendar3"></i> {{ today }}
      </span>

      <router-link
        :to="links.messages"
        class="topbar-icon-btn"
        title="Messages"
        aria-label="Messages"
      >
        <i class="bi bi-chat-left-text"></i>
        <span v-if="totalUnread > 0" class="dot-badge">{{
          totalUnread > 9 ? "9+" : totalUnread
        }}</span>
      </router-link>

      <router-link
        :to="links.notifications"
        class="topbar-icon-btn"
        title="Notifications"
        aria-label="Notifications"
      >
        <i class="bi bi-bell"></i>
        <span v-if="notificationCount > 0" class="dot-badge">{{
          notificationCount > 9 ? "9+" : notificationCount
        }}</span>
      </router-link>

      <div ref="menuWrap" class="user-menu">
        <button
          type="button"
          class="user-chip"
          :aria-expanded="menuOpen ? 'true' : 'false'"
          aria-haspopup="menu"
          @click="menuOpen = !menuOpen"
        >
          <img :src="avatar" alt="" class="chip-avatar" />
          <span class="chip-name d-none d-sm-inline">{{ firstName }}</span>
          <span v-if="isGuest" class="chip-guest d-none d-sm-inline"
            >GUEST</span
          >
          <i
            class="bi bi-chevron-down chip-caret"
            :class="{ flip: menuOpen }"
          ></i>
        </button>

        <transition name="menu-fx">
          <div v-if="menuOpen" class="menu-pop" role="menu">
            <div class="menu-head">
              <img :src="avatar" alt="" class="menu-avatar" />
              <div class="menu-who">
                <strong>{{ displayName }}</strong>
                <small>{{ roleLabel }}</small>
              </div>
            </div>
            <router-link
              v-if="auth.inMemberPortal"
              to="/member/profile"
              class="menu-item"
              role="menuitem"
              @click="menuOpen = false"
            >
              <i class="bi bi-person-vcard"></i> My Profile
            </router-link>
            <router-link
              :to="links.settings"
              class="menu-item"
              role="menuitem"
              @click="menuOpen = false"
            >
              <i class="bi bi-gear"></i> Settings
            </router-link>
            <router-link
              :to="links.about"
              class="menu-item"
              role="menuitem"
              @click="menuOpen = false"
            >
              <i class="bi bi-info-circle"></i>
              {{ auth.inMemberPortal ? "About Anubis Gym" : "About AGMS" }}
            </router-link>
            <button
              type="button"
              class="menu-item danger"
              role="menuitem"
              @click="signOut"
            >
              <i class="bi bi-box-arrow-right"></i>
              {{ isGuest ? "Exit Guest Mode" : "Log out" }}
            </button>
          </div>
        </transition>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { openSidebar } from "../stores/ui";
import { auth, logout } from "../stores/auth";
import { unreadNotifications } from "../stores/backendSync";
import { totalUnread } from "../stores/chat";
import { alertsState } from "../stores/alerts";
import { confirmDialog } from "../stores/confirm";
import { toast } from "../stores/toast";
import { useCurrentUser } from "../composables/useCurrentUser";
import { useClickOutside } from "../composables/useClickOutside";
import { formatDate } from "../utils/format";

const route = useRoute();
const router = useRouter();
const { isGuest, displayName, roleLabel, avatar, firstName } = useCurrentUser();

// Role-aware destinations: members stay inside /member/*.
const links = computed(() =>
  auth.inMemberPortal
    ? {
        messages: "/member/messages",
        notifications: "/member/notifications",
        settings: "/member/settings",
        about: "/member/about",
      }
    : {
        messages: "/chats",
        notifications: "/notifications",
        settings: "/settings",
        about: "/about",
      }
);
const notificationCount = computed(
  () =>
    unreadNotifications.value +
    (auth.isAdmin || (auth.isGuest && !auth.inMemberPortal)
      ? alertsState.items.length
      : 0)
);

const menuOpen = ref(false);
const menuWrap = ref(null);
useClickOutside(menuWrap, () => {
  menuOpen.value = false;
});

const today = computed(() =>
  formatDate(new Date(), { weekday: "short", month: "short", day: "numeric" })
);

async function signOut() {
  menuOpen.value = false;
  const guest = isGuest.value;
  const ok = await confirmDialog({
    title: guest ? "Exit Guest Mode?" : "Log out of AGMS?",
    message: guest
      ? "You will return to the login page."
      : "You will be signed out and returned to the login page.",
    confirmText: guest ? "Exit Guest Mode" : "Log out",
    variant: "primary",
    icon: "bi-box-arrow-right",
  });
  if (!ok) return;
  const wasMember = auth.inMemberPortal;
  logout();
  await router.replace({ name: wasMember ? "MemberLogin" : "Login" });
  toast.success(guest ? "Guest session ended." : "You have been signed out.");
}
</script>

<style scoped>
.topbar {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  min-height: var(--agms-header-h);
  padding: 0.6rem 1.25rem;
  background: rgba(14, 14, 16, 0.78);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border-bottom: 1px solid var(--agms-border);
}
.menu-btn {
  display: none;
}
.topbar-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-width: 0;
  flex: 1;
  font-weight: 600;
}
.crumb {
  color: var(--agms-text-muted);
  font-size: 0.85rem;
  font-weight: 500;
  white-space: nowrap;
}
.crumb .bi {
  font-size: 0.65rem;
  margin-left: 0.2rem;
}
.current {
  font-size: 1.05rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.topbar-right {
  display: flex;
  align-items: center;
  gap: 0.55rem;
}
.topbar-date {
  align-items: center;
  gap: 0.4rem;
  font-size: 0.8rem;
  color: var(--agms-text-dim);
  padding: 0.35rem 0.75rem;
  border-radius: 999px;
  background: var(--agms-surface);
  border: 1px solid var(--agms-border);
  margin-right: 0.25rem;
}
.topbar-icon-btn {
  position: relative;
  width: 40px;
  height: 40px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
  border: 1px solid var(--agms-border);
  background: var(--agms-surface);
  color: var(--agms-text);
  font-size: 1.15rem;
  text-decoration: none;
  transition: all 0.25s ease;
}
.topbar-icon-btn:hover {
  background: var(--agms-surface-hover);
  border-color: rgba(var(--agms-accent-rgb), 0.6);
  color: #fff;
  transform: translateY(-2px);
}
.dot-badge {
  position: absolute;
  top: -5px;
  right: -5px;
  min-width: 18px;
  height: 18px;
  padding: 0 4px;
  border-radius: 999px;
  font-size: 0.65rem;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  background: var(--agms-gradient);
  box-shadow: 0 0 10px rgba(var(--agms-accent-rgb), 0.6);
}

/* User dropdown */
.user-menu {
  position: relative;
}
.user-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.25rem 0.6rem 0.25rem 0.3rem;
  border-radius: 999px;
  border: 1px solid var(--agms-border);
  background: var(--agms-surface);
  color: var(--agms-text);
  transition: all 0.25s ease;
}
.user-chip:hover {
  background: var(--agms-surface-hover);
  border-color: rgba(var(--agms-accent-rgb), 0.6);
}
.chip-avatar {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid rgba(var(--agms-accent-rgb), 0.7);
}
.chip-name {
  font-size: 0.85rem;
  font-weight: 600;
}
.chip-guest {
  font-size: 0.6rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  padding: 0.1rem 0.4rem;
  border-radius: 6px;
  color: #1a1204;
  background: #ffb020;
}
.chip-caret {
  font-size: 0.7rem;
  color: var(--agms-text-muted);
  transition: transform 0.25s ease;
}
.chip-caret.flip {
  transform: rotate(180deg);
}
.menu-pop {
  position: absolute;
  right: 0;
  top: calc(100% + 10px);
  width: 250px;
  padding: 0.5rem;
  border-radius: 16px;
  background: rgba(24, 24, 28, 0.98);
  border: 1px solid var(--agms-border-strong);
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.6);
  transform-origin: top right;
  z-index: 1200;
}
.menu-head {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  padding: 0.6rem;
  margin-bottom: 0.35rem;
  border-bottom: 1px solid var(--agms-border);
}
.menu-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
}
.menu-who {
  display: flex;
  flex-direction: column;
  min-width: 0;
  line-height: 1.25;
}
.menu-who strong {
  font-size: 0.9rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.menu-who small {
  color: var(--agms-text-muted);
}
.menu-item {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  width: 100%;
  padding: 0.55rem 0.7rem;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: var(--agms-text-dim);
  font-size: 0.88rem;
  text-decoration: none;
  text-align: left;
  transition: all 0.2s ease;
}
.menu-item:hover {
  background: rgba(255, 255, 255, 0.07);
  color: #fff;
  transform: translateX(3px);
}
.menu-item.danger:hover {
  background: rgba(255, 77, 94, 0.15);
  color: #ff8a95;
}
.menu-fx-enter-active,
.menu-fx-leave-active {
  transition: opacity 0.18s ease, transform 0.18s var(--agms-ease);
}
.menu-fx-enter-from,
.menu-fx-leave-to {
  opacity: 0;
  transform: translateY(-8px) scale(0.96);
}

@media (max-width: 991.98px) {
  .menu-btn {
    display: inline-flex;
  }
  .topbar {
    padding: 0.5rem 0.9rem;
  }
}
</style>
