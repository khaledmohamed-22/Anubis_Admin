// Admin alerts. Same localStorage key and record shape as the original
// AlertsPage ({ id, title, message, type }) so existing data keeps working.
import { reactive } from "vue";
import { readJSON, writeJSON } from "../utils/storage";
import { STORAGE_KEYS } from "../config";

export const alertsState = reactive({
  items: readJSON(STORAGE_KEYS.alerts, []),
});

function persist() {
  writeJSON(STORAGE_KEYS.alerts, JSON.parse(JSON.stringify(alertsState.items)));
}

export function addAlert({ title, message, type = "info" }) {
  const alert = {
    id: Date.now(),
    title: String(title).trim(),
    message: String(message).trim(),
    type,
  };
  alertsState.items.unshift(alert);
  persist();
  return alert;
}

export function deleteAlert(id) {
  alertsState.items = alertsState.items.filter((a) => a.id !== id);
  persist();
}

export function clearAlerts() {
  alertsState.items = [];
  persist();
}
