<template>
  <transition name="modal-fx">
    <div
      v-if="open"
      class="agms-modal-backdrop"
      @mousedown.self="$emit('close')"
    >
      <div
        class="agms-modal detail-modal"
        role="dialog"
        aria-modal="true"
        :aria-label="title"
      >
        <button
          type="button"
          class="detail-close"
          aria-label="Close"
          @click="$emit('close')"
        >
          <i class="bi bi-x-lg"></i>
        </button>

        <div class="detail-hero">
          <img
            :src="image || fallback"
            :alt="title"
            class="detail-avatar"
            @error="onImgError"
          />
          <h4 class="detail-title">{{ title }}</h4>
          <p v-if="subtitle" class="detail-subtitle">{{ subtitle }}</p>
          <div v-if="badges.length" class="detail-badges">
            <span
              v-for="b in badges"
              :key="b.label"
              class="agms-chip"
              :class="b.tone ? 'is-' + b.tone : ''"
            >
              <i v-if="b.icon" class="bi" :class="b.icon"></i> {{ b.label }}
            </span>
          </div>
        </div>

        <dl class="detail-rows">
          <div v-for="row in rows" :key="row.label" class="detail-row">
            <dt>
              <i v-if="row.icon" class="bi" :class="row.icon"></i>
              {{ row.label }}
            </dt>
            <dd>{{ row.value }}</dd>
          </div>
        </dl>

        <div class="detail-foot">
          <button
            type="button"
            class="agms-btn agms-btn-ghost"
            @click="$emit('close')"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { computed, watch, onMounted, onBeforeUnmount } from "vue";
import { avatarFor } from "../../utils/avatar";

// eslint-disable-next-line no-undef
const props = defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, default: "" },
  subtitle: { type: String, default: "" },
  image: { type: String, default: "" },
  rows: { type: Array, default: () => [] },
  badges: { type: Array, default: () => [] },
});

// eslint-disable-next-line no-undef
const emit = defineEmits(["close"]);

const fallback = computed(() => avatarFor(props.title || "?", 160));

const onImgError = (event) => {
  event.target.src = fallback.value;
};

const onKey = (event) => {
  if (props.open && event.key === "Escape") emit("close");
};

onMounted(() => document.addEventListener("keydown", onKey));
onBeforeUnmount(() => {
  document.removeEventListener("keydown", onKey);
  document.body.style.overflow = "";
});

watch(
  () => props.open,
  (open) => {
    document.body.style.overflow = open ? "hidden" : "";
  }
);
</script>

<style scoped>
.detail-modal {
  position: relative;
  max-width: 460px;
  padding: 1.75rem 1.5rem 1.25rem;
}
.detail-close {
  position: absolute;
  top: 0.8rem;
  right: 0.8rem;
  background: rgba(255, 255, 255, 0.06);
  border: 0;
  color: var(--agms-text-dim);
  width: 34px;
  height: 34px;
  border-radius: 50%;
  transition: all 0.2s ease;
}
.detail-close:hover {
  background: var(--agms-gradient);
  color: #fff;
}
.detail-hero {
  text-align: center;
  margin-bottom: 1.25rem;
}
.detail-avatar {
  width: 96px;
  height: 96px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid var(--agms-accent-1);
  box-shadow: 0 0 25px rgba(var(--agms-accent-rgb), 0.35);
  margin-bottom: 0.8rem;
}
.detail-title {
  font-weight: 700;
  margin-bottom: 0.15rem;
}
.detail-subtitle {
  color: var(--agms-text-muted);
  margin-bottom: 0.7rem;
  font-size: 0.9rem;
}
.detail-badges {
  display: flex;
  gap: 0.4rem;
  justify-content: center;
  flex-wrap: wrap;
}
.detail-rows {
  margin: 0;
  border-top: 1px solid var(--agms-border);
}
.detail-row {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.65rem 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  font-size: 0.92rem;
}
.detail-row dt {
  color: var(--agms-text-muted);
  font-weight: 500;
}
.detail-row dt i {
  color: var(--agms-accent-1);
  margin-right: 0.35rem;
}
.detail-row dd {
  margin: 0;
  font-weight: 600;
  text-align: right;
  overflow-wrap: anywhere;
}
.detail-foot {
  display: flex;
  justify-content: center;
  margin-top: 1.1rem;
}
</style>
