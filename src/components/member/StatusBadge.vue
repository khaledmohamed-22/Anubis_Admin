<template>
  <span class="agms-chip status-badge" :class="tone ? 'is-' + tone : ''">
    <i class="bi" :class="meta.icon"></i> {{ label || meta.label }}
  </span>
</template>

<script setup>
import { computed } from "vue";
import {
  statusMeta,
  docMeta,
  MEMBERSHIP_META,
} from "../../services/member/constants";

// eslint-disable-next-line no-undef
const props = defineProps({
  // "application" | "document" | "membership"
  kind: { type: String, default: "application" },
  status: { type: String, required: true },
  label: { type: String, default: "" },
});

const meta = computed(() => {
  if (props.kind === "document") return docMeta(props.status);
  if (props.kind === "membership") {
    return {
      ...(MEMBERSHIP_META[props.status] || MEMBERSHIP_META.none),
      icon: "bi-credit-card-2-front",
    };
  }
  return statusMeta(props.status);
});
const tone = computed(() => meta.value.tone);
</script>

<style scoped>
.status-badge {
  white-space: nowrap;
}
</style>
