// Payment / activation requests.
// The project has no payments API, so the original ActivateUser page used a
// hard-coded mock list. It now lives here (persisted locally) so the dashboard
// and the Activate page share one source. Treat the content as DEMO DATA.
import { reactive, computed } from "vue";
import { readJSON, writeJSON } from "../utils/storage";
import { STORAGE_KEYS } from "../config";
import { seedActivationRequests } from "../data/demo";

function load() {
  const stored = readJSON(STORAGE_KEYS.activation, null);
  if (Array.isArray(stored) && stored.length) return stored;
  const seeded = seedActivationRequests();
  writeJSON(STORAGE_KEYS.activation, seeded);
  return seeded;
}

export const activation = reactive({ requests: load() });

function persist() {
  writeJSON(
    STORAGE_KEYS.activation,
    JSON.parse(JSON.stringify(activation.requests))
  );
}

export const pendingRequests = computed(() =>
  activation.requests.filter((r) => !r.payment.trainee_data.is_Subscribed)
);

export function setSubscription(paymentId, subscribed) {
  const req = activation.requests.find((r) => r.payment._id === paymentId);
  if (!req) return null;
  req.payment.trainee_data.is_Subscribed = !!subscribed;
  persist();
  return req;
}

export function resetActivationDemo() {
  activation.requests = seedActivationRequests();
  persist();
}
