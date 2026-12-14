<template>
  <div class="container py-5">
    <div class="text-center mb-5">
      <h2 class="gradient-text fw-bold display-6">
        <i class="bi bi-bell-fill me-3"></i> Admin Alerts
      </h2>
    </div>

    <div class="card glass-card border-0 shadow-lg p-4 rounded-4 mb-5">
      <h4 class="fw-semibold mb-4 text-light">Create New Alert</h4>
      <form novalidate @submit.prevent="addAlert">
        <div class="row g-3">
          <div class="col-md-4">
            <label class="form-label text-light">Alert Title</label>
            <input
              v-model="newAlert.title"
              class="form-control custom-input"
              :class="{ 'is-invalid': errors.title }"
              placeholder="e.g., Maintenance Notice"
              maxlength="80"
              required
            />
            <div v-if="errors.title" class="invalid-feedback d-block">
              {{ errors.title }}
            </div>
          </div>
          <div class="col-md-5">
            <label class="form-label text-light">Message</label>
            <input
              v-model="newAlert.message"
              class="form-control custom-input"
              :class="{ 'is-invalid': errors.message }"
              placeholder="Enter short message..."
              maxlength="240"
              required
            />
            <div v-if="errors.message" class="invalid-feedback d-block">
              {{ errors.message }}
            </div>
          </div>
          <div class="col-md-3">
            <label class="form-label text-light">Alert Type</label>
            <select v-model="newAlert.type" class="form-control custom-input">
              <option value="info">Info</option>
              <option value="warning">Warning</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>
        </div>
        <div class="text-center mt-4">
          <button
            v-guest-lock="'Sending alerts'"
            type="submit"
            class="btn btn-gradient px-5 py-2 fw-semibold"
          >
            <i class="bi bi-send-fill me-2"></i> Send Alert
          </button>
        </div>
      </form>
    </div>

    <div class="card glass-card border-0 shadow-lg p-4 rounded-4">
      <div
        class="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2"
      >
        <h4 class="fw-semibold m-0 text-light">
          Sent Alerts <span class="agms-chip ms-2">{{ alerts.length }}</span>
        </h4>
        <button
          v-if="alerts.length"
          v-guest-lock="'Clearing alerts'"
          type="button"
          class="btn btn-outline-danger btn-sm"
          @click="clearAll"
        >
          <i class="bi bi-trash3"></i> Clear all
        </button>
      </div>

      <EmptyState
        v-if="alerts.length === 0"
        icon="bi-bell-slash"
        title="No alerts sent yet"
        message="Alerts you create above will be listed here."
      />

      <div v-else class="table-responsive">
        <table class="table align-middle table-hover text-center text-white">
          <thead>
            <tr>
              <th>Title</th>
              <th>Message</th>
              <th>Type</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="alert in alerts" :key="alert.id">
              <td>{{ alert.title }}</td>
              <td class="text-start">{{ alert.message }}</td>
              <td>
                <span
                  class="badge rounded-pill px-3 py-2"
                  :class="getBadgeClass(alert.type)"
                >
                  {{ alert.type }}
                </span>
              </td>
              <td>{{ new Date(alert.id).toLocaleString() }}</td>
              <td>
                <button
                  v-guest-lock="'Deleting alerts'"
                  class="btn btn-outline-danger btn-sm"
                  @click="removeAlert(alert.id)"
                >
                  <i class="bi bi-trash"></i> Delete
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import EmptyState from "../components/ui/EmptyState.vue";
import {
  alertsState,
  addAlert as storeAdd,
  deleteAlert,
  clearAlerts,
} from "../stores/alerts";
import { guardWrite } from "../composables/useGuest";
import { confirmDialog } from "../stores/confirm";
import { toast } from "../stores/toast";

// Alerts live in a shared store (same localStorage key as before) so the
// dashboard and top bar can show them too.
const alerts = computed(() => alertsState.items);
const newAlert = ref({
  title: "",
  message: "",
  type: "info",
});
const errors = ref({});

// Add a new alert
const addAlert = () => {
  if (!guardWrite("Sending alerts")) return;
  const e = {};
  if (!newAlert.value.title.trim()) e.title = "Enter a title.";
  if (!newAlert.value.message.trim()) e.message = "Enter a message.";
  errors.value = e;
  if (Object.keys(e).length) return;

  storeAdd(newAlert.value);
  toast.success("Alert sent.");
  newAlert.value = { title: "", message: "", type: "info" };
};

// Delete an alert
const removeAlert = async (id) => {
  if (!guardWrite("Deleting alerts")) return;
  const ok = await confirmDialog({
    title: "Delete this alert?",
    message: "This alert will be removed from the list.",
    confirmText: "Delete",
  });
  if (!ok) return;
  deleteAlert(id);
  toast.success("Alert deleted.");
};

const clearAll = async () => {
  if (!guardWrite("Clearing alerts")) return;
  const ok = await confirmDialog({
    title: "Clear all alerts?",
    message: "Every sent alert will be removed.",
    confirmText: "Clear all",
  });
  if (!ok) return;
  clearAlerts();
  toast.success("All alerts cleared.");
};

// Helper function to get badge class based on alert type
const getBadgeClass = (type) => {
  if (type === "urgent") return "bg-danger";
  if (type === "warning") return "bg-warning text-dark";
  return "bg-info";
};
</script>

<style scoped>
/* Using the exact style from ActivateUser.vue and PostsPage.vue */
.gradient-text {
  background: linear-gradient(
    90deg,
    #ff6a00,
    #ee0979
  ); /* Style from ActivateUser */
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.btn-gradient {
  background: linear-gradient(
    90deg,
    #ff6a00,
    #ee0979
  ); /* Style from ActivateUser */
  color: white;
  border: none;
  border-radius: 50px;
  transition: all 0.3s ease;
}
.btn-gradient:hover {
  opacity: 0.9;
  transform: translateY(-2px);
}

.glass-card {
  background: rgba(255, 255, 255, 0.05); /* Style from ActivateUser */
  backdrop-filter: blur(10px);
  border-radius: 20px;
  color: white;
}

.custom-input {
  border-radius: 12px;
  border: none;
  padding: 12px 14px;
  background: rgba(255, 255, 255, 0.1); /* Style from ActivateUser */
  color: white;
}
.custom-input:focus {
  background: rgba(255, 255, 255, 0.2);
  color: white;
}

/* Make sure select dropdown has dark options */
.custom-input option {
  background-color: #1a1a1a;
  color: #fff;
}

.table {
  color: #fff; /* Style from ActivateUser */
}
.table thead {
  background: rgba(255, 255, 255, 0.1);
}

.table td,
.table th {
  vertical-align: middle;
}
</style>
