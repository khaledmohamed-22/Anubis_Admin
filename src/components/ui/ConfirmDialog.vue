<template>
  <transition name="modal-fx">
    <div
      v-if="confirmState.open"
      class="agms-modal-backdrop confirm-backdrop"
      @mousedown.self="answerConfirm(false)"
    >
      <div
        class="agms-modal confirm-modal"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-message"
      >
        <div class="confirm-icon" :class="'is-' + confirmState.variant">
          <i class="bi" :class="confirmState.icon"></i>
        </div>
        <h5 id="confirm-title" class="confirm-title">
          {{ confirmState.title }}
        </h5>
        <p id="confirm-message" class="confirm-message">
          {{ confirmState.message }}
        </p>
        <div class="confirm-actions">
          <button
            type="button"
            class="agms-btn agms-btn-ghost"
            @click="answerConfirm(false)"
          >
            {{ confirmState.cancelText }}
          </button>
          <button
            ref="confirmBtn"
            type="button"
            class="agms-btn"
            :class="{ 'confirm-danger': confirmState.variant === 'danger' }"
            @click="answerConfirm(true)"
          >
            {{ confirmState.confirmText }}
          </button>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { ref, watch, nextTick, onMounted, onBeforeUnmount } from "vue";
import { confirmState, answerConfirm } from "../../stores/confirm";

const confirmBtn = ref(null);

watch(
  () => confirmState.open,
  async (open) => {
    if (open) {
      await nextTick();
      if (confirmBtn.value) confirmBtn.value.focus();
    }
  }
);

const onKey = (event) => {
  if (confirmState.open && event.key === "Escape") answerConfirm(false);
};

onMounted(() => document.addEventListener("keydown", onKey));
onBeforeUnmount(() => document.removeEventListener("keydown", onKey));
</script>

<style scoped>
.confirm-backdrop {
  z-index: 10002;
}
.confirm-modal {
  max-width: 420px;
  padding: 2rem 1.75rem 1.5rem;
  text-align: center;
}
.confirm-icon {
  width: 64px;
  height: 64px;
  margin: 0 auto 1rem;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.9rem;
}
.confirm-icon.is-danger {
  color: var(--agms-danger);
  background: rgba(255, 77, 94, 0.12);
  box-shadow: 0 0 0 8px rgba(255, 77, 94, 0.06);
}
.confirm-icon.is-primary {
  color: var(--agms-accent-1);
  background: rgba(var(--agms-accent-rgb), 0.12);
  box-shadow: 0 0 0 8px rgba(var(--agms-accent-rgb), 0.06);
}
.confirm-title {
  font-weight: 700;
  margin-bottom: 0.5rem;
}
.confirm-message {
  color: var(--agms-text-dim);
  font-size: 0.95rem;
  margin-bottom: 1.5rem;
  overflow-wrap: anywhere;
}
.confirm-actions {
  display: flex;
  gap: 0.75rem;
  justify-content: center;
  flex-wrap: wrap;
}
.confirm-actions .agms-btn {
  min-width: 120px;
}
.confirm-danger {
  background: linear-gradient(90deg, #d90429, #ff4d5e);
}
</style>
