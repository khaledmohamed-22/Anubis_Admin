<template>
  <div class="timeline-wrap">
    <ol class="steps" aria-label="Application progress">
      <li
        v-for="(step, i) in TIMELINE_STEPS"
        :key="step.key"
        class="step"
        :class="stepClass(i)"
        :aria-current="i === state.current ? 'step' : undefined"
      >
        <span class="dot"><i class="bi" :class="iconFor(i, step)"></i></span>
        <span class="label">{{ labelFor(i, step) }}</span>
      </li>
    </ol>

    <ul v-if="history.length" class="history">
      <li v-for="(h, i) in orderedHistory" :key="i">
        <span class="h-dot" :class="'tone-' + statusMeta(h.status).tone"></span>
        <div>
          <strong>{{ statusMeta(h.status).label }}</strong>
          <span class="h-time">{{ formatDateTime(h.at) }}</span>
          <p v-if="h.note" class="h-note">{{ h.note }}</p>
        </div>
      </li>
    </ul>
  </div>
</template>

<script setup>
import { computed } from "vue";
import {
  TIMELINE_STEPS,
  timelineState,
  statusMeta,
} from "../../services/member/constants";
import { formatDateTime } from "../../utils/format";

// eslint-disable-next-line no-undef
const props = defineProps({
  status: { type: String, required: true },
  history: { type: Array, default: () => [] },
});

const state = computed(() => timelineState(props.status));
const orderedHistory = computed(() => [...props.history].reverse());

function stepClass(i) {
  const s = state.value;
  return {
    done: i < s.current || (i === s.current && s.outcome === "success"),
    current: i === s.current && s.outcome !== "success",
    danger: i === s.current && s.outcome === "danger",
    attention: i === s.current && s.outcome === "attention",
  };
}
function iconFor(i, step) {
  const s = state.value;
  if (i === s.current && s.outcome === "danger") return "bi-x-lg";
  if (i === s.current && s.outcome === "attention") return "bi-exclamation-lg";
  if (i < s.current || (i === s.current && s.outcome === "success"))
    return "bi-check-lg";
  return step.icon;
}
function labelFor(i, step) {
  const s = state.value;
  if (i === 2 && s.current === 2)
    return s.outcome === "danger" ? "Rejected" : "Approved";
  if (i === 1 && s.outcome === "attention") return "Documents needed";
  return step.label;
}
</script>

<style scoped>
.steps {
  list-style: none;
  display: flex;
  padding: 0;
  margin: 0 0 1.25rem;
  position: relative;
}
.step {
  flex: 1;
  text-align: center;
  position: relative;
  color: var(--agms-text-muted);
  font-size: 0.82rem;
}
.step::before {
  content: "";
  position: absolute;
  top: 19px;
  left: -50%;
  width: 100%;
  height: 3px;
  background: var(--agms-border);
  z-index: 0;
}
.step:first-child::before {
  display: none;
}
.step.done::before,
.step.current::before,
.step.danger::before,
.step.attention::before {
  background: var(--agms-gradient);
}
.dot {
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #1b1b20;
  border: 2px solid var(--agms-border-strong);
  font-size: 1.05rem;
  margin-bottom: 0.4rem;
  transition: all 0.35s var(--agms-ease);
}
.step.done .dot {
  background: var(--agms-gradient-diag);
  border-color: transparent;
  color: #fff;
}
.step.current .dot {
  border-color: var(--agms-accent-1);
  color: #fff;
  box-shadow: 0 0 0 5px rgba(var(--agms-accent-rgb), 0.2);
  animation: step-pulse 2s ease-in-out infinite;
}
.step.danger .dot {
  background: var(--agms-danger);
  border-color: transparent;
  color: #fff;
  animation: none;
}
.step.attention .dot {
  background: var(--agms-warning);
  border-color: transparent;
  color: #111;
}
.step.done,
.step.current,
.step.danger,
.step.attention {
  color: var(--agms-text);
  font-weight: 600;
}
.label {
  display: block;
}
.history {
  list-style: none;
  padding: 0;
  margin: 0;
  border-top: 1px solid var(--agms-border);
  padding-top: 1rem;
}
.history li {
  display: flex;
  gap: 0.75rem;
  padding: 0.45rem 0;
}
.h-dot {
  flex: 0 0 10px;
  height: 10px;
  margin-top: 0.4rem;
  border-radius: 50%;
  background: var(--agms-text-muted);
}
.h-dot.tone-success {
  background: var(--agms-success);
}
.h-dot.tone-warning {
  background: var(--agms-warning);
}
.h-dot.tone-danger {
  background: var(--agms-danger);
}
.h-dot.tone-info {
  background: var(--agms-info);
}
.h-time {
  margin-left: 0.5rem;
  font-size: 0.78rem;
  color: var(--agms-text-muted);
}
.h-note {
  margin: 0.1rem 0 0;
  font-size: 0.86rem;
  color: var(--agms-text-dim);
  overflow-wrap: anywhere;
}
@keyframes step-pulse {
  50% {
    box-shadow: 0 0 0 9px rgba(var(--agms-accent-rgb), 0.05);
  }
}
@media (max-width: 480px) {
  .step {
    font-size: 0.72rem;
  }
}
</style>
