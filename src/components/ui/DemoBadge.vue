<template>
  <span class="demo-badge" :title="hint">
    <i class="bi bi-flask-fill"></i> {{ label }}
  </span>
</template>

<script setup>
// eslint-disable-next-line no-undef
defineProps({
  label: { type: String, default: "Demo data" },
  hint: {
    type: String,
    default:
      "Sample data for demonstration. It is not loaded from the backend.",
  },
});
</script>

<style scoped>
.demo-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.15rem 0.55rem;
  border-radius: 999px;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: #ffd27a;
  background: rgba(255, 176, 32, 0.12);
  border: 1px dashed rgba(255, 176, 32, 0.5);
  white-space: nowrap;
  cursor: help;
}
</style>
