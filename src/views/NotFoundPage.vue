<template>
  <div class="container py-5">
    <div class="agms-panel nf-card agms-fade-up">
      <div class="nf-code gradient-text">404</div>
      <h3 class="fw-bold mb-2">Page not found</h3>
      <p class="text-muted mb-4">
        The page <code>{{ $route.fullPath }}</code> doesn't exist or was moved.
      </p>
      <div class="d-flex gap-2 justify-content-center flex-wrap">
        <router-link :to="homePath" class="agms-btn"
          ><i class="bi bi-speedometer2"></i> Go to Dashboard</router-link
        >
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
import { auth, homeFor } from "../stores/auth";

const homePath = computed(() => homeFor(auth.session));
</script>

<style scoped>
.nf-card {
  max-width: 560px;
  margin: 3rem auto;
  padding: 3rem 1.5rem;
  text-align: center;
}
.nf-code {
  font-size: clamp(4rem, 14vw, 7rem);
  font-weight: 900;
  line-height: 1;
  margin-bottom: 0.5rem;
}
code {
  color: #ff8aa3;
  overflow-wrap: anywhere;
}
</style>
