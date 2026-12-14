// Animation helpers that honour both the in-app "Animations" setting and the
// operating-system "reduce motion" preference.
import { ref, onMounted, onBeforeUnmount } from "vue";
import { settings } from "../stores/settings";
import { easeOutCubic } from "../utils/chartMath";

export function motionEnabled() {
  if (!settings.appearance.animations) return false;
  try {
    return !(
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  } catch (_e) {
    return true;
  }
}

// Animates a 0 → 1 progress value (eased). Call replay() to run it again.
export function useReveal(duration = 900) {
  const progress = ref(0);
  let raf = 0;

  function replay() {
    cancelAnimationFrame(raf);
    if (!motionEnabled()) {
      progress.value = 1;
      return;
    }
    progress.value = 0;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      progress.value = easeOutCubic(t);
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }

  onMounted(replay);
  onBeforeUnmount(() => cancelAnimationFrame(raf));
  return { progress, replay };
}

// Reactive pixel width of an element (ResizeObserver with a window fallback).
export function useElementWidth(elRef, fallback = 600) {
  const width = ref(fallback);
  let observer = null;

  const measure = () => {
    const el = elRef.value;
    if (el && el.clientWidth) width.value = el.clientWidth;
  };

  onMounted(() => {
    measure();
    if (typeof ResizeObserver !== "undefined" && elRef.value) {
      observer = new ResizeObserver(measure);
      observer.observe(elRef.value);
    } else {
      window.addEventListener("resize", measure);
    }
  });

  onBeforeUnmount(() => {
    if (observer) observer.disconnect();
    window.removeEventListener("resize", measure);
  });

  return width;
}
