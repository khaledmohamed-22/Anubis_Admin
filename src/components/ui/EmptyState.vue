<template>
  <div class="empty-state">
    <div class="empty-icon"><i class="bi" :class="icon"></i></div>
    <h5 class="empty-title">{{ title }}</h5>
    <p v-if="message" class="empty-message">{{ message }}</p>
    <div v-if="$slots.default" class="empty-actions"><slot></slot></div>
  </div>
</template>

<script setup>
// eslint-disable-next-line no-undef
defineProps({
  icon: { type: String, default: "bi-inbox" },
  title: { type: String, default: "Nothing here yet" },
  message: { type: String, default: "" },
});
</script>

<style scoped>
.empty-state {
  text-align: center;
  padding: 2rem 1rem;
  color: var(--agms-text-muted);
}
.empty-icon {
  width: 64px;
  height: 64px;
  margin: 0 auto 0.9rem;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.7rem;
  color: var(--agms-accent-1);
  background: rgba(var(--agms-accent-rgb), 0.1);
  border: 1px dashed rgba(var(--agms-accent-rgb), 0.4);
}
.empty-title {
  color: var(--agms-text);
  font-weight: 600;
  margin-bottom: 0.35rem;
}
.empty-message {
  max-width: 420px;
  margin: 0 auto 1rem;
  font-size: 0.92rem;
}
.empty-actions {
  display: flex;
  gap: 0.6rem;
  justify-content: center;
  flex-wrap: wrap;
}
</style>
