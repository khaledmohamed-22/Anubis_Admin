<template>
  <div
    class="uploader"
    :class="{ 'is-drag': dragging, 'is-disabled': disabled }"
  >
    <div class="up-head">
      <div>
        <strong class="up-label">{{ requirement.label }}</strong>
        <span
          class="agms-chip ms-2"
          :class="requirement.required ? 'is-danger' : ''"
        >
          {{ requirement.required ? "Required" : "Optional" }}
        </span>
      </div>
      <slot name="status"></slot>
    </div>
    <p class="up-desc">{{ requirement.description }}</p>

    <!-- Uploaded file -->
    <div v-if="modelValue && !busy" class="file-card">
      <div class="thumb">
        <img v-if="previewUrl" :src="previewUrl" alt="" />
        <i v-else class="bi" :class="iconFor(modelValue.type)"></i>
      </div>
      <div class="file-meta">
        <div class="file-name" :title="modelValue.name">
          {{ modelValue.name }}
        </div>
        <div class="file-sub">
          {{ formatBytes(modelValue.size) }} ·
          <span class="text-success"
            ><i class="bi bi-check-circle-fill"></i> Uploaded</span
          >
        </div>
      </div>
      <div class="file-actions">
        <button
          type="button"
          class="agms-btn agms-btn-ghost agms-btn-sm"
          :disabled="disabled"
          @click="pick"
        >
          <i class="bi bi-arrow-repeat"></i> Replace
        </button>
        <button
          type="button"
          class="agms-btn agms-btn-ghost agms-btn-sm"
          :disabled="disabled"
          :aria-label="'Remove ' + modelValue.name"
          @click="remove"
        >
          <i class="bi bi-trash3"></i>
        </button>
      </div>
    </div>

    <!-- Uploading -->
    <div v-else-if="busy" class="file-card">
      <div class="thumb">
        <img v-if="previewUrl" :src="previewUrl" alt="" />
        <i v-else class="bi" :class="iconFor(current ? current.type : '')"></i>
      </div>
      <div class="file-meta">
        <div class="file-name">{{ current ? current.name : "" }}</div>
        <div
          class="progress up-progress"
          role="progressbar"
          :aria-valuenow="progress"
          aria-valuemin="0"
          aria-valuemax="100"
        >
          <div class="progress-bar" :style="{ width: progress + '%' }"></div>
        </div>
        <div class="file-sub">Uploading… {{ progress }}%</div>
      </div>
    </div>

    <!-- Drop zone -->
    <button
      v-else
      type="button"
      class="dropzone"
      :disabled="disabled"
      @click="pick"
      @dragenter.prevent="dragging = true"
      @dragover.prevent="dragging = true"
      @dragleave.prevent="dragging = false"
      @drop.prevent="onDrop"
    >
      <i class="bi bi-cloud-arrow-up-fill"></i>
      <span><strong>Drag a file here</strong> or click to browse</span>
      <small>{{ acceptHint }} · up to {{ rules.maxMB }} MB</small>
    </button>

    <div v-if="error" class="up-error" role="alert">
      <i class="bi bi-exclamation-circle-fill"></i> {{ error }}
      <button
        v-if="failedFile"
        type="button"
        class="link-btn"
        @click="start(failedFile)"
      >
        Try again
      </button>
    </div>

    <input
      ref="input"
      type="file"
      class="d-none"
      :accept="acceptAttr"
      :disabled="disabled"
      @change="onPick"
    />
  </div>
</template>

<script setup>
import { ref, computed, onBeforeUnmount } from "vue";
import { documentService } from "../../services/member/documentService";
import { formatBytes } from "../../utils/format";

// eslint-disable-next-line no-undef
const props = defineProps({
  requirement: { type: Object, required: true },
  modelValue: { type: Object, default: null },
  disabled: { type: Boolean, default: false },
});
// eslint-disable-next-line no-undef
const emit = defineEmits(["update:modelValue", "uploaded", "removed"]);

const rules = documentService.rules();
const input = ref(null);
const dragging = ref(false);
const busy = ref(false);
const progress = ref(0);
const error = ref("");
const current = ref(null);
const failedFile = ref(null);
const previewUrl = ref("");

const accepted = computed(() => props.requirement.accept || rules.accept);
const acceptAttr = computed(() => accepted.value.join(","));
const acceptHint = computed(() =>
  accepted.value.includes("application/pdf")
    ? "PDF, JPG, PNG or WebP"
    : "JPG, PNG or WebP"
);

const iconFor = (type) =>
  type === "application/pdf"
    ? "bi-file-earmark-pdf-fill"
    : "bi-file-earmark-image-fill";

function setPreview(file) {
  clearPreview();
  if (file && file.type.startsWith("image/"))
    previewUrl.value = URL.createObjectURL(file);
}
function clearPreview() {
  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value);
  previewUrl.value = "";
}

function pick() {
  if (props.disabled || busy.value) return;
  input.value.click();
}
function onPick(event) {
  const file = event.target.files && event.target.files[0];
  event.target.value = "";
  if (file) start(file);
}
function onDrop(event) {
  dragging.value = false;
  const file =
    event.dataTransfer &&
    event.dataTransfer.files &&
    event.dataTransfer.files[0];
  if (file && !props.disabled) start(file);
}

async function start(file) {
  error.value = "";
  failedFile.value = null;
  const problem = documentService.validate(file, props.requirement.key);
  if (problem) {
    error.value = problem;
    return;
  }
  const previous = props.modelValue;
  current.value = file;
  setPreview(file);
  busy.value = true;
  progress.value = 0;
  try {
    const meta = await documentService.upload({
      file,
      requirementKey: props.requirement.key,
      onProgress: (p) => {
        progress.value = p;
      },
    });
    if (previous && previous.id !== meta.id)
      documentService.discard(previous.id);
    emit("update:modelValue", meta);
    emit("uploaded", meta);
  } catch (e) {
    error.value = e.message || "The upload failed.";
    failedFile.value = file;
    if (!props.modelValue) clearPreview();
  } finally {
    busy.value = false;
  }
}

function remove() {
  if (props.modelValue) documentService.discard(props.modelValue.id);
  clearPreview();
  error.value = "";
  emit("update:modelValue", null);
  emit("removed");
}

onBeforeUnmount(clearPreview);
</script>

<style scoped>
.uploader {
  padding: 1rem;
  border-radius: var(--agms-radius);
  background: var(--agms-surface);
  border: 1px solid var(--agms-border);
  transition: border-color 0.25s ease, background 0.25s ease;
}
.uploader.is-drag {
  border-color: var(--agms-accent-1);
  background: rgba(var(--agms-accent-rgb), 0.08);
}
.up-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
}
.up-desc {
  margin: 0.25rem 0 0.75rem;
  font-size: 0.85rem;
  color: var(--agms-text-muted);
}
.dropzone {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  padding: 1.4rem 1rem;
  border: 2px dashed var(--agms-border-strong);
  border-radius: var(--agms-radius);
  background: transparent;
  color: var(--agms-text-dim);
  transition: all 0.25s ease;
}
.dropzone:hover:not(:disabled),
.is-drag .dropzone {
  border-color: var(--agms-accent-1);
  color: #fff;
}
.dropzone i {
  font-size: 2rem;
  color: var(--agms-accent-1);
}
.dropzone small {
  color: var(--agms-text-muted);
}
.dropzone:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.file-card {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  padding: 0.7rem;
  border-radius: var(--agms-radius-sm);
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid var(--agms-border);
  flex-wrap: wrap;
}
.thumb {
  flex: 0 0 52px;
  width: 52px;
  height: 52px;
  border-radius: 10px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #15151a;
  font-size: 1.6rem;
  color: var(--agms-accent-1);
}
.thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.file-meta {
  flex: 1 1 160px;
  min-width: 0;
}
.file-name {
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.file-sub {
  font-size: 0.8rem;
  color: var(--agms-text-muted);
}
.file-actions {
  display: flex;
  gap: 0.4rem;
}
.up-progress {
  height: 6px;
  margin: 0.4rem 0 0.25rem;
  background: rgba(255, 255, 255, 0.1);
}
.up-progress .progress-bar {
  background: var(--agms-gradient);
  transition: width 0.2s ease;
}
.up-error {
  margin-top: 0.6rem;
  font-size: 0.85rem;
  color: #ff8a96;
}
.link-btn {
  background: none;
  border: 0;
  color: var(--agms-accent-1);
  text-decoration: underline;
  padding: 0 0 0 0.4rem;
}
.is-disabled {
  opacity: 0.7;
}
</style>
