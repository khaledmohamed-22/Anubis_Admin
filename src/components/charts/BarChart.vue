<template>
  <div ref="wrap" class="chart-wrap" @pointerleave="hover = -1">
    <svg
      class="chart-svg"
      :width="width"
      :height="height"
      :viewBox="'0 0 ' + width + ' ' + height"
      role="img"
      :aria-label="ariaLabel"
    >
      <defs>
        <linearGradient :id="uid + '-bar'" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#ff416c" />
          <stop offset="1" stop-color="#ff4b2b" stop-opacity="0.55" />
        </linearGradient>
      </defs>

      <g class="grid">
        <g v-for="t in ticks" :key="'t' + t">
          <line
            :x1="pad.left"
            :x2="pad.left + innerW"
            :y1="yFor(t)"
            :y2="yFor(t)"
            stroke="rgba(255,255,255,0.08)"
          />
          <text
            :x="pad.left - 8"
            :y="yFor(t)"
            dy="0.32em"
            text-anchor="end"
            class="axis-text"
          >
            {{ formatCompact(t) }}
          </text>
        </g>
      </g>

      <g>
        <path
          v-for="(b, i) in bars"
          :key="'b' + i"
          :d="b.d"
          :fill="'url(#' + uid + '-bar)'"
          :opacity="hover >= 0 && hover !== i ? 0.45 : 1"
          class="bar"
        />
        <text
          v-for="(label, i) in labels"
          v-show="i % labelStep === 0"
          :key="'x' + i"
          :x="bars[i] ? bars[i].cx : 0"
          :y="height - 8"
          text-anchor="middle"
          class="axis-text"
        >
          {{ label }}
        </text>
      </g>

      <rect
        v-for="(b, i) in bars"
        :key="'hit' + i"
        :x="b.bandX"
        :y="pad.top"
        :width="b.bandW"
        :height="innerH"
        fill="transparent"
        @pointerenter="hover = i"
        @pointermove="hover = i"
        @pointerdown="hover = i"
      />
    </svg>

    <div v-if="hover >= 0" class="chart-tip" :style="tipStyle">
      <div class="tip-title">{{ labels[hover] }}</div>
      <div class="tip-row">
        <span class="tip-dot"></span>
        <span>{{ seriesName }}</span>
        <strong>{{ formatter(values[hover]) }}</strong>
      </div>
    </div>
  </div>
</template>

<script>
let counter = 0;
</script>

<script setup>
import { ref, computed } from "vue";
import { useElementWidth, useReveal } from "../../composables/motion";
import { niceTicks, scaleLinear } from "../../utils/chartMath";
import { formatCompact, formatNumber } from "../../utils/format";

// eslint-disable-next-line no-undef
const props = defineProps({
  labels: { type: Array, required: true },
  values: { type: Array, required: true },
  seriesName: { type: String, default: "Value" },
  height: { type: Number, default: 260 },
  formatter: { type: Function, default: (v) => formatNumber(v) },
  ariaLabel: { type: String, default: "Bar chart" },
});

const uid = "bc" + ++counter;
const wrap = ref(null);
const hover = ref(-1);
const width = useElementWidth(wrap, 600);
const { progress } = useReveal(900);

const pad = { top: 16, right: 14, bottom: 30, left: 48 };
const innerW = computed(() => Math.max(40, width.value - pad.left - pad.right));
const innerH = computed(() =>
  Math.max(40, props.height - pad.top - pad.bottom)
);

const ticks = computed(() =>
  niceTicks(props.values.length ? Math.max(...props.values, 1) : 1, 4)
);
const yMax = computed(() => ticks.value[ticks.value.length - 1] || 1);
const yScale = computed(() =>
  scaleLinear(0, yMax.value, pad.top + innerH.value, pad.top)
);
const yFor = (v) => yScale.value(v);

const labelStep = computed(() => {
  const n = Math.max(1, props.labels.length);
  const fit = Math.max(1, Math.floor(innerW.value / 48));
  return Math.max(1, Math.ceil(n / fit));
});

const bars = computed(() => {
  const n = Math.max(1, props.values.length);
  const bandW = innerW.value / n;
  const barW = Math.min(46, bandW * 0.62);
  const baseline = pad.top + innerH.value;
  return props.values.map((v, i) => {
    const bandX = pad.left + i * bandW;
    const x = bandX + (bandW - barW) / 2;
    const full = baseline - yFor(v);
    const h = Math.max(0, full * progress.value);
    const y = baseline - h;
    const r = Math.min(7, h, barW / 2);
    const d =
      h <= 0
        ? ""
        : `M${x},${baseline} L${x},${y + r} Q${x},${y} ${x + r},${y} L${
            x + barW - r
          },${y} Q${x + barW},${y} ${x + barW},${y + r} L${
            x + barW
          },${baseline} Z`;
    return { d, bandX, bandW, cx: x + barW / 2 };
  });
});

const tipStyle = computed(() => {
  const i = Math.max(0, hover.value);
  const cx = bars.value[i] ? bars.value[i].cx : 0;
  const clamped = Math.min(width.value - 80, Math.max(80, cx));
  return { left: clamped + "px", top: "2px" };
});
</script>

<style scoped>
.chart-wrap {
  position: relative;
  width: 100%;
  min-width: 0;
}
.chart-svg {
  display: block;
  max-width: 100%;
  touch-action: pan-y;
}
.axis-text {
  fill: #9aa3ad;
  font-size: 11px;
  font-family: "Montserrat", sans-serif;
}
.bar {
  transition: opacity 0.2s ease;
}
.chart-tip {
  position: absolute;
  transform: translateX(-50%);
  pointer-events: none;
  min-width: 120px;
  padding: 0.5rem 0.7rem;
  border-radius: 10px;
  background: rgba(20, 20, 24, 0.96);
  border: 1px solid var(--agms-border-strong);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.5);
  font-size: 0.78rem;
  z-index: 2;
}
.tip-title {
  color: #9aa3ad;
  font-weight: 600;
  margin-bottom: 0.25rem;
}
.tip-row {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  white-space: nowrap;
}
.tip-row strong {
  margin-left: auto;
  padding-left: 0.6rem;
}
.tip-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  display: inline-block;
  background: #ff416c;
}
</style>
