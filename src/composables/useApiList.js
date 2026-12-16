// Loads one of the existing backend lists (config.js API_SERVICES) read-only,
// with loading / error / retry state. Used by the Member Portal pages.
import { ref, onMounted } from "vue";
import { API_SERVICES } from "../config";
import { fetchJson, unwrapList } from "../services/dashboardApi";
import { sampleList } from "../data/sampleApi";
import { markSample, clearSample } from "../stores/sampleData";

export function useApiList(key, { immediate = true } = {}) {
  const items = ref([]);
  const loading = ref(false);
  const error = ref("");
  // True when the request failed and `items` holds clearly labelled sample data.
  const usingSample = ref(false);

  async function load() {
    const service = API_SERVICES.find((s) => s.key === key);
    if (!service) {
      error.value = `Unknown service "${key}".`;
      return;
    }
    loading.value = true;
    error.value = "";
    try {
      items.value = unwrapList(await fetchJson(service.url));
      usingSample.value = false;
      clearSample(service.name);
    } catch (e) {
      // Keep the page usable: show sample data, flagged by the global banner.
      items.value = sampleList(key);
      usingSample.value = items.value.length > 0;
      if (usingSample.value) markSample(service.name);
      else
        error.value =
          e && e.name === "AbortError"
            ? "The server took too long to respond."
            : "The data could not be loaded. Check your connection and try again.";
    } finally {
      loading.value = false;
    }
  }

  if (immediate) onMounted(load);
  return { items, loading, error, load, usingSample };
}

// Price after the plan's percentage discount.
export function discountedPrice(plan) {
  const price = Number(plan.price) || 0;
  const pct = Number(plan.discount_percent) || 0;
  return pct > 0 ? Math.round(price * (1 - pct / 100) * 100) / 100 : price;
}
