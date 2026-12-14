<template>
  <div class="toast-host" aria-live="polite" aria-atomic="false">
    <transition-group name="toast" tag="div" class="toast-stack">
      <div
        v-for="t in toastState.items"
        :key="t.id"
        class="agms-toast"
        :class="['is-' + t.type, { 'is-paused': t.paused }]"
        role="status"
        @mouseenter="pauseToast(t.id)"
        @mouseleave="resumeToast(t.id)"
      >
        <i class="bi toast-icon" :class="iconFor(t.type)"></i>
        <div class="toast-body">
          <strong v-if="t.title" class="toast-title">{{ t.title }}</strong>
          <span class="toast-message">{{ t.message }}</span>
        </div>
        <button
          type="button"
          class="toast-close"
          aria-label="Dismiss notification"
          @click="dismissToast(t.id)"
        >
          <i class="bi bi-x-lg"></i>
        </button>
        <span
          class="toast-progress"
          :style="{ animationDuration: t.duration + 'ms' }"
        ></span>
      </div>
    </transition-group>
  </div>
</template>

<script setup>
import {
  toastState,
  dismissToast,
  pauseToast,
  resumeToast,
} from "../../stores/toast";

const ICONS = {
  success: "bi-check-circle-fill",
  error: "bi-x-octagon-fill",
  warning: "bi-exclamation-triangle-fill",
  info: "bi-info-circle-fill",
};

const iconFor = (type) => ICONS[type] || ICONS.info;
</script>

<style scoped>
.toast-host {
  position: fixed;
  top: 1rem;
  right: 1rem;
  z-index: 10001;
  width: min(380px, calc(100vw - 2rem));
  pointer-events: none;
}
.toast-stack {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}
.agms-toast {
  position: relative;
  overflow: hidden;
  pointer-events: auto;
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 0.85rem 2.4rem 0.95rem 0.9rem;
  border-radius: 14px;
  background: rgba(24, 24, 28, 0.94);
  backdrop-filter: blur(12px);
  border: 1px solid var(--agms-border-strong);
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.5);
  color: #fff;
}
.toast-icon {
  font-size: 1.25rem;
  line-height: 1.3;
}
.is-success .toast-icon {
  color: var(--agms-success);
}
.is-error .toast-icon {
  color: var(--agms-danger);
}
.is-warning .toast-icon {
  color: var(--agms-warning);
}
.is-info .toast-icon {
  color: var(--agms-info);
}
.toast-body {
  display: flex;
  flex-direction: column;
  min-width: 0;
  font-size: 0.9rem;
  line-height: 1.35;
}
.toast-title {
  font-weight: 700;
  margin-bottom: 0.1rem;
}
.toast-message {
  color: #d7d9dd;
  overflow-wrap: anywhere;
}
.toast-close {
  position: absolute;
  top: 0.55rem;
  right: 0.55rem;
  background: none;
  border: 0;
  color: #9aa3ad;
  padding: 0.2rem 0.35rem;
  border-radius: 8px;
  transition: all 0.2s ease;
}
.toast-close:hover {
  color: #fff;
  background: rgba(255, 255, 255, 0.1);
}
.toast-progress {
  position: absolute;
  left: 0;
  bottom: 0;
  height: 3px;
  width: 100%;
  transform-origin: left;
  background: var(--agms-gradient);
  animation: toast-countdown linear forwards;
}
.is-success .toast-progress {
  background: var(--agms-success);
}
.is-error .toast-progress {
  background: var(--agms-danger);
}
.is-warning .toast-progress {
  background: var(--agms-warning);
}
.is-info .toast-progress {
  background: var(--agms-info);
}
.is-paused .toast-progress {
  animation-play-state: paused;
}
@keyframes toast-countdown {
  from {
    transform: scaleX(1);
  }
  to {
    transform: scaleX(0);
  }
}

.toast-enter-active,
.toast-leave-active {
  transition: all 0.3s var(--agms-ease);
}
.toast-enter-from {
  opacity: 0;
  transform: translateX(40px) scale(0.96);
}
.toast-leave-to {
  opacity: 0;
  transform: translateX(40px);
}
.toast-leave-active {
  position: absolute;
  width: 100%;
}
.toast-move {
  transition: transform 0.3s var(--agms-ease);
}

@media (max-width: 575.98px) {
  .toast-host {
    top: 0.5rem;
    right: 0.5rem;
    left: 0.5rem;
    width: auto;
  }
}
</style>
