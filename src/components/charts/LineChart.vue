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
        <linearGradient
          v-for="(s, i) in coloredSeries"
          :id="uid + '-fill-' + i"
          :key="'g' + i"
          x1="0"
          y1="0"
          x2="0"
          y2="1"
        >
          <stop offset="0" :stop-color="s.color" stop-opacity="0.38" />
          <stop offset="1" :stop-color="s.color" stop-opacity="0" />
        </linearGradient>
        <clipPath :id="uid + '-clip'">
          <rect
            :x="0"
            :y="0"
            :width="pad.left + innerW * progress + 6"
            :height="height"
          />
        </clipPath>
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

      <g class="x-axis">
        <text
          v-for="(label, i) in labels"
          v-show="i % labelStep === 0"
          :key="'x' + i"
          :x="xFor(i)"
          :y="height - 8"
          text-anchor="middle"
          class="axis-text"
        >
          {{ label }}
        </text>
      </g>

      <g :clip-path="'url(#' + uid + '-clip)'">
        <template v-for="(s, i) in coloredSeries" :key="'s' + i">
          <path
            v-if="area"
            :d="s.areaD"
            :fill="'url(#' + uid + '-fill-' + i + ')'"
          />
          <path
            :d="s.lineD"
            fill="none"
            :stroke="s.color"
            stroke-width="2.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <circle
            v-for="(p, j) in s.points"
            :key="'d' + i + '-' + j"
            :cx="p.x"
            :cy="p.y"
            r="3.5"
            :fill="s.color"
            stroke="#15151a"
            stroke-width="1.5"
          />
        </template>
      </g>

      <g v-if="hover >= 0" class="hover-layer" pointer-events="none">
        <line
          :x1="xFor(hover)"
          :x2="xFor(hover)"
          :y1="pad.top"
          :y2="pad.top + innerH"
          stroke="rgba(255,255,255,0.35)"
          stroke-dasharray="4 4"
        />
        <circle
          v-for="(s, i) in coloredSeries"
          :key="'h' + i"
          :cx="xFor(hover)"
          :cy="s.points[hover].y"
          r="6"
          :fill="s.color"
          stroke="#fff"
          stroke-width="2"
        />
      </g>

      <rect
        :x="pad.left"
        :y="pad.top"
        :width="innerW"
        :height="innerH"
        fill="transparent"
        @pointermove="onMove"
        @pointerdown="onMove"
      />
    </svg>

    <div v-if="hover >= 0" class="chart-tip" :style="tipStyle">
      <div class="tip-title">{{ labels[hover] }}</div>
      <div v-for="(s, i) in coloredSeries" :key="'tip' + i" class="tip-row">
        <span class="tip-dot" :style="{ background: s.color }"></span>
        <span class="tip-name">{{ s.name }}</span>
        <strong>{{ formatter(s.values[hover]) }}</strong>
      </div>
    </div>

    <div v-if="series.length > 1" class="chart-legend">
      <span v-for="(s, i) in coloredSeries" :key="'l' + i" class="legend-item">
        <span class="tip-dot" :style="{ background: s.color }"></span
        >{{ s.name }}
      </span>
    </div>
  </div>
</template>

<script>
let counter = 0;
</script>

<script setup>
import { ref, computed } from "vue";
import { useElementWidth, useReveal } from "../../composables/motion";
import {
  niceTicks,
  areaPath,
  smoothPath,
  scaleLinear,
} from "../../utils/chartMath";
import { formatCompact, formatNumber } from "../../utils/format";

// eslint-disable-next-line no-undef
const props = defineProps({
  labels: { type: Array, required: true },
  series: { type: Array, required: true }, // [{ name, values, color? }]
  height: { type: Number, default: 260 },
  area: { type: Boolean, default: true },
  formatter: { type: Function, default: (v) => formatNumber(v) },
  ariaLabel: { type: String, default: "Line chart" },
});

const COLORS = ["#ff416c", "#38bdf8", "#ffb020", "#a78bfa"];
const uid = "lc" + ++counter;

const wrap = ref(null);
const hover = ref(-1);
const width = useElementWidth(wrap, 600);
const { progress } = useReveal(1000);

const pad = { top: 16, right: 18, bottom: 30, left: 48 };
const innerW = computed(() => Math.max(40, width.value - pad.left - pad.right));
const innerH = computed(() =>
  Math.max(40, props.height - pad.top - pad.bottom)
);

const maxValue = computed(() => {
  const all = props.series.flatMap((s) => s.values);
  return all.length ? Math.max(...all, 1) : 1;
});
const ticks = computed(() => niceTicks(maxValue.value, 4));
const yMax = computed(() => ticks.value[ticks.value.length - 1] || 1);

const yScale = computed(() =>
  scaleLinear(0, yMax.value, pad.top + innerH.value, pad.top)
);
const yFor = (v) => yScale.value(v);
const xFor = (i) => {
  const n = props.labels.length;
  if (n <= 1) return pad.left + innerW.value / 2;
  return pad.left + (i * innerW.value) / (n - 1);
};

const labelStep = computed(() => {
  const fit = Math.max(1, Math.floor(innerW.value / 56));
  return Math.max(1, Math.ceil(props.labels.length / fit));
});

const coloredSeries = computed(() =>
  props.series.map((s, i) => {
    const points = s.values.map((v, j) => ({ x: xFor(j), y: yFor(v) }));
    const baseline = pad.top + innerH.value;
    return {
      ...s,
      color: s.color || COLORS[i % COLORS.length],
      points,
      lineD: smoothPath(points, pad.top, baseline),
      areaD: areaPath(points, baseline, pad.top, baseline),
    };
  })
);

function onMove(event) {
  const svg = event.currentTarget.ownerSVGElement;
  if (!svg) return;
  const rect = svg.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const n = props.labels.length;
  if (n <= 1) {
    hover.value = 0;
    return;
  }
  const idx = Math.round(((x - pad.left) / innerW.value) * (n - 1));
  hover.value = Math.min(n - 1, Math.max(0, idx));
}

const tipStyle = computed(() => {
  const x = xFor(Math.max(0, hover.value));
  const clamped = Math.min(width.value - 90, Math.max(90, x));
  return { left: clamped + "px", top: "4px" };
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
.chart-tip {
  position: absolute;
  transform: translateX(-50%);
  pointer-events: none;
  min-width: 130px;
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
}
.chart-legend {
  display: flex;
  gap: 1rem;
  justify-content: center;
  flex-wrap: wrap;
  margin-top: 0.4rem;
  font-size: 0.78rem;
  color: var(--agms-text-dim);
}
.legend-item {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
}
</style>
