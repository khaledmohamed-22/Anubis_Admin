<template>
  <component
    :is="to ? 'router-link' : 'div'"
    :to="to || undefined"
    class="agms-panel stat-card"
    :class="[tone && 'tone-' + tone, { 'is-hoverable': !!to, 'is-link': !!to }]"
  >
    <div class="stat-top">
      <span class="stat-icon"><i class="bi" :class="icon"></i></span>
      <DemoBadge v-if="demo" :hint="demoHint" />
    </div>
    <div class="stat-label">{{ label }}</div>
    <div v-if="loading" class="stat-skeleton">
      <SkeletonBlock width="60%" height="2rem" />
      <SkeletonBlock width="85%" height="0.8rem" />
    </div>
    <template v-else>
      <div class="stat-value">
        <span v-if="prefix" class="stat-affix">{{ prefix }}</span
        >{{ display }}<span v-if="suffix" class="stat-affix">{{ suffix }}</span>
      </div>
      <div v-if="hint" class="stat-hint">{{ hint }}</div>
    </template>
  </component>
</template>

<script setup>
import { ref, watch, onMounted, onBeforeUnmount, computed } from "vue";
import DemoBadge from "./DemoBadge.vue";
import SkeletonBlock from "./SkeletonBlock.vue";
import { motionEnabled } from "../../composables/motion";
import { easeOutCubic } from "../../utils/chartMath";
import { formatNumber } from "../../utils/format";

// eslint-disable-next-line no-undef
const props = defineProps({
  label: { type: String, required: true },
  value: { type: Number, default: 0 },
  icon: { type: String, default: "bi-activity" },
  prefix: { type: String, default: "" },
  suffix: { type: String, default: "" },
  hint: { type: String, default: "" },
  tone: { type: String, default: "" },
  loading: { type: Boolean, default: false },
  demo: { type: Boolean, default: false },
  demoHint: { type: String, default: undefined },
  to: { type: String, default: "" },
});

const shown = ref(0);
let raf = 0;

const display = computed(() => formatNumber(Math.round(shown.value)));

function animateTo(target, from = 0) {
  cancelAnimationFrame(raf);
  if (!motionEnabled()) {
    shown.value = target;
    return;
  }
  const duration = 1100;
  const start = performance.now();
  const step = (now) => {
    const t = Math.min(1, (now - start) / duration);
    shown.value = from + (target - from) * easeOutCubic(t);
    if (t < 1) raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
}

onMounted(() => {
  if (!props.loading) animateTo(props.value);
});

watch(
  () => [props.value, props.loading],
  ([value, loading], [, wasLoading]) => {
    if (loading) return;
    animateTo(value, wasLoading ? 0 : shown.value);
  }
);

onBeforeUnmount(() => cancelAnimationFrame(raf));
</script>

<style scoped>
.stat-card {
  display: block;
  padding: 1.1rem 1.25rem 1.2rem;
  text-decoration: none;
  color: var(--agms-text);
  position: relative;
  overflow: hidden;
}
.stat-card::after {
  content: "";
  position: absolute;
  right: -30px;
  top: -30px;
  width: 110px;
  height: 110px;
  border-radius: 50%;
  background: radial-gradient(
    circle,
    rgba(var(--agms-accent-rgb), 0.22),
    transparent 70%
  );
  pointer-events: none;
}
.stat-card.is-link {
  cursor: pointer;
}
.stat-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  margin-bottom: 0.7rem;
}
.stat-icon {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  color: #fff;
  background: var(--agms-gradient-diag);
  box-shadow: 0 6px 16px rgba(var(--agms-accent-rgb), 0.35);
}
.tone-success .stat-icon {
  background: linear-gradient(135deg, #11998e, #38ef7d);
  box-shadow: 0 6px 16px rgba(46, 204, 113, 0.3);
}
.tone-info .stat-icon {
  background: linear-gradient(135deg, #2193b0, #6dd5ed);
  box-shadow: 0 6px 16px rgba(56, 189, 248, 0.3);
}
.tone-warning .stat-icon {
  background: linear-gradient(135deg, #f7971e, #ffd200);
  box-shadow: 0 6px 16px rgba(255, 176, 32, 0.3);
}
.stat-label {
  font-size: 0.78rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--agms-text-dim);
}
.stat-value {
  font-size: 2rem;
  font-weight: 700;
  line-height: 1.15;
  margin-top: 0.2rem;
  font-variant-numeric: tabular-nums;
}
.stat-affix {
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--agms-text-dim);
  margin: 0 0.25rem;
}
.stat-hint {
  margin-top: 0.3rem;
  font-size: 0.8rem;
  color: var(--agms-text-muted);
}
.stat-skeleton {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  margin-top: 0.4rem;
}
</style>
