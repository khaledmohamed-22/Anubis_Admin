<template>
  <label class="toggle-row" :class="{ disabled }">
    <span class="toggle-text">
      <span class="toggle-label">{{ label }}</span>
      <span v-if="description" class="toggle-desc">{{ description }}</span>
    </span>
    <span class="switch">
      <input
        type="checkbox"
        role="switch"
        :checked="modelValue"
        :disabled="disabled"
        @change="$emit('update:modelValue', $event.target.checked)"
      />
      <span class="track"><span class="thumb"></span></span>
    </span>
  </label>
</template>

<script setup>
// eslint-disable-next-line no-undef
defineProps({
  modelValue: { type: Boolean, default: false },
  label: { type: String, required: true },
  description: { type: String, default: "" },
  disabled: { type: Boolean, default: false },
});
// eslint-disable-next-line no-undef
defineEmits(["update:modelValue"]);
</script>

<style scoped>
.toggle-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.8rem 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  cursor: pointer;
}
.toggle-row.disabled {
  opacity: 0.55;
  cursor: not-allowed;
}
.toggle-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.toggle-label {
  font-weight: 600;
  font-size: 0.92rem;
}
.toggle-desc {
  font-size: 0.78rem;
  color: var(--agms-text-muted);
}
.switch {
  position: relative;
  flex: 0 0 auto;
}
.switch input {
  position: absolute;
  opacity: 0;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  cursor: inherit;
}
.track {
  display: block;
  width: 46px;
  height: 26px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.15);
  border: 1px solid var(--agms-border-strong);
  transition: background 0.25s ease, box-shadow 0.25s ease;
}
.thumb {
  position: absolute;
  top: 3px;
  left: 3px;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.4);
  transition: transform 0.25s var(--agms-ease);
}
input:checked + .track {
  background: var(--agms-gradient);
  border-color: transparent;
  box-shadow: 0 0 14px rgba(var(--agms-accent-rgb), 0.45);
}
input:checked + .track .thumb {
  transform: translateX(20px);
}
input:focus-visible + .track {
  outline: 2px solid var(--agms-accent-1);
  outline-offset: 2px;
}
</style>
