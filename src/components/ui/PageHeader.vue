<template>
  <div class="page-header agms-fade-up">
    <div class="page-header-text">
      <h2 class="page-header-title gradient-text">
        <i v-if="icon" class="bi me-2" :class="icon"></i>{{ title }}
      </h2>
      <p v-if="subtitle" class="page-header-sub">{{ subtitle }}</p>
    </div>
    <div v-if="$slots.default" class="page-header-actions"><slot></slot></div>
  </div>
</template>

<script setup>
// eslint-disable-next-line no-undef
defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: "" },
  icon: { type: String, default: "" },
});
</script>

<style scoped>
.page-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
  margin-bottom: 1.5rem;
}
.page-header-title {
  font-size: clamp(1.5rem, 2.4vw, 2.1rem);
  font-weight: 700;
  margin: 0;
  display: inline-block;
}
.page-header-sub {
  margin: 0.25rem 0 0;
  color: var(--agms-text-muted);
}
.page-header-actions {
  display: flex;
  gap: 0.6rem;
  flex-wrap: wrap;
  align-items: center;
}
</style>
