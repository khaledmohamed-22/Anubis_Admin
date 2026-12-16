// Shared vocabulary for the Member Portal: application and document states,
// their labels, tones and the rules for what each state allows.

export const APPLICATION_STATUS = {
  DRAFT: "draft",
  PENDING: "pending",
  UNDER_REVIEW: "under_review",
  APPROVED: "approved",
  REJECTED: "rejected",
  REQUIRES_DOCUMENTS: "requires_documents",
};

export const APPLICATION_META = {
  draft: {
    label: "Draft",
    tone: "",
    icon: "bi-pencil-square",
    summary: "Your application has not been submitted yet.",
  },
  pending: {
    label: "Pending",
    tone: "warning",
    icon: "bi-hourglass-split",
    summary:
      "Your documents were submitted and are waiting for an administrator to review them.",
  },
  under_review: {
    label: "Under review",
    tone: "info",
    icon: "bi-search",
    summary: "An administrator is reviewing your application right now.",
  },
  approved: {
    label: "Approved",
    tone: "success",
    icon: "bi-patch-check-fill",
    summary: "Your application was approved. Welcome to Anubis Gym!",
  },
  rejected: {
    label: "Rejected",
    tone: "danger",
    icon: "bi-x-octagon-fill",
    summary: "Your application was not approved. See the feedback below.",
  },
  requires_documents: {
    label: "Additional documents required",
    tone: "warning",
    icon: "bi-file-earmark-arrow-up-fill",
    summary:
      "An administrator asked you to upload or correct some documents before continuing.",
  },
};

export const DOCUMENT_STATUS = {
  UPLOADED: "uploaded",
  UNDER_REVIEW: "under_review",
  VERIFIED: "verified",
  REJECTED: "rejected",
  REQUIRES_REPLACEMENT: "requires_replacement",
};

export const DOCUMENT_META = {
  uploaded: { label: "Uploaded", tone: "info", icon: "bi-cloud-check-fill" },
  under_review: { label: "Under review", tone: "info", icon: "bi-search" },
  verified: {
    label: "Verified",
    tone: "success",
    icon: "bi-check-circle-fill",
  },
  rejected: { label: "Rejected", tone: "danger", icon: "bi-x-circle-fill" },
  requires_replacement: {
    label: "Requires replacement",
    tone: "warning",
    icon: "bi-arrow-repeat",
  },
};

export const MEMBERSHIP_STATUS = {
  NONE: "none",
  PENDING: "pending",
  ACTIVE: "active",
  EXPIRED: "expired",
};

export const MEMBERSHIP_META = {
  none: { label: "No membership", tone: "" },
  pending: { label: "Awaiting activation", tone: "warning" },
  active: { label: "Active", tone: "success" },
  expired: { label: "Expired", tone: "danger" },
};

// Statuses from which a member may upload / replace documents.
export const EDITABLE_STATUSES = [
  APPLICATION_STATUS.DRAFT,
  APPLICATION_STATUS.REQUIRES_DOCUMENTS,
];

// Statuses a member can use to browse everything that needs an approved account.
export const APPROVED_ONLY = [APPLICATION_STATUS.APPROVED];

export const statusMeta = (status) =>
  APPLICATION_META[status] || APPLICATION_META.pending;
export const docMeta = (status) =>
  DOCUMENT_META[status] || DOCUMENT_META.uploaded;

// Ordered steps used by the status timeline.
export const TIMELINE_STEPS = [
  { key: "submitted", label: "Submitted", icon: "bi-send-check-fill" },
  { key: "review", label: "Under review", icon: "bi-search" },
  { key: "decision", label: "Decision", icon: "bi-flag-fill" },
];

// Where each application state sits on the timeline (0-based index of the
// current step) and whether the final step ended well.
export function timelineState(status) {
  switch (status) {
    case APPLICATION_STATUS.DRAFT:
      return { current: -1, outcome: "" };
    case APPLICATION_STATUS.PENDING:
      return { current: 0, outcome: "" };
    case APPLICATION_STATUS.UNDER_REVIEW:
      return { current: 1, outcome: "" };
    case APPLICATION_STATUS.REQUIRES_DOCUMENTS:
      return { current: 1, outcome: "attention" };
    case APPLICATION_STATUS.APPROVED:
      return { current: 2, outcome: "success" };
    case APPLICATION_STATUS.REJECTED:
      return { current: 2, outcome: "danger" };
    default:
      return { current: 0, outcome: "" };
  }
}

export const MEMBER_SIGNUP_ENABLED = true;
