// Loads every backend list the dashboard needs, in parallel. A failing
// service never blocks the others: each source reports "ok" or "error".
import { API_SERVICES } from "../config";
import { sampleList } from "../data/sampleApi";
import { markSample } from "../stores/sampleData";

export async function fetchJson(url, timeoutMs = 25000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

export function unwrapList(json) {
  if (Array.isArray(json)) return json;
  if (json && Array.isArray(json.data)) return json.data;
  return [];
}

export async function loadDashboardSources() {
  const keys = [
    "trainees",
    "coaches",
    "plans",
    "posts",
    "providers",
    "specializations",
  ];
  const services = keys.map((k) => API_SERVICES.find((s) => s.key === k));
  const settled = await Promise.allSettled(
    services.map((s) => fetchJson(s.url))
  );
  const data = {};
  const status = {};
  settled.forEach((r, i) => {
    const key = keys[i];
    if (r.status === "fulfilled") {
      data[key] = unwrapList(r.value);
      status[key] = "ok";
    } else {
      // Fall back to clearly labelled sample data so the dashboard stays useful.
      data[key] = sampleList(key);
      status[key] = data[key].length ? "sample" : "error";
      if (data[key].length) markSample(services[i].name);
    }
  });
  return { data, status };
}

// Lightweight reachability probe for Settings → System Information.
export async function pingService(url, timeoutMs = 15000) {
  const started = performance.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    return {
      ok: res.ok,
      status: res.status,
      ms: Math.round(performance.now() - started),
    };
  } catch (e) {
    return {
      ok: false,
      status: 0,
      ms: Math.round(performance.now() - started),
    };
  } finally {
    clearTimeout(timer);
  }
}
