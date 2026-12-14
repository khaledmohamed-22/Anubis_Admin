// Shared UI state (responsive sidebar).
import { reactive } from "vue";

export const ui = reactive({
  sidebarOpen: false,
});

export function openSidebar() {
  ui.sidebarOpen = true;
}

export function closeSidebar() {
  ui.sidebarOpen = false;
}
