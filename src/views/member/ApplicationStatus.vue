<template>
  <div class="container-fluid status-page">
    <PageHeader
      title="Application Status"
      icon="bi-clipboard2-check-fill"
      subtitle="Follow your registration application and see what is needed next."
    />

    <div v-if="loading" class="row g-3">
      <div class="col-12 col-lg-8"><SkeletonBlock height="18rem" /></div>
      <div class="col-12 col-lg-4"><SkeletonBlock height="18rem" /></div>
    </div>

    <EmptyState
      v-else-if="error"
      icon="bi-wifi-off"
      title="We couldn't load your application"
      :message="error"
    >
      <button type="button" class="agms-btn" @click="load()">Retry</button>
    </EmptyState>

    <EmptyState
      v-else-if="!application"
      icon="bi-file-earmark-x"
      title="No application found"
      message="We couldn't find a registration application for your account. Contact support and we'll sort it out."
    >
      <router-link to="/member/support" class="agms-btn"
        >Contact support</router-link
      >
    </EmptyState>

    <div v-else class="row g-3">
      <div class="col-12 col-lg-8 d-grid gap-3 align-content-start">
        <GlassPanel>
          <div class="hero" :class="'tone-' + meta.tone">
            <span class="hero-icon"><i class="bi" :class="meta.icon"></i></span>
            <div class="flex-grow-1">
              <div class="d-flex flex-wrap align-items-center gap-2 mb-1">
                <h4 class="m-0 fw-bold">{{ meta.label }}</h4>
                <StatusBadge :status="application.status" />
              </div>
              <p class="mb-2 text-white-50">{{ meta.summary }}</p>
              <ul class="facts">
                <li>
                  <i class="bi bi-send-check"></i> Submitted
                  {{ formatDateTime(application.submittedAt) }}
                </li>
                <li>
                  <i class="bi bi-clock-history"></i> Last update
                  {{ formatDateTime(application.updatedAt) }}
                </li>
              </ul>
            </div>
          </div>

          <div
            v-if="route.query.blocked"
            class="notice info mt-3"
            role="status"
          >
            <i class="bi bi-info-circle-fill"></i>
            "{{ route.query.blocked }}" isn't available for this application
            status.
          </div>

          <div v-if="application.status === 'pending'" class="notice info mt-3">
            <i class="bi bi-hourglass-split"></i>
            Your documents were submitted. An administrator needs to review
            them. You'll get a notification as soon as something changes. You
            can browse the gym meanwhile.
          </div>

          <div v-if="application.adminFeedback" class="notice warn mt-3">
            <strong
              ><i class="bi bi-chat-square-text-fill"></i> Message from the
              administrator</strong
            >
            <p class="mb-0">{{ application.adminFeedback }}</p>
          </div>

          <div
            v-if="application.status === 'rejected'"
            class="notice danger mt-3"
          >
            <strong
              ><i class="bi bi-x-octagon-fill"></i> Why your application was
              rejected</strong
            >
            <p class="mb-0">
              {{
                application.rejectionReason ||
                "No reason was provided. Please contact support."
              }}
            </p>
            <p v-if="!application.canResubmit" class="mb-0 mt-2 small">
              Resubmission isn't available for this application. Contact support
              if you think this is a mistake.
            </p>
          </div>

          <div class="d-flex flex-wrap gap-2 mt-4">
            <router-link v-if="canFix" to="/member/documents" class="agms-btn">
              <i class="bi bi-file-earmark-arrow-up-fill"></i>
              {{
                application.status === "rejected"
                  ? "Correct & resubmit"
                  : "Upload requested documents"
              }}
            </router-link>
            <router-link
              v-if="application.status === 'approved'"
              to="/member/dashboard"
              class="agms-btn"
            >
              <i class="bi bi-speedometer2"></i> Go to my dashboard
            </router-link>
            <router-link to="/member/messages" class="agms-btn agms-btn-ghost">
              <i class="bi bi-chat-left-text-fill"></i> Contact administrator
            </router-link>
            <router-link to="/member/documents" class="agms-btn agms-btn-ghost">
              <i class="bi bi-folder-fill"></i> My documents
            </router-link>
          </div>
        </GlassPanel>

        <GlassPanel title="Progress" icon="bi-signpost-split-fill">
          <ApplicationTimeline
            :status="application.status"
            :history="application.history"
          />
        </GlassPanel>
      </div>

      <div class="col-12 col-lg-4 d-grid gap-3 align-content-start">
        <GlassPanel title="Documents" icon="bi-folder-fill">
          <ul class="doc-status">
            <li v-for="r in requirements" :key="r.key">
              <div
                class="d-flex justify-content-between align-items-center gap-2"
              >
                <span class="fw-semibold">{{ r.label }}</span>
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
              <small
                v-if="docOf(r.key) && docOf(r.key).note"
                class="text-warning d-block mt-1"
              >
                {{ docOf(r.key).note }}
              </small>
            </li>
          </ul>
        </GlassPanel>

        <GlassPanel title="Membership" icon="bi-credit-card-2-front-fill">
          <p class="small text-white-50 mb-2">
            Your membership and payments are separate from this application.
            Approval doesn't activate a subscription by itself.
          </p>
          <StatusBadge
            kind="membership"
            :status="auth.session.membershipStatus"
          />
          <div class="mt-3">
            <router-link
              v-if="application.status === 'approved'"
              to="/member/membership"
              class="agms-btn agms-btn-ghost agms-btn-sm"
              >View my membership</router-link
            >
            <small v-else class="text-white-50"
              >Available after your application is approved.</small
            >
          </div>
        </GlassPanel>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { useRoute } from "vue-router";
import PageHeader from "../../components/ui/PageHeader.vue";
import GlassPanel from "../../components/ui/GlassPanel.vue";
import EmptyState from "../../components/ui/EmptyState.vue";
import SkeletonBlock from "../../components/ui/SkeletonBlock.vue";
import StatusBadge from "../../components/member/StatusBadge.vue";
import ApplicationTimeline from "../../components/member/ApplicationTimeline.vue";
import { useMyApplication } from "../../composables/useMyApplication";
import { documentService } from "../../services/member/documentService";
import { statusMeta } from "../../services/member/constants";
import { auth } from "../../stores/auth";
import { formatDateTime } from "../../utils/format";

const route = useRoute();
const requirements = documentService.requirements();
const { application, loading, error, load } = useMyApplication();

const meta = computed(() =>
  statusMeta(application.value && application.value.status)
);
const canFix = computed(
  () =>
    application.value &&
    (application.value.status === "requires_documents" ||
      (application.value.status === "rejected" &&
        application.value.canResubmit))
);
const docOf = (key) =>
  application.value &&
  application.value.documents.find((d) => d.requirementKey === key);
</script>

<style scoped>
.status-page {
  padding-bottom: 2rem;
}
.hero {
  display: flex;
  gap: 1rem;
  align-items: flex-start;
}
.hero-icon {
  flex: 0 0 64px;
  height: 64px;
  border-radius: 18px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 1.9rem;
  background: var(--agms-surface-2);
  border: 1px solid var(--agms-border);
}
.tone-success .hero-icon {
  background: rgba(46, 204, 113, 0.18);
  color: var(--agms-success);
}
.tone-warning .hero-icon {
  background: rgba(255, 176, 32, 0.18);
  color: var(--agms-warning);
}
.tone-info .hero-icon {
  background: rgba(56, 189, 248, 0.18);
  color: var(--agms-info);
}
.tone-danger .hero-icon {
  background: rgba(255, 77, 94, 0.18);
  color: var(--agms-danger);
}
.facts {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 1.25rem;
  font-size: 0.85rem;
  color: var(--agms-text-dim);
}
.notice {
  padding: 0.8rem 1rem;
  border-radius: var(--agms-radius-sm);
  font-size: 0.9rem;
  display: block;
}
.notice.info {
  background: rgba(56, 189, 248, 0.1);
  border: 1px solid rgba(56, 189, 248, 0.35);
}
.notice.warn {
  background: rgba(255, 176, 32, 0.1);
  border: 1px solid rgba(255, 176, 32, 0.4);
}
.notice.danger {
  background: rgba(255, 77, 94, 0.1);
  border: 1px solid rgba(255, 77, 94, 0.4);
}
.doc-status {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 0.8rem;
}
</style>
