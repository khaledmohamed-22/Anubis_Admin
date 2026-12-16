<template>
  <div class="container-fluid docs-page">
    <PageHeader
      title="My Documents"
      icon="bi-folder-fill"
      subtitle="See the review status of your documents and replace the ones that need correction."
    />

    <div v-if="loading" class="d-grid gap-3">
      <SkeletonBlock v-for="n in 3" :key="n" height="6rem" />
    </div>
    <EmptyState
      v-else-if="error"
      icon="bi-wifi-off"
      title="We couldn't load your documents"
      :message="error"
    >
      <button type="button" class="agms-btn" @click="load()">Retry</button>
    </EmptyState>
    <EmptyState
      v-else-if="!application"
      icon="bi-file-earmark-x"
      title="No application found"
      message="Your account has no registration application yet."
    />

    <template v-else>
      <div
        class="notice mb-3"
        :class="editable ? 'warn' : 'info'"
        role="status"
      >
        <i
          class="bi"
          :class="
            editable ? 'bi-exclamation-triangle-fill' : 'bi-info-circle-fill'
          "
        ></i>
        <span v-if="editable">
          {{
            application.status === "rejected"
              ? "You can correct your documents and resubmit your application."
              : "An administrator asked for corrections. Replace the marked documents, then resubmit."
          }}
        </span>
        <span v-else>
          Documents can't be changed while your application is
          <strong>{{
            statusMeta(application.status).label.toLowerCase()
          }}</strong
          >.
        </span>
      </div>
      <p v-if="application.adminFeedback" class="feedback">
        <i class="bi bi-chat-square-text-fill"></i>
        {{ application.adminFeedback }}
      </p>

      <div class="row g-3">
        <div v-for="r in requirements" :key="r.key" class="col-12 col-xl-6">
          <GlassPanel>
            <div
              class="d-flex justify-content-between align-items-start gap-2 flex-wrap mb-2"
            >
              <div>
                <h6 class="m-0 fw-bold">{{ r.label }}</h6>
                <small class="text-white-50">{{ r.description }}</small>
              </div>
              <StatusBadge
                v-if="docOf(r.key)"
                kind="document"
                :status="docOf(r.key).status"
              />
              <span
                v-else
                class="agms-chip"
                :class="r.required ? 'is-danger' : ''"
              >
                {{ r.required ? "Missing" : "Not provided" }}
              </span>
            </div>

            <div v-if="docOf(r.key)" class="current">
              <i
                class="bi"
                :class="
                  docOf(r.key).type === 'application/pdf'
                    ? 'bi-file-earmark-pdf-fill'
                    : 'bi-file-earmark-image-fill'
                "
              ></i>
              <div class="min-w-0 flex-grow-1">
                <div class="fw-semibold text-truncate">
                  {{ docOf(r.key).name }}
                </div>
                <small class="text-white-50">
                  {{ formatBytes(docOf(r.key).size) }} · uploaded
                  {{ formatDate(docOf(r.key).uploadedAt) }}
                  <template v-if="docOf(r.key).reviewedAt">
                    · reviewed
                    {{ formatDate(docOf(r.key).reviewedAt) }}</template
                  >
                </small>
              </div>
              <button
                type="button"
                class="agms-btn agms-btn-ghost agms-btn-sm"
                :disabled="!docOf(r.key).previewAvailable"
                :title="
                  docOf(r.key).previewAvailable
                    ? 'Preview'
                    : 'Preview unavailable after a reload (development backend keeps files in memory)'
                "
                @click="previewDoc = docOf(r.key)"
              >
                <i class="bi bi-eye"></i> Preview
              </button>
            </div>
            <p
              v-if="docOf(r.key) && docOf(r.key).note"
              class="text-warning small mt-2 mb-0"
            >
              <i class="bi bi-exclamation-circle-fill"></i>
              {{ docOf(r.key).note }}
            </p>

            <div v-if="needsUpload(r)" class="mt-3">
              <DocumentUploader
                :key="r.key + '-' + (docOf(r.key) ? docOf(r.key).id : 'none')"
                v-model="fresh[r.key]"
                :requirement="r"
                :disabled="saving"
                @uploaded="(meta) => attach(r, meta)"
              />
            </div>
          </GlassPanel>
        </div>
      </div>

      <div
        v-if="editable"
        class="d-flex flex-wrap align-items-center gap-3 mt-4"
      >
        <button
          type="button"
          class="agms-btn"
          :disabled="saving || outstanding.length > 0"
          @click="resubmit"
        >
          <span
            v-if="saving"
            class="spinner-border spinner-border-sm me-2"
            aria-hidden="true"
          ></span>
          <i v-else class="bi bi-send-check-fill"></i> Resubmit application
        </button>
        <small v-if="outstanding.length" class="text-warning">
          {{ outstanding.length }} document(s) still need to be replaced.
        </small>
      </div>
    </template>

    <DocumentPreviewModal
      :open="!!previewDoc"
      :application-id="application ? application.id : ''"
      :document-id="previewDoc ? previewDoc.id : ''"
      :name="previewDoc ? previewDoc.name : ''"
      @close="previewDoc = null"
    />
  </div>
</template>

<script setup>
import { ref, reactive, computed } from "vue";
import PageHeader from "../../components/ui/PageHeader.vue";
import GlassPanel from "../../components/ui/GlassPanel.vue";
import EmptyState from "../../components/ui/EmptyState.vue";
import SkeletonBlock from "../../components/ui/SkeletonBlock.vue";
import StatusBadge from "../../components/member/StatusBadge.vue";
import DocumentUploader from "../../components/member/DocumentUploader.vue";
import DocumentPreviewModal from "../../components/member/DocumentPreviewModal.vue";
import { useMyApplication } from "../../composables/useMyApplication";
import { applicationService } from "../../services/member/applicationService";
import { documentService } from "../../services/member/documentService";
import { statusMeta } from "../../services/member/constants";
import { confirmDialog } from "../../stores/confirm";
import { toast } from "../../stores/toast";
import { formatDate, formatBytes } from "../../utils/format";

const requirements = documentService.requirements();
const { application, loading, error, load } = useMyApplication();
const fresh = reactive({});
const saving = ref(false);
const previewDoc = ref(null);

const docOf = (key) =>
  application.value &&
  application.value.documents.find((d) => d.requirementKey === key);

const editable = computed(
  () =>
    !!application.value &&
    (application.value.status === "requires_documents" ||
      (application.value.status === "rejected" &&
        application.value.canResubmit))
);

const outstanding = computed(() =>
  application.value
    ? application.value.documents.filter(
        (d) => d.status === "requires_replacement" || d.status === "rejected"
      )
    : []
);

// Show an uploader only where action is needed: a missing document or one the
// administrator marked for replacement. Verified documents are not replaceable.
function needsUpload(r) {
  if (!editable.value) return false;
  const d = docOf(r.key);
  return !d || d.status === "requires_replacement" || d.status === "rejected";
}

async function attach(requirement, meta) {
  saving.value = true;
  try {
    application.value = await applicationService.replaceDocument({
      requirementKey: requirement.key,
      upload: meta,
    });
    fresh[requirement.key] = null;
    toast.success(`${requirement.label} was uploaded.`);
  } catch (e) {
    toast.error(e.message || "The document could not be saved.");
  } finally {
    saving.value = false;
  }
}

async function resubmit() {
  const ok = await confirmDialog({
    title: "Resubmit your application?",
    message: "An administrator will review your updated documents again.",
    confirmText: "Resubmit",
    variant: "primary",
    icon: "bi-send-check-fill",
  });
  if (!ok) return;
  saving.value = true;
  try {
    application.value = await applicationService.resubmit();
    toast.success("Application resubmitted. It is now pending review.");
  } catch (e) {
    toast.error(e.message || "The application could not be resubmitted.");
  } finally {
    saving.value = false;
  }
}
</script>

<style scoped>
.docs-page {
  padding-bottom: 2rem;
}
.notice {
  padding: 0.8rem 1rem;
  border-radius: var(--agms-radius-sm);
  font-size: 0.9rem;
  display: flex;
  gap: 0.6rem;
  align-items: flex-start;
}
.notice.info {
  background: rgba(56, 189, 248, 0.1);
  border: 1px solid rgba(56, 189, 248, 0.35);
}
.notice.warn {
  background: rgba(255, 176, 32, 0.1);
  border: 1px solid rgba(255, 176, 32, 0.4);
}
.feedback {
  padding: 0.7rem 1rem;
  border-left: 3px solid var(--agms-accent-1);
  background: var(--agms-surface);
  border-radius: 0 var(--agms-radius-sm) var(--agms-radius-sm) 0;
  font-size: 0.9rem;
}
.current {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.6rem;
  border-radius: var(--agms-radius-sm);
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid var(--agms-border);
  flex-wrap: wrap;
}
.current > .bi {
  font-size: 1.7rem;
  color: var(--agms-accent-1);
}
.min-w-0 {
  min-width: 0;
}
</style>
