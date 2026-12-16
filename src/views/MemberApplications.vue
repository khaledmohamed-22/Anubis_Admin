<template>
  <div class="container-fluid apps-page">
    <PageHeader
      title="Member Applications"
      icon="bi-person-vcard-fill"
      subtitle="Review registration applications, verify documents and approve new members."
    >
      <button
        type="button"
        class="agms-btn agms-btn-ghost"
        :disabled="loading"
        @click="load"
      >
        <i class="bi bi-arrow-clockwise" :class="{ 'agms-spin': loading }"></i>
        Refresh
      </button>
    </PageHeader>

    <div class="d-flex flex-wrap gap-2 mb-3">
      <DemoBadge
        v-if="auth.isGuest"
        label="Sample applications"
        hint="Guest Demo Mode shows sample applications only. Real members' details are never shown to guests."
      />
      <DemoBadge
        v-else-if="usingMockBackend"
        label="Dev mock backend"
        hint="Applications come from the development backend stored in this browser. Document files exist only in memory for the tab where they were uploaded."
      />
    </div>

    <!-- Counters -->
    <div class="counters">
      <button
        v-for="t in tabs"
        :key="t.key"
        type="button"
        class="counter agms-panel"
        :class="{ active: tab === t.key }"
        @click="tab = t.key"
      >
        <span class="c-num">{{ counts[t.key] }}</span>
        <span class="c-label">{{ t.label }}</span>
      </button>
    </div>

    <GlassPanel>
      <div class="d-flex flex-wrap gap-2 align-items-center mb-3">
        <input
          v-model="search"
          type="search"
          class="agms-input search"
          placeholder="Search by name, email or username…"
          aria-label="Search applications"
        />
        <small class="text-white-50 ms-auto"
          >Showing {{ visible.length }} of {{ items.length }}</small
        >
      </div>

      <div v-if="loading" class="d-grid gap-2">
        <SkeletonBlock v-for="n in 4" :key="n" height="3.2rem" />
      </div>
      <EmptyState
        v-else-if="loadError"
        icon="bi-wifi-off"
        title="Applications could not be loaded"
        :message="loadError"
      >
        <button type="button" class="agms-btn" @click="load">Retry</button>
      </EmptyState>
      <EmptyState
        v-else-if="items.length === 0"
        icon="bi-inbox"
        title="No applications yet"
        message="When someone registers through the Member Portal, their application appears here."
      />
      <EmptyState
        v-else-if="visible.length === 0"
        icon="bi-search"
        title="No matching applications"
        message="Try another filter or search term."
      />

      <div v-else class="table-responsive">
        <table class="table table-dark align-middle apps-table">
          <thead>
            <tr>
              <th>Applicant</th>
              <th class="d-none d-md-table-cell">Submitted</th>
              <th class="d-none d-lg-table-cell">Documents</th>
              <th>Status</th>
              <th class="text-end">Action</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="a in visible" :key="a.id">
              <td>
                <div class="d-flex align-items-center gap-2">
                  <img :src="avatarOf(a)" alt="" class="avatar" />
                  <div class="min-w-0">
                    <div class="fw-semibold text-truncate">{{ nameOf(a) }}</div>
                    <small class="text-white-50 text-truncate d-block">{{
                      a.member.email
                    }}</small>
                  </div>
                </div>
              </td>
              <td class="d-none d-md-table-cell small">
                {{ formatDate(a.submittedAt) }}
              </td>
              <td class="d-none d-lg-table-cell small">
                {{ verifiedCount(a) }}/{{ a.documents.length }} verified
              </td>
              <td><StatusBadge :status="a.status" /></td>
              <td class="text-end">
                <button
                  type="button"
                  class="agms-btn agms-btn-sm"
                  @click="open(a)"
                >
                  <i class="bi bi-eye-fill"></i> Review
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </GlassPanel>

    <!-- Detail -->
    <transition name="modal-fx">
      <div v-if="selected" class="agms-modal-backdrop" @mousedown.self="close">
        <div
          class="agms-modal detail-modal"
          role="dialog"
          aria-modal="true"
          :aria-label="'Application of ' + nameOf(selected)"
        >
          <div
            class="d-flex justify-content-between align-items-start gap-3 mb-3"
          >
            <div class="d-flex align-items-center gap-3 min-w-0">
              <img :src="avatarOf(selected)" alt="" class="avatar lg" />
              <div class="min-w-0">
                <h5 class="m-0 fw-bold text-truncate">
                  {{ nameOf(selected) }}
                </h5>
                <small class="text-white-50"
                  >Submitted {{ formatDateTime(selected.submittedAt) }}</small
                >
              </div>
            </div>
            <div class="d-flex align-items-center gap-2">
              <StatusBadge :status="selected.status" />
              <button
                type="button"
                class="btn-close btn-close-white"
                aria-label="Close"
                @click="close"
              ></button>
            </div>
          </div>

          <div class="row g-3">
            <div class="col-12 col-lg-5">
              <h6 class="sec-title">Applicant</h6>
              <dl class="info">
                <dt>Email</dt>
                <dd>{{ selected.member.email }}</dd>
                <dt>Username</dt>
                <dd>{{ selected.member.username }}</dd>
                <dt>Phone</dt>
                <dd>{{ selected.member.phone || "—" }}</dd>
                <dt>Birth date</dt>
                <dd>{{ selected.member.dateOfBirth || "—" }}</dd>
                <dt>Gender</dt>
                <dd>{{ selected.member.gender || "—" }}</dd>
              </dl>
              <h6 class="sec-title mt-3">History</h6>
              <ApplicationTimeline
                :status="selected.status"
                :history="selected.history"
              />
            </div>

            <div class="col-12 col-lg-7">
              <h6 class="sec-title">Documents</h6>
              <ul class="doc-list">
                <li v-for="d in selected.documents" :key="d.id" class="doc">
                  <div class="doc-top">
                    <i
                      class="bi"
                      :class="
                        d.type === 'application/pdf'
                          ? 'bi-file-earmark-pdf-fill'
                          : 'bi-file-earmark-image-fill'
                      "
                    ></i>
                    <div class="min-w-0 flex-grow-1">
                      <div class="fw-semibold text-truncate">
                        {{ labelOf(d.requirementKey) }}
                      </div>
                      <small class="text-white-50 text-truncate d-block"
                        >{{ d.name }} · {{ formatBytes(d.size) }}</small
                      >
                    </div>
                    <StatusBadge kind="document" :status="d.status" />
                  </div>
                  <div class="doc-actions">
                    <button
                      type="button"
                      class="agms-btn agms-btn-ghost agms-btn-sm"
                      :disabled="!d.previewAvailable"
                      :title="
                        d.previewAvailable
                          ? 'Preview'
                          : 'Preview unavailable (file not in memory)'
                      "
                      @click="preview(d)"
                    >
                      <i class="bi bi-eye"></i> Preview
                    </button>
                    <template v-if="canReview">
                      <button
                        v-guest-lock="'Verifying documents'"
                        type="button"
                        class="agms-btn agms-btn-ghost agms-btn-sm"
                        :disabled="busy"
                        @click="setDoc(d, 'verified')"
                      >
                        <i class="bi bi-check2-circle"></i> Verify
                      </button>
                      <button
                        v-guest-lock="'Rejecting documents'"
                        type="button"
                        class="agms-btn agms-btn-ghost agms-btn-sm"
                        :disabled="busy"
                        @click="setDoc(d, 'rejected')"
                      >
                        <i class="bi bi-x-circle"></i> Reject
                      </button>
                      <button
                        v-guest-lock="'Requesting replacements'"
                        type="button"
                        class="agms-btn agms-btn-ghost agms-btn-sm"
                        :disabled="busy"
                        @click="setDoc(d, 'requires_replacement')"
                      >
                        <i class="bi bi-arrow-repeat"></i> Replace
                      </button>
                    </template>
                  </div>
                  <small v-if="d.note" class="text-warning d-block mt-1"
                    >Note: {{ d.note }}</small
                  >
                </li>
              </ul>

              <div v-if="selected.rejectionReason" class="callout danger">
                <strong>Rejection reason</strong>
                <p class="mb-0">{{ selected.rejectionReason }}</p>
              </div>

              <!-- Review actions -->
              <template
                v-if="canReview || selected.status === 'requires_documents'"
              >
                <h6 class="sec-title mt-3">Decision</h6>
                <label class="agms-label" for="note"
                  >Message / note for the member</label
                >
                <textarea
                  id="note"
                  v-model="note"
                  rows="2"
                  class="agms-input"
                  maxlength="500"
                  placeholder="Visible to the member in their application status"
                ></textarea>

                <div v-if="panel === 'reject'" class="panel-box">
                  <label class="agms-label" for="reason"
                    >Rejection reason *</label
                  >
                  <textarea
                    id="reason"
                    v-model="reason"
                    rows="2"
                    class="agms-input"
                    :class="{ 'is-invalid': formError }"
                    maxlength="300"
                  ></textarea>
                  <label class="check"
                    ><input v-model="allowResubmit" type="checkbox" /> Allow the
                    member to correct and resubmit</label
                  >
                  <div v-if="formError" class="agms-error">{{ formError }}</div>
                  <div class="d-flex gap-2 mt-2">
                    <button
                      v-guest-lock="'Rejecting applications'"
                      type="button"
                      class="agms-btn"
                      :disabled="busy"
                      @click="doReject"
                    >
                      Confirm rejection
                    </button>
                    <button
                      type="button"
                      class="agms-btn agms-btn-ghost"
                      @click="panel = ''"
                    >
                      Cancel
                    </button>
                  </div>
                </div>

                <div v-if="panel === 'docs'" class="panel-box">
                  <div class="agms-label">Documents to replace</div>
                  <label v-for="r in requirements" :key="r.key" class="check">
                    <input v-model="docKeys" type="checkbox" :value="r.key" />
                    {{ r.label }}
                  </label>
                  <div v-if="formError" class="agms-error">{{ formError }}</div>
                  <div class="d-flex gap-2 mt-2">
                    <button
                      v-guest-lock="'Requesting documents'"
                      type="button"
                      class="agms-btn"
                      :disabled="busy"
                      @click="doRequestDocs"
                    >
                      Send request
                    </button>
                    <button
                      type="button"
                      class="agms-btn agms-btn-ghost"
                      @click="panel = ''"
                    >
                      Cancel
                    </button>
                  </div>
                </div>

                <div v-if="!panel" class="d-flex flex-wrap gap-2 mt-3">
                  <button
                    v-if="selected.status === 'pending'"
                    v-guest-lock="'Starting a review'"
                    type="button"
                    class="agms-btn agms-btn-ghost"
                    :disabled="busy"
                    @click="startReview"
                  >
                    <i class="bi bi-play-fill"></i> Start review
                  </button>
                  <template v-if="canReview">
                    <button
                      v-guest-lock="'Approving applications'"
                      type="button"
                      class="agms-btn"
                      :disabled="busy"
                      @click="doApprove"
                    >
                      <i class="bi bi-check2-circle"></i> Approve
                    </button>
                    <button
                      v-guest-lock="'Requesting documents'"
                      type="button"
                      class="agms-btn agms-btn-ghost"
                      @click="openPanel('docs')"
                    >
                      <i class="bi bi-file-earmark-arrow-up"></i> Request
                      documents
                    </button>
                  </template>
                  <button
                    v-guest-lock="'Rejecting applications'"
                    type="button"
                    class="agms-btn agms-btn-ghost danger"
                    @click="openPanel('reject')"
                  >
                    <i class="bi bi-x-octagon"></i> Reject
                  </button>
                </div>
              </template>

              <div
                v-if="selected.adminNotes && selected.adminNotes.length"
                class="mt-3"
              >
                <h6 class="sec-title">Administrator notes</h6>
                <ul class="notes">
                  <li v-for="(n, i) in selected.adminNotes" :key="i">
                    <small class="text-white-50"
                      >{{ formatDateTime(n.at) }} · {{ n.by }}</small
                    >
                    <div>{{ n.text }}</div>
                  </li>
                </ul>
              </div>

              <!-- Membership (development mock) -->
              <div
                v-if="selected.status === 'approved' && !selected.isDemo"
                class="mt-3"
              >
                <h6 class="sec-title">
                  Membership
                  <DemoBadge
                    label="Dev mock"
                    hint="Stands in for the payment/activation backend. Real memberships must be activated from confirmed payments."
                  />
                </h6>
                <p v-if="membership" class="small mb-2">
                  {{ membership.planName }} · until
                  {{ formatDate(membership.endDate) }}
                  <StatusBadge kind="membership" :status="membership.status" />
                </p>
                <p v-else class="small text-white-50 mb-2">
                  No membership recorded. Approval doesn't create one.
                </p>
                <div class="d-flex flex-wrap gap-2">
                  <select
                    v-model="planId"
                    class="agms-input flex-grow-1"
                    aria-label="Plan"
                  >
                    <option value="">
                      {{ plansLoading ? "Loading plans…" : "Select a plan" }}
                    </option>
                    <option v-for="p in plans" :key="p._id" :value="p._id">
                      {{ p.name }} — {{ p.price }} {{ p.currency }} /
                      {{ p.duration_days }}d
                    </option>
                  </select>
                  <button
                    v-guest-lock="'Recording memberships'"
                    type="button"
                    class="agms-btn"
                    :disabled="!planId || busy"
                    @click="recordMembership"
                  >
                    Record activation
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </transition>

    <DocumentPreviewModal
      :open="!!previewDoc"
      :application-id="selected ? selected.id : ''"
      :document-id="previewDoc ? previewDoc.id : ''"
      :name="previewDoc ? previewDoc.name : ''"
      @close="previewDoc = null"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from "vue";
import PageHeader from "../components/ui/PageHeader.vue";
import GlassPanel from "../components/ui/GlassPanel.vue";
import EmptyState from "../components/ui/EmptyState.vue";
import SkeletonBlock from "../components/ui/SkeletonBlock.vue";
import DemoBadge from "../components/ui/DemoBadge.vue";
import StatusBadge from "../components/member/StatusBadge.vue";
import ApplicationTimeline from "../components/member/ApplicationTimeline.vue";
import DocumentPreviewModal from "../components/member/DocumentPreviewModal.vue";
import { reviewService } from "../services/member/reviewService";
import { membershipService } from "../services/member/membershipService";
import { documentService } from "../services/member/documentService";
import { usingMockBackend } from "../services/member/backend";
import { backendRevision } from "../stores/backendSync";
import { auth } from "../stores/auth";
import { guardWrite } from "../composables/useGuest";
import { confirmDialog } from "../stores/confirm";
import { toast } from "../stores/toast";
import { avatarFor } from "../utils/avatar";
import { formatDate, formatDateTime, formatBytes } from "../utils/format";
import { API_SERVICES } from "../config";
import { unwrapList } from "../services/dashboardApi";

const requirements = documentService.requirements();
const items = ref([]);
const loading = ref(true);
const loadError = ref("");
const tab = ref("all");
const search = ref("");
const selected = ref(null);
const previewDoc = ref(null);
const busy = ref(false);
const note = ref("");
const reason = ref("");
const allowResubmit = ref(true);
const docKeys = ref([]);
const panel = ref("");
const formError = ref("");
const membership = ref(null);
const plans = ref([]);
const plansLoading = ref(false);
const planId = ref("");

const tabs = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "under_review", label: "Under review" },
  { key: "requires_documents", label: "Docs needed" },
  { key: "approved", label: "Approved" },
  { key: "rejected", label: "Rejected" },
];

const counts = computed(() => {
  const c = { all: items.value.length };
  tabs.slice(1).forEach((t) => {
    c[t.key] = items.value.filter((a) => a.status === t.key).length;
  });
  return c;
});

const visible = computed(() => {
  const q = search.value.trim().toLowerCase();
  return items.value.filter((a) => {
    if (tab.value !== "all" && a.status !== tab.value) return false;
    if (!q) return true;
    const m = a.member || {};
    return [nameOf(a), m.email, m.username].join(" ").toLowerCase().includes(q);
  });
});

const canReview = computed(
  () =>
    selected.value &&
    ["pending", "under_review"].includes(selected.value.status)
);

const nameOf = (a) =>
  a.member
    ? `${a.member.firstName} ${a.member.lastName}`.trim()
    : "Unknown member";
const avatarOf = (a) => (a.member && a.member.avatar) || avatarFor(nameOf(a));
const labelOf = (key) => {
  const r = requirements.find((x) => x.key === key);
  return r ? r.label : key;
};
const verifiedCount = (a) =>
  a.documents.filter((d) => d.status === "verified").length;

async function load() {
  loading.value = true;
  loadError.value = "";
  try {
    items.value = await reviewService.list();
    if (selected.value) {
      const fresh = items.value.find((a) => a.id === selected.value.id);
      if (fresh) selected.value = fresh;
    }
  } catch (e) {
    loadError.value =
      e.message || "Please check your connection and try again.";
  } finally {
    loading.value = false;
  }
}

function replaceItem(updated) {
  const i = items.value.findIndex((a) => a.id === updated.id);
  if (i >= 0) items.value.splice(i, 1, updated);
  selected.value = updated;
}

function resetForm() {
  note.value = "";
  reason.value = "";
  allowResubmit.value = true;
  docKeys.value = [];
  panel.value = "";
  formError.value = "";
}

async function open(a) {
  resetForm();
  selected.value = a;
  membership.value = null;
  planId.value = "";
  if (a.status === "approved" && !a.isDemo) {
    loadMembership(a);
    loadPlans();
  }
}
function close() {
  selected.value = null;
  previewDoc.value = null;
}
function openPanel(name) {
  if (!guardWrite("Reviewing applications")) return;
  formError.value = "";
  panel.value = name;
}

function preview(d) {
  previewDoc.value = d;
}

async function run(action, extra = {}, success = "Application updated.") {
  busy.value = true;
  try {
    const updated = await reviewService.review({
      applicationId: selected.value.id,
      action,
      note: note.value.trim(),
      ...extra,
    });
    replaceItem(updated);
    resetForm();
    toast.success(success);
    return true;
  } catch (e) {
    toast.error(e.message || "The action failed.");
    formError.value = e.message || "";
    return false;
  } finally {
    busy.value = false;
  }
}

async function startReview() {
  if (!guardWrite("Starting a review")) return;
  await run("start_review", {}, "Review started. The member was notified.");
}

async function doApprove() {
  if (!guardWrite("Approving applications")) return;
  const ok = await confirmDialog({
    title: "Approve this application?",
    message: `${nameOf(
      selected.value
    )} will be approved and notified. Their membership and payment are handled separately.`,
    confirmText: "Approve",
    variant: "primary",
    icon: "bi-patch-check-fill",
  });
  if (!ok) return;
  const done = await run(
    "approve",
    {},
    "Application approved. The member was notified."
  );
  if (done && selected.value.status === "approved") {
    loadMembership(selected.value);
    loadPlans();
  }
}

async function doReject() {
  if (!guardWrite("Rejecting applications")) return;
  formError.value = "";
  if (!reason.value.trim()) {
    formError.value = "Give a reason so the member understands the decision.";
    return;
  }
  const ok = await confirmDialog({
    title: "Reject this application?",
    message: `${nameOf(
      selected.value
    )} will be told the application was rejected, with your reason.`,
    confirmText: "Reject application",
    variant: "danger",
    icon: "bi-x-octagon-fill",
  });
  if (!ok) return;
  await run(
    "reject",
    { reason: reason.value.trim(), allowResubmit: allowResubmit.value },
    "Application rejected. The member was notified."
  );
}

async function doRequestDocs() {
  if (!guardWrite("Requesting documents")) return;
  formError.value = "";
  if (!docKeys.value.length && !note.value.trim()) {
    formError.value = "Pick the documents to replace or write a message.";
    return;
  }
  await run(
    "request_documents",
    { documentKeys: [...docKeys.value] },
    "Document request sent to the member."
  );
}

async function setDoc(d, status) {
  if (!guardWrite("Updating documents")) return;
  busy.value = true;
  try {
    const updated = await reviewService.setDocumentStatus({
      applicationId: selected.value.id,
      documentId: d.id,
      status,
      note: status === "verified" ? "" : note.value.trim(),
    });
    replaceItem(updated);
    toast.success("Document updated.");
  } catch (e) {
    toast.error(e.message || "The document could not be updated.");
  } finally {
    busy.value = false;
  }
}

async function loadMembership(a) {
  try {
    const result = await membershipService.get(a.userId);
    membership.value = result.membership;
  } catch (_e) {
    membership.value = null;
  }
}

async function loadPlans() {
  if (plans.value.length || plansLoading.value) return;
  plansLoading.value = true;
  try {
    const url = API_SERVICES.find((s) => s.key === "plans").url;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    plans.value = unwrapList(await res.json());
  } catch (_e) {
    plans.value = [];
    toast.warning("Subscription plans could not be loaded.");
  } finally {
    plansLoading.value = false;
  }
}

async function recordMembership() {
  if (!guardWrite("Recording memberships")) return;
  const plan = plans.value.find((p) => p._id === planId.value);
  if (!plan) return;
  const ok = await confirmDialog({
    title: "Record this membership?",
    message: `"${plan.name}" will be recorded as active for ${nameOf(
      selected.value
    )}. Development mock: no payment is processed.`,
    confirmText: "Record",
    variant: "primary",
  });
  if (!ok) return;
  busy.value = true;
  try {
    await membershipService.recordMembership({
      userId: selected.value.userId,
      planId: plan._id,
      planName: plan.name,
      price: plan.price,
      currency: plan.currency,
      durationDays: plan.duration_days,
    });
    await loadMembership(selected.value);
    toast.success("Membership recorded and the member was notified.");
  } catch (e) {
    toast.error(e.message || "The membership could not be recorded.");
  } finally {
    busy.value = false;
  }
}

// Reflect submissions/resubmissions made while this page is open.
watch(backendRevision, () => {
  if (!auth.isGuest && !loading.value) load();
});

onMounted(load);
</script>

<style scoped>
.apps-page {
  padding-bottom: 2rem;
}
.counters {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 0.75rem;
  margin-bottom: 1rem;
}
.counter {
  text-align: left;
  padding: 0.8rem 1rem;
  border: 1px solid var(--agms-border);
  cursor: pointer;
  color: inherit;
}
.counter.active {
  border-color: var(--agms-accent-1);
  box-shadow: var(--agms-glow);
}
.c-num {
  display: block;
  font-size: 1.6rem;
  font-weight: 800;
  line-height: 1.1;
}
.c-label {
  font-size: 0.78rem;
  color: var(--agms-text-muted);
}
.search {
  max-width: 360px;
}
.avatar {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid rgba(255, 65, 108, 0.5);
}
.avatar.lg {
  width: 52px;
  height: 52px;
}
.min-w-0 {
  min-width: 0;
}
.apps-table {
  --bs-table-bg: transparent;
  margin: 0;
}
.detail-modal {
  max-width: 1040px;
  width: 100%;
  max-height: 92vh;
  overflow-y: auto;
  padding: 1.25rem;
}
.sec-title {
  font-weight: 700;
  margin-bottom: 0.6rem;
}
.info {
  display: grid;
  grid-template-columns: 90px 1fr;
  gap: 0.3rem 0.75rem;
  font-size: 0.88rem;
  margin: 0;
}
.info dt {
  color: var(--agms-text-muted);
  font-weight: 500;
}
.info dd {
  margin: 0;
  overflow-wrap: anywhere;
}
.doc-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 0.6rem;
}
.doc {
  padding: 0.7rem;
  border-radius: var(--agms-radius-sm);
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid var(--agms-border);
}
.doc-top {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  flex-wrap: wrap;
}
.doc-top > .bi {
  font-size: 1.5rem;
  color: var(--agms-accent-1);
}
.doc-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-top: 0.55rem;
}
.callout {
  margin-top: 0.8rem;
  padding: 0.7rem 0.9rem;
  border-radius: var(--agms-radius-sm);
}
.callout.danger {
  background: rgba(255, 77, 94, 0.12);
  border: 1px solid rgba(255, 77, 94, 0.4);
}
.panel-box {
  margin-top: 0.8rem;
  padding: 0.8rem;
  border-radius: var(--agms-radius-sm);
  border: 1px dashed var(--agms-border-strong);
}
.check {
  display: flex;
  gap: 0.5rem;
  align-items: center;
  font-size: 0.88rem;
  margin: 0.35rem 0;
}
.check input {
  accent-color: #ff416c;
}
.notes {
  list-style: none;
  padding: 0;
  margin: 0;
  font-size: 0.88rem;
}
.notes li {
  padding: 0.4rem 0;
  border-bottom: 1px solid var(--agms-border);
}
.danger:hover:not(:disabled) {
  border-color: var(--agms-danger);
  color: #ff8a96;
}
</style>
