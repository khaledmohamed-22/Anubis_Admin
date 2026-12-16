<template>
  <transition name="modal-fx">
    <div
      v-if="open"
      class="agms-modal-backdrop"
      @mousedown.self="$emit('close')"
    >
      <div
        class="agms-modal preview-modal"
        role="dialog"
        aria-modal="true"
        :aria-label="'Preview of ' + name"
      >
        <div
          class="d-flex justify-content-between align-items-center mb-3 gap-3"
        >
          <h5 class="m-0 fw-bold text-truncate">{{ name }}</h5>
          <button
            type="button"
            class="btn-close btn-close-white"
            aria-label="Close preview"
            @click="$emit('close')"
          ></button>
        </div>

        <div v-if="loading" class="preview-state">
          <div class="spinner-border text-danger" role="status"></div>
          <p class="mt-3 mb-0">Opening document…</p>
        </div>
        <div v-else-if="error" class="preview-state text-warning">
          <i class="bi bi-eye-slash-fill fs-1"></i>
          <p class="mt-3 mb-0">{{ error }}</p>
        </div>
        <template v-else-if="file">
          <img
            v-if="file.type.startsWith('image/')"
            :src="file.url"
            :alt="name"
            class="preview-img"
          />
          <object
            v-else
            :data="file.url"
            type="application/pdf"
            class="preview-pdf"
          >
            <p class="p-3 mb-0">This browser can't display the PDF inline.</p>
          </object>
          <p class="agms-hint mt-2 mb-0">
            <i class="bi bi-shield-lock-fill"></i>
            Private preview. The temporary link is discarded when you close this
            window.
          </p>
        </template>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { ref, watch, onBeforeUnmount } from "vue";
import { documentService } from "../../services/member/documentService";

// eslint-disable-next-line no-undef
const props = defineProps({
  open: { type: Boolean, default: false },
  applicationId: { type: String, default: "" },
  documentId: { type: String, default: "" },
  name: { type: String, default: "Document" },
});
// eslint-disable-next-line no-undef
defineEmits(["close"]);

const loading = ref(false);
const error = ref("");
const file = ref(null);

function release() {
  if (file.value && file.value.url) URL.revokeObjectURL(file.value.url);
  file.value = null;
}

watch(
  () => [props.open, props.documentId],
  async ([isOpen]) => {
    release();
    error.value = "";
    if (!isOpen || !props.documentId) return;
    loading.value = true;
    try {
      file.value = await documentService.preview({
        applicationId: props.applicationId,
        documentId: props.documentId,
      });
    } catch (e) {
      error.value = e.message || "The document could not be opened.";
    } finally {
      loading.value = false;
    }
  },
  { immediate: true }
);

onBeforeUnmount(release);
</script>

<style scoped>
.preview-modal {
  max-width: 760px;
  width: 100%;
  padding: 1.25rem;
}
.preview-state {
  text-align: center;
  padding: 3rem 1rem;
}
.preview-img {
  max-width: 100%;
  max-height: 70vh;
  display: block;
  margin: 0 auto;
  border-radius: 12px;
  object-fit: contain;
  background: #0b0b0d;
}
.preview-pdf {
  width: 100%;
  height: 70vh;
  border-radius: 12px;
  background: #0b0b0d;
}
</style>
