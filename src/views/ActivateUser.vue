<template>
  <div class="container py-5">
    <div class="text-center mb-5">
      <h2 class="gradient-text fw-bold display-6">User Activation Panel</h2>
      <p class="text-white-50 mb-2">
        Manage trainee subscriptions and verify payment proofs.
      </p>
      <DemoBadge
        hint="No payments API is connected. These requests are sample data stored in this browser."
      />
    </div>

    <div class="card glass-card border-0 shadow-lg p-4 rounded-4">
      <div
        class="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4"
      >
        <h4 class="fw-semibold m-0">Payment &amp; Subscription Requests</h4>
        <div class="d-flex flex-wrap gap-2 align-items-center">
          <div class="filter-tabs" role="tablist">
            <button
              type="button"
              :class="{ active: filter === 'all' }"
              @click="filter = 'all'"
            >
              All ({{ requests.length }})
            </button>
            <button
              type="button"
              :class="{ active: filter === 'pending' }"
              @click="filter = 'pending'"
            >
              Pending ({{ pending.length }})
            </button>
            <button
              type="button"
              :class="{ active: filter === 'active' }"
              @click="filter = 'active'"
            >
              Active
            </button>
          </div>
          <input
            v-model="search"
            type="search"
            class="form-control search-box"
            placeholder="Search trainee…"
            aria-label="Search trainee"
          />
          <button
            v-guest-lock="'Resetting demo requests'"
            type="button"
            class="btn btn-outline-light btn-sm"
            @click="resetDemo"
          >
            <i class="bi bi-arrow-counterclockwise"></i> Reset demo
          </button>
        </div>
      </div>

      <EmptyState
        v-if="visible.length === 0"
        icon="bi-person-check"
        :title="requests.length === 0 ? 'No requests' : 'No matching requests'"
        :message="
          requests.length === 0
            ? 'Payment requests will appear here.'
            : 'Try another filter or search term.'
        "
      />

      <div v-else class="table-responsive">
        <table class="table align-middle table-hover text-white">
          <thead>
            <tr class="text-white-50">
              <th>Trainee</th>
              <th>Personal Info</th>
              <th>Payment Details</th>
              <th>Proof</th>
              <th>Sub Status</th>
              <th class="text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="req in visible" :key="req.payment._id">
              <td>
                <div class="d-flex align-items-center gap-3">
                  <img
                    :src="
                      req.payment.trainee_data.profile_Image ||
                      avatarFor(nameOf(req))
                    "
                    alt="Profile"
                    @error="onImgError($event, req)"
                    class="rounded-circle border border-2 border-white"
                    style="width: 50px; height: 50px; object-fit: cover"
                  />
                  <div>
                    <div class="fw-bold">
                      {{ req.payment.trainee_data.name.first_name }}
                      {{ req.payment.trainee_data.name.last_name }}
                    </div>
                    <small class="text-white-50"
                      >ID:
                      {{ req.payment.trainee_data._id.slice(-6) }}...</small
                    >
                  </div>
                </div>
              </td>

              <td>
                <div class="d-flex flex-column">
                  <span
                    ><i class="bi bi-person-badge me-1"></i> Age:
                    {{ req.payment.trainee_data.age }}</span
                  >
                  <span class="text-capitalize"
                    ><i class="bi bi-gender-ambiguous me-1"></i>
                    {{ req.payment.trainee_data.gender }}</span
                  >
                </div>
              </td>

              <td>
                <div class="d-flex flex-column">
                  <span class="fw-bold text-warning"
                    >{{ req.payment.amount }} EGP</span
                  >
                  <small class="text-white-50">{{
                    formatDate(req.payment.createdAt)
                  }}</small>
                  <span
                    class="badge bg-dark border border-secondary mt-1"
                    style="width: fit-content"
                  >
                    {{ req.payment.status }}
                  </span>
                </div>
              </td>

              <td>
                <button
                  type="button"
                  class="btn btn-sm btn-outline-info rounded-pill"
                  @click="openReceipt(req)"
                >
                  <i class="bi bi-image me-1"></i> View Receipt
                </button>
              </td>

              <td>
                <span
                  class="badge rounded-pill px-3 py-2"
                  :class="
                    req.payment.trainee_data.is_Subscribed
                      ? 'bg-success'
                      : 'bg-secondary'
                  "
                >
                  {{
                    req.payment.trainee_data.is_Subscribed
                      ? "Active"
                      : "Inactive"
                  }}
                </span>
              </td>

              <td class="text-end">
                <button
                  v-if="!req.payment.trainee_data.is_Subscribed"
                  v-guest-lock="'Activating users'"
                  class="btn btn-success btn-sm px-3 rounded-pill shadow-sm"
                  @click="toggleSubscription(req.payment._id, true)"
                >
                  <i class="bi bi-check-circle me-1"></i> Activate
                </button>

                <button
                  v-else
                  v-guest-lock="'Deactivating users'"
                  class="btn btn-danger btn-sm px-3 rounded-pill shadow-sm"
                  @click="toggleSubscription(req.payment._id, false)"
                >
                  <i class="bi bi-x-circle me-1"></i> Deactivate
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Receipt viewer -->
    <transition name="modal-fx">
      <div
        v-if="receipt"
        class="agms-modal-backdrop"
        @mousedown.self="receipt = null"
      >
        <div
          class="agms-modal receipt-modal"
          role="dialog"
          aria-modal="true"
          aria-label="Payment receipt"
        >
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h5 class="m-0 fw-bold">Payment receipt</h5>
            <button
              type="button"
              class="btn-close btn-close-white"
              aria-label="Close"
              @click="receipt = null"
            ></button>
          </div>
          <img
            :src="receipt.src"
            alt="Payment receipt"
            class="img-fluid rounded-3 receipt-img"
            @error="receiptFailed = true"
          />
          <p v-if="receiptFailed" class="text-danger small mt-2">
            The receipt image could not be loaded.
          </p>
          <p v-if="receipt.isDemo" class="agms-hint mt-2">
            Demo receipt — generated for the sample data.
          </p>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import DemoBadge from "../components/ui/DemoBadge.vue";
import EmptyState from "../components/ui/EmptyState.vue";
import {
  activation,
  pendingRequests as pending,
  setSubscription,
  resetActivationDemo,
} from "../stores/activation";
import { guardWrite } from "../composables/useGuest";
import { confirmDialog } from "../stores/confirm";
import { toast } from "../stores/toast";
import { avatarFor, demoReceipt } from "../utils/avatar";

// Requests come from a shared (demo) store so the dashboard stays in sync.
const requests = computed(() => activation.requests);
const filter = ref("all");
const search = ref("");
const receipt = ref(null);
const receiptFailed = ref(false);

const nameOf = (req) => {
  const n = req.payment.trainee_data.name;
  return [n.first_name, n.last_name].filter(Boolean).join(" ");
};

const visible = computed(() => {
  const q = search.value.trim().toLowerCase();
  return requests.value.filter((r) => {
    const active = !!r.payment.trainee_data.is_Subscribed;
    if (filter.value === "pending" && active) return false;
    if (filter.value === "active" && !active) return false;
    return !q || nameOf(r).toLowerCase().includes(q);
  });
});

const onImgError = (event, req) => {
  event.target.src = avatarFor(nameOf(req));
};

const openReceipt = (req) => {
  const real = req.payment.payment_proof;
  receiptFailed.value = false;
  receipt.value = real
    ? { src: real, isDemo: false }
    : { src: demoReceipt(req.payment.amount, nameOf(req)), isDemo: true };
};

// Toggle Function (admin only)
const toggleSubscription = async (paymentId, status) => {
  if (!guardWrite(status ? "Activating users" : "Deactivating users")) return;
  const req = requests.value.find((r) => r.payment._id === paymentId);
  if (!req) return;
  const ok = await confirmDialog({
    title: status ? "Activate this member?" : "Deactivate this member?",
    message: status
      ? nameOf(req) + " will be marked as an active subscriber."
      : nameOf(req) + " will lose active subscriber status.",
    confirmText: status ? "Activate" : "Deactivate",
    variant: status ? "primary" : "danger",
    icon: status ? "bi-person-check-fill" : "bi-person-x-fill",
  });
  if (!ok) return;
  // TODO(api): call the backend activation endpoint here before updating the store.
  setSubscription(paymentId, status);
  toast.success(
    nameOf(req) + (status ? " is now active." : " was deactivated.")
  );
};

const resetDemo = async () => {
  if (!guardWrite("Resetting demo requests")) return;
  const ok = await confirmDialog({
    title: "Reset demo requests?",
    message: "Sample requests return to their original state.",
    confirmText: "Reset",
    variant: "primary",
  });
  if (!ok) return;
  resetActivationDemo();
  toast.success("Demo requests restored.");
};

// Helper to format date
const formatDate = (dateString) => {
  const options = { year: "numeric", month: "short", day: "numeric" };
  return new Date(dateString).toLocaleDateString("en-US", options);
};
</script>

<style scoped>
.gradient-text {
  background: linear-gradient(90deg, #ff6a00, #ee0979);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.glass-card {
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: white;
}

.table {
  --bs-table-bg: transparent;
  --bs-table-color: white;
  --bs-table-hover-bg: rgba(255, 255, 255, 0.05);
  --bs-table-hover-color: white;
}

.table thead th {
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  font-weight: 500;
  text-transform: uppercase;
  font-size: 0.85rem;
  letter-spacing: 0.5px;
}

.table td {
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  vertical-align: middle;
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
.search-box {
  width: 200px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.15);
  color: #fff;
  border-radius: 10px;
}
.search-box:focus {
  background: rgba(255, 255, 255, 0.16);
  color: #fff;
  border-color: #ff416c;
  box-shadow: none;
}
.receipt-modal {
  max-width: 420px;
  padding: 1.25rem;
}
.receipt-img {
  width: 100%;
  background: #15151a;
}

/* Smooth transition for buttons */
.btn {
  transition: all 0.3s ease;
}
.btn:hover {
  transform: translateY(-1px);
}
</style>
