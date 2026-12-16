<template>
  <ul class="hbar-list">
    <li v-for="(item, i) in items" :key="item.label + i" class="hbar-item">
      <div class="hbar-head">
        <span class="hbar-label">{{ item.label }}</span>
        <span class="hbar-value"
          >{{ item.value
          }}<span v-if="suffix" class="hbar-suffix">{{ suffix }}</span></span
        >
      </div>
      <div class="hbar-track">
        <div
          class="hbar-fill"
          :style="{
            width: ready ? pct(item.value) + '%' : '0%',
            background: item.color || defaultFill,
            transitionDelay: i * 70 + 'ms',
          }"
        ></div>
      </div>
    </li>
  </ul>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";

// eslint-disable-next-line no-undef
const props = defineProps({
  items: { type: Array, required: true }, // [{ label, value, color? }]
  max: { type: Number, default: 0 }, // 0 = auto (largest value)
  suffix: { type: String, default: "" },
});

const defaultFill = "linear-gradient(90deg, #ff4b2b, #ff416c)";
const ready = ref(false);

const ceiling = computed(() => {
  if (props.max > 0) return props.max;
  const m = Math.max(0, ...props.items.map((i) => Number(i.value) || 0));
  return m || 1;
});

const pct = (v) =>
  Math.min(100, Math.max(0, ((Number(v) || 0) / ceiling.value) * 100));

onMounted(() => {
  requestAnimationFrame(() => {
    ready.value = true;
  });
});
</script>

<style scoped>
.hbar-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}
.hbar-head {
  display: flex;
  justify-content: space-between;
  gap: 0.75rem;
  font-size: 0.85rem;
  margin-bottom: 0.3rem;
}
.hbar-label {
  color: var(--agms-text-dim);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.hbar-value {
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}
.hbar-suffix {
  font-weight: 500;
  color: var(--agms-text-muted);
  margin-left: 0.15rem;
}
.hbar-track {
  height: 8px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.07);
  overflow: hidden;
}
.hbar-fill {
  height: 100%;
  border-radius: 999px;
  min-width: 0;
  transition: width 0.9s var(--agms-ease);
}
</style>
