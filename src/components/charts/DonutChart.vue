<template>
  <div class="donut-wrap">
    <div
      class="donut-figure"
      :style="{ width: size + 'px', height: size + 'px' }"
    >
      <svg
        :width="size"
        :height="size"
        :viewBox="'0 0 ' + size + ' ' + size"
        role="img"
        :aria-label="ariaLabel"
      >
        <circle
          :cx="size / 2"
          :cy="size / 2"
          :r="radius"
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          :stroke-width="stroke"
        />
        <circle
          v-for="(seg, i) in segs"
          :key="'seg' + i"
          :cx="size / 2"
          :cy="size / 2"
          :r="radius"
          fill="none"
          :stroke="colors[i]"
          :stroke-width="active === i ? stroke + 6 : stroke"
          :stroke-dasharray="
            seg.dash * progress + ' ' + (circumference - seg.dash * progress)
          "
          :stroke-dashoffset="seg.offset"
          :opacity="active >= 0 && active !== i ? 0.4 : 1"
          :transform="'rotate(-90 ' + size / 2 + ' ' + size / 2 + ')'"
          class="seg"
          @pointerenter="active = i"
          @pointerleave="active = -1"
        />
      </svg>
      <div class="donut-center">
        <div class="center-value">{{ centerValue }}</div>
        <div class="center-label">{{ centerText }}</div>
      </div>
    </div>

    <ul class="donut-legend">
      <li
        v-for="(item, i) in items"
        :key="'li' + i"
        :class="{ dim: active >= 0 && active !== i }"
        @pointerenter="active = i"
        @pointerleave="active = -1"
      >
        <span class="dot" :style="{ background: colors[i] }"></span>
        <span class="lbl">{{ item.label }}</span>
        <span class="val">{{ item.value }}</span>
        <span class="pct">{{ percent(item.value) }}%</span>
      </li>
    </ul>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import { useReveal } from "../../composables/motion";
import { donutSegments } from "../../utils/chartMath";

// eslint-disable-next-line no-undef
const props = defineProps({
  items: { type: Array, required: true }, // [{ label, value }]
  size: { type: Number, default: 180 },
  stroke: { type: Number, default: 22 },
  totalLabel: { type: String, default: "Total" },
  ariaLabel: { type: String, default: "Distribution chart" },
});

const PALETTE = [
  "#ff416c",
  "#ffb020",
  "#38bdf8",
  "#a78bfa",
  "#34d399",
  "#fb7185",
  "#94a3b8",
];

const active = ref(-1);
const { progress } = useReveal(1000);

const radius = computed(() => (props.size - props.stroke - 8) / 2);
const circumference = computed(() => 2 * Math.PI * radius.value);
const total = computed(() =>
  props.items.reduce((s, i) => s + (Number(i.value) || 0), 0)
);
const segs = computed(() =>
  donutSegments(
    props.items.map((i) => i.value),
    radius.value,
    3
  )
);
const colors = computed(() =>
  props.items.map((_, i) => PALETTE[i % PALETTE.length])
);

const percent = (v) =>
  total.value ? Math.round(((Number(v) || 0) / total.value) * 100) : 0;

const centerValue = computed(() =>
  active.value >= 0 && props.items[active.value]
    ? props.items[active.value].value
    : total.value
);
const centerText = computed(() =>
  active.value >= 0 && props.items[active.value]
    ? props.items[active.value].label
    : props.totalLabel
);
</script>

<style scoped>
.donut-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1.25rem;
  flex-wrap: wrap;
}
.donut-figure {
  position: relative;
  flex: 0 0 auto;
}
.seg {
  transition: stroke-width 0.2s ease, opacity 0.2s ease;
  cursor: pointer;
}
.donut-center {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  text-align: center;
  padding: 0 28%;
}
.center-value {
  font-size: 1.7rem;
  font-weight: 700;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
}
.center-label {
  font-size: 0.7rem;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--agms-text-muted);
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.donut-legend {
  list-style: none;
  margin: 0;
  padding: 0;
  flex: 1 1 160px;
  min-width: 150px;
  font-size: 0.85rem;
}
.donut-legend li {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.3rem 0.4rem;
  border-radius: 8px;
  transition: opacity 0.2s ease, background 0.2s ease;
  cursor: default;
}
.donut-legend li:hover {
  background: rgba(255, 255, 255, 0.05);
}
.donut-legend li.dim {
  opacity: 0.45;
}
.dot {
  width: 10px;
  height: 10px;
  border-radius: 3px;
  flex: 0 0 auto;
}
.lbl {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--agms-text-dim);
}
.val {
  font-weight: 700;
}
.pct {
  width: 2.6rem;
  text-align: right;
  color: var(--agms-text-muted);
  font-size: 0.78rem;
}
</style>
