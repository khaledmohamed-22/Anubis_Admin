<template>
  <button type="button" class="back-btn" aria-label="Go back" @click="goBack">
    <i class="bi bi-arrow-left" aria-hidden="true"></i>
    <span></span>
  </button>
</template>

<script setup>
import { useRouter } from "vue-router";

const router = useRouter();

// Go to the previous page in the app, or to the landing page
// if this page was opened directly.
const goBack = () => {
  if (window.history.state?.back) router.back();
  else router.push("/");
};
</script>

<style scoped>
.back-btn {
  position: absolute;
  top: calc(16px + env(safe-area-inset-top, 0px));
  left: calc(16px + env(safe-area-inset-left, 0px));
  z-index: 20;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  min-height: 44px;
  padding: 0 1rem;
  border: 1px solid rgba(255, 65, 108, 0.6);
  border-radius: 12px;
  background: rgba(0, 0, 0, 0.55);
  color: #fff;
  font-weight: 600;
  cursor: pointer;
}
.back-btn:active {
  transform: scale(0.97);
}
.back-btn:focus-visible {
  outline: 2px solid #ff416c;
  outline-offset: 2px;
}
@media (hover: hover) {
  .back-btn:hover {
    background: rgba(255, 65, 108, 0.2);
  }
}
</style>
