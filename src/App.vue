<template>
  <div class="app-container" :class="{ 'is-bare': !showShell }">
    <SideBar v-if="showShell" />
    <div
      v-if="showShell"
      class="sidebar-backdrop"
      :class="{ show: ui.sidebarOpen }"
      @click="closeSidebar"
    ></div>

    <div class="main-content">
      <header v-if="showShell" class="app-header">
        <GuestBanner v-if="auth.isGuest" />
        <TopBar />
      </header>

      <SampleDataBanner />

      <router-view v-slot="{ Component, route: current }">
        <transition name="page" mode="out-in">
          <component :is="Component" :key="current.path" />
        </transition>
      </router-view>
    </div>

    <ToastHost />
    <ConfirmDialog />
  </div>
</template>

<script setup>
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import SideBar from "./components/SideBar.vue";
import TopBar from "./components/TopBar.vue";
import GuestBanner from "./components/GuestBanner.vue";
import SampleDataBanner from "./components/ui/SampleDataBanner.vue";
import ToastHost from "./components/ui/ToastHost.vue";
import ConfirmDialog from "./components/ui/ConfirmDialog.vue";
import { auth } from "./stores/auth";
import { ui, closeSidebar } from "./stores/ui";
import { useIdleLogout } from "./composables/useIdleLogout";
import { startBackendSync } from "./stores/backendSync";

const route = useRoute();
const router = useRouter();

// Public pages (landing, login) keep the original `hideSidebar` meta flag.
const showShell = computed(
  () => !route.meta.hideSidebar && auth.isAuthenticated
);

useIdleLogout(router);
startBackendSync();
</script>

<style>
/* Global layout (kept unscoped on purpose: it frames every view). */
.app-container {
  display: flex;
  min-height: 100vh;
  align-items: flex-start;
}
.main-content {
  flex: 1 1 auto;
  min-width: 0;
  min-height: 100vh;
  overflow-x: clip; /* new */
}
.app-container.is-bare {
  display: block;
}

.main-content {
  flex: 1 1 auto;
  min-width: 0; /* lets tables / charts shrink instead of forcing horizontal scroll */
  min-height: 100vh;
}

.app-header {
  position: sticky;
  top: 0;
  z-index: 1000;
}

.sidebar-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1040;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(2px);
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.3s ease;
}

@media (max-width: 991.98px) {
  .sidebar-backdrop.show {
    opacity: 1;
    pointer-events: auto;
  }
}

@media (min-width: 992px) {
  .sidebar-backdrop {
    display: none;
  }
}
</style>
