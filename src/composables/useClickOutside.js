// Calls `handler` when a pointer press happens outside `elRef`, or Escape is pressed.
import { onMounted, onBeforeUnmount } from "vue";

export function useClickOutside(elRef, handler) {
  const onPointer = (event) => {
    const el = elRef.value;
    if (el && !el.contains(event.target)) handler(event);
  };
  const onKey = (event) => {
    if (event.key === "Escape") handler(event);
  };
  onMounted(() => {
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
  });
  onBeforeUnmount(() => {
    document.removeEventListener("pointerdown", onPointer);
    document.removeEventListener("keydown", onKey);
  });
}
