<template>
  <section
    class="agms-panel glass-panel"
    :class="{ 'is-hoverable': hoverable }"
  >
    <header v-if="title || $slots.actions" class="panel-head">
      <div class="panel-title-wrap">
        <i v-if="icon" class="bi panel-icon" :class="icon"></i>
        <div class="panel-titles">
          <h3 class="panel-title">{{ title }}</h3>
          <p v-if="subtitle" class="panel-subtitle">{{ subtitle }}</p>
        </div>
        <DemoBadge v-if="demo" class="ms-1" />
      </div>
      <div v-if="$slots.actions" class="panel-actions">
        <slot name="actions"></slot>
      </div>
    </header>
    <div class="agms-panel-body panel-body" :class="{ 'no-pad': flush }">
      <slot></slot>
    </div>
    <footer v-if="$slots.footer" class="panel-foot">
      <slot name="footer"></slot>
    </footer>
  </section>
</template>

<script setup>
import DemoBadge from "./DemoBadge.vue";

// eslint-disable-next-line no-undef
defineProps({
  title: { type: String, default: "" },
  subtitle: { type: String, default: "" },
  icon: { type: String, default: "" },
  demo: { type: Boolean, default: false },
  hoverable: { type: Boolean, default: false },
  flush: { type: Boolean, default: false },
});
</script>

<style scoped>
.glass-panel {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  flex-wrap: wrap;
  padding: 1.1rem 1.35rem 0;
}
.panel-title-wrap {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  min-width: 0;
  flex-wrap: wrap;
}
.panel-icon {
  font-size: 1.2rem;
  background: var(--agms-gradient);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}
.panel-titles {
  min-width: 0;
}
.panel-title {
  margin: 0;
  font-size: 1.02rem;
  font-weight: 700;
  color: var(--agms-text);
}
.panel-subtitle {
  margin: 0.1rem 0 0;
  font-size: 0.8rem;
  color: var(--agms-text-muted);
}
.panel-actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
}
.panel-body {
  padding: 1.1rem 1.35rem 1.35rem;
  flex: 1;
  min-width: 0;
}
.panel-body.no-pad {
  padding: 0;
}
.panel-foot {
  padding: 0.75rem 1.35rem;
  border-top: 1px solid var(--agms-border);
}
</style>
