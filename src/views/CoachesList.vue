<template>
  <div class="coaches-container py-5">
    <h2 class="page-title fw-bold display-6">💪 All Coach Profiles</h2>
    <p class="text-muted mb-3">Review and verify coach profiles.</p>
    <div v-if="!isLoading && !error && coaches.length" class="mb-4 coach-tools">
      <input
        v-model="searchQuery"
        type="search"
        class="form-control coach-search"
        placeholder="Search by coach name..."
        aria-label="Search coaches"
      />
      <small class="text-white-50"
        >Showing {{ filteredCoaches.length }} of
        {{ coaches.length }} coaches</small
      >
    </div>

    <div v-if="isLoading" class="text-center py-5 text-light">
      <div class="spinner-border text-danger" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
      <p class="mt-2">Fetching coach data...</p>
    </div>

    <div v-else-if="error" class="text-center py-5 text-danger">
      <i class="bi bi-exclamation-triangle-fill fs-1"></i>
      <p class="mt-3">Error loading data: {{ error }}</p>
      <button
        type="button"
        class="btn btn-outline-light btn-sm"
        @click="fetchCoaches"
      >
        <i class="bi bi-arrow-clockwise"></i> Retry
      </button>
    </div>

    <div v-else-if="coaches.length === 0" class="text-center py-5 text-muted">
      <i class="bi bi-person-x fs-1"></i>
      <p class="mt-3">No coach profiles found.</p>
    </div>

    <div
      v-else-if="filteredCoaches.length === 0"
      class="text-center py-5 text-muted"
    >
      <i class="bi bi-search fs-1"></i>
      <p class="mt-3">No coaches match your search.</p>
    </div>

    <div v-else class="row g-4 justify-content-center">
      <div
        v-for="coach in filteredCoaches"
        :key="coach._id"
        class="col-md-6 col-lg-4 d-flex"
      >
        <div class="card coach-card h-100 shadow-lg p-3">
          <div class="d-flex align-items-center mb-3">
            <img
              :src="coach.profile_Image || avatarFor(fullName(coach))"
              alt="Profile Image"
              @error="(e) => (e.target.src = avatarFor(fullName(coach)))"
              class="rounded-circle profile-img me-3"
            />
            <div>
              <h5 class="card-title mb-0 gradient-text">
                {{ coach.name.first_name }} {{ coach.name.last_name }}
              </h5>
              <span class="text-light small">
                {{ coach.gender }} | Age: {{ coach.age }}
              </span>
            </div>
          </div>

          <div class="card-body p-0">
            <ul class="list-unstyled detail-list">
              <li>
                <i class="bi bi-star-fill me-2 text-warning"></i>
                Specialty: <strong>{{ coach.specialization || "N/A" }}</strong>
              </li>
              <li>
                <i class="bi bi-calendar-check me-2 text-info"></i>
                Experience:
                <strong>{{ coach.experience_years || 0 }} years</strong>
              </li>
              <li>
                <i
                  class="bi me-2"
                  :class="
                    coach.is_verified
                      ? 'bi-patch-check-fill text-success'
                      : 'bi-patch-exclamation-fill text-danger'
                  "
                ></i>
                Status:
                <strong>{{
                  coach.is_verified ? "Verified" : "Not Verified"
                }}</strong>
              </li>
            </ul>
          </div>

          <div class="card-footer bg-transparent border-0 pt-3 text-end">
            <button
              type="button"
              class="btn btn-sm btn-outline-light me-2"
              @click="selected = coach"
            >
              <i class="bi bi-eye"></i> View Details
            </button>

            <button
              v-if="!coach.is_verified"
              v-guest-lock="'Verifying coaches'"
              class="btn btn-sm btn-outline-success me-2"
              @click="verifyCoach(coach)"
              :disabled="isVerifying === coach._id"
            >
              <span
                v-if="isVerifying === coach._id"
                class="spinner-border spinner-border-sm"
                role="status"
                aria-hidden="true"
              ></span>
              <i v-else class="bi bi-check-circle"></i>
              Verify Coach
            </button>
            <span v-else class="btn btn-sm btn-success disabled">
              <i class="bi bi-patch-check-fill"></i> Verified
            </span>
          </div>
        </div>
      </div>
    </div>

    <DetailModal
      :open="!!selected"
      :title="selected ? fullName(selected) : ''"
      :subtitle="
        selected
          ? [selected.gender, selected.age ? 'Age ' + selected.age : '']
              .filter(Boolean)
              .join(' · ')
          : ''
      "
      :image="selected?.profile_Image || ''"
      :badges="
        selected
          ? [
              selected.is_verified
                ? {
                    label: 'Verified',
                    icon: 'bi-patch-check-fill',
                    tone: 'success',
                  }
                : {
                    label: 'Not verified',
                    icon: 'bi-patch-exclamation-fill',
                    tone: 'danger',
                  },
            ]
          : []
      "
      :rows="detailRows"
      @close="selected = null"
    />
  </div>
</template>
<script setup>
import { ref, computed, onMounted } from "vue";
import { sampleList } from "../data/sampleApi";
import { markSample, clearSample } from "../stores/sampleData";
import DetailModal from "../components/ui/DetailModal.vue";
import { avatarFor } from "../utils/avatar";
import { guardWrite } from "../composables/useGuest";
import { confirmDialog } from "../stores/confirm";
import { toast } from "../stores/toast";

const searchQuery = ref("");
const selected = ref(null);
const fullName = (c) =>
  [c?.name?.first_name, c?.name?.last_name].filter(Boolean).join(" ") ||
  "Coach";
const filteredCoaches = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  return q
    ? coaches.value.filter((c) => fullName(c).toLowerCase().includes(q))
    : coaches.value;
});
const detailRows = computed(() => {
  const c = selected.value;
  if (!c) return [];
  return [
    {
      label: "Specialty",
      value: c.specialization || "N/A",
      icon: "bi-star-fill",
    },
    {
      label: "Experience",
      value: (c.experience_years || 0) + " years",
      icon: "bi-calendar-check",
    },
    { label: "Gender", value: c.gender || "N/A", icon: "bi-person" },
    { label: "Age", value: c.age ?? "N/A", icon: "bi-cake" },
    { label: "Email", value: c.email || "N/A", icon: "bi-envelope" },
    { label: "Phone", value: c.phone || "N/A", icon: "bi-telephone" },
  ];
});

const GET_API_URL = "https://anubis-gym-2.onrender.com/api/v3/trainer_profile/";
const VERIFY_API_URL =
  "https://anubis-gym-2.onrender.com/api/v3/trainer_profile/verify/";

const coaches = ref([]);
const isLoading = ref(false);
const error = ref(null);
const isVerifying = ref(null);

// --- Fetch all coaches (GET) ---
const fetchCoaches = async () => {
  isLoading.value = true;
  error.value = null;
  try {
    const response = await fetch(GET_API_URL);
    if (!response.ok) {
      throw new Error(`Failed to fetch data (Status: ${response.status})`);
    }
    const data = await response.json();

    // Use the same logic as TraineesList to find the data array
    coaches.value = data.data || data || [];
    clearSample("Coach Profiles");
  } catch (err) {
    console.error("Fetch Error:", err);
    // Show labelled sample data instead of an empty error page.
    coaches.value = sampleList("coaches");
    markSample("Coach Profiles");
  } finally {
    isLoading.value = false;
  }
};

// --- Verify a coach (PUT) ---
const verifyCoach = async (coachToVerify) => {
  if (!guardWrite("Verifying coaches")) return;
  const ok = await confirmDialog({
    title: "Verify this coach?",
    message: fullName(coachToVerify) + " will be marked as verified.",
    confirmText: "Verify",
    variant: "primary",
  });
  if (!ok) return;
  isVerifying.value = coachToVerify._id;
  try {
    const response = await fetch(VERIFY_API_URL + coachToVerify._id, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to verify (Status: ${response.status})`);
    }

    // Update local state
    const index = coaches.value.findIndex((c) => c._id === coachToVerify._id);
    if (index !== -1) {
      // ✅ THE FIX IS HERE
      coaches.value[index].is_verified = true;
    }
    toast.success(fullName(coachToVerify) + " is now verified.");
  } catch (err) {
    console.error("Verification Error:", err);
    toast.error(`Error verifying coach: ${err.message}`);
  } finally {
    isVerifying.value = null;
  }
};

onMounted(() => {
  fetchCoaches();
});
</script>
<style scoped>
.coach-tools {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
}
.coach-search {
  max-width: 320px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.15);
  color: #fff;
  border-radius: 10px;
}
.coach-search:focus {
  background: rgba(255, 255, 255, 0.16);
  color: #fff;
  border-color: #ff416c;
  box-shadow: none;
}
/* These styles are identical to TraineesList.vue */
.coaches-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #000000, #2c3e50, #111);
  color: #fff;
}
.page-title {
  background: linear-gradient(90deg, #ff4b2b, #ff416c);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}
.coach-card {
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(5px);
  border-radius: 15px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  transition: all 0.3s ease;
}
.coach-card:hover {
  background: rgba(255, 255, 255, 0.1);
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.5);
}
.profile-img {
  width: 60px;
  height: 60px;
  object-fit: cover;
  border: 3px solid #ff416c;
}
.detail-list li {
  padding: 5px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  font-size: 0.95rem;
}
.gradient-text {
  background: linear-gradient(90deg, #ff4b2b, #ff416c);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}
</style>
