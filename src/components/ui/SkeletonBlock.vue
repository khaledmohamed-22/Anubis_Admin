<template>
  <span
    class="skeleton-block"
    :style="{ width: width, height: height, borderRadius: radius }"
    aria-hidden="true"
  ></span>
</template>

<script setup>
// eslint-disable-next-line no-undef
defineProps({
  width: { type: String, default: "100%" },
  height: { type: String, default: "1rem" },
  radius: { type: String, default: "8px" },
});
</script>

<style scoped>
.skeleton-block {
  display: block;
  background: linear-gradient(
    90deg,
    rgba(255, 255, 255, 0.05) 25%,
    rgba(255, 255, 255, 0.14) 37%,
    rgba(255, 255, 255, 0.05) 63%
  );
  background-size: 300% 100%;
  animation: agms-shimmer 1.4s ease-in-out infinite;
}
</style>
