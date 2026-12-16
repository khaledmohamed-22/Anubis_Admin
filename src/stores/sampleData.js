// Tracks which pages are currently showing SAMPLE data because their API
// request failed. A banner in App.vue reads this so it is always obvious.
import { reactive, computed } from "vue";

const state = reactive({ keys: {} });

export function markSample(label) {
  state.keys[label] = true;
}
export function clearSample(label) {
  delete state.keys[label];
}
export function resetSample() {
  Object.keys(state.keys).forEach((k) => delete state.keys[k]);
}
export const sampleLabels = computed(() => Object.keys(state.keys));
