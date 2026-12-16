<template>
  <div class="container py-5">
    <div class="agms-panel nf-card agms-fade-up">
      <div class="nf-icon gradient-text">
        <i class="bi bi-shield-lock-fill"></i>
      </div>
      <h3 class="fw-bold mb-2">Access denied</h3>
      <p class="text-muted mb-1">{{ reason }}</p>
      <p v-if="from" class="text-muted small mb-4">
        Requested page: <code>{{ from }}</code>
      </p>
      <div class="d-flex gap-2 justify-content-center flex-wrap mt-4">
        <router-link :to="homePath" class="agms-btn">
          <i class="bi bi-house-door-fill"></i> {{ homeLabel }}
        </router-link>
        <button
          type="button"
          class="agms-btn agms-btn-ghost"
          @click="$router.back()"
        >
          <i class="bi bi-arrow-left"></i> Go back
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { useRoute } from "vue-router";
import { auth, homeFor } from "../stores/auth";

const route = useRoute();
const from = computed(() => String(route.query.from || ""));
const homePath = computed(() => homeFor(auth.session));
const homeLabel = computed(() =>
  auth.isMember ? "Back to my portal" : "Back to the dashboard"
);

const reason = computed(() => {
  if (auth.isMember) {
    return "This area is for gym administrators. Your member account can only open the Member Portal.";
  }
  if (auth.isGuest) {
    return "Guest Demo Mode is read-only and can't open private member pages.";
  }
  return "Administrator accounts can't open member-only pages.";
});
</script>

<style scoped>
.nf-card {
  max-width: 560px;
  margin: 3rem auto;
  padding: 3rem 1.5rem;
  text-align: center;
}
.nf-icon {
  font-size: clamp(3.5rem, 12vw, 5.5rem);
  line-height: 1;
  margin-bottom: 0.75rem;
}
code {
  color: #ff8aa3;
  overflow-wrap: anywhere;
}
</style>
