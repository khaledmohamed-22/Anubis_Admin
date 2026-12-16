// Sample applications shown to Guest Demo Mode so the review screen can be
// explored without exposing any real member's details or documents.
const day = 86400000;

function app(id, first, last, status, ageDays, extra = {}) {
  const at = new Date(Date.now() - ageDays * day).toISOString();
  const doc = (key, name, docStatus) => ({
    id: `${id}-${key}`,
    requirementKey: key,
    name,
    size: 240000,
    type: "application/pdf",
    status: docStatus,
    uploadedAt: at,
    reviewedAt: "",
    note: "",
    previewAvailable: false,
  });
  return {
    id,
    userId: `demo-${id}`,
    status,
    submittedAt: at,
    updatedAt: at,
    adminFeedback: extra.adminFeedback || "",
    rejectionReason: extra.rejectionReason || "",
    canResubmit: false,
    requestedDocuments: [],
    documents: [
      doc("national_id", "identification.pdf", extra.docStatus || "uploaded"),
      doc("profile_photo", "photo.png", extra.docStatus || "uploaded"),
    ],
    history: [
      { status: "pending", at, by: "member", note: "Application submitted." },
    ],
    adminNotes: [],
    member: {
      userId: `demo-${id}`,
      username: `${first}.${last}`.toLowerCase(),
      firstName: first,
      lastName: last,
      email: `${first}.${last}@anubis-demo.test`.toLowerCase(),
      phone: "+20 100 000 0000",
      dateOfBirth: "",
      gender: "",
      bio: "",
      avatar: "",
    },
    isDemo: true,
  };
}

export function demoApplications() {
  return [
    app("demo-a1", "Nada", "Samir", "pending", 1),
    app("demo-a2", "Hossam", "Farid", "under_review", 2),
    app("demo-a3", "Rana", "Tarek", "approved", 6, { docStatus: "verified" }),
    app("demo-a4", "Adel", "Mounir", "rejected", 9, {
      rejectionReason:
        "The identification photo did not match the personal photo.",
    }),
  ];
}
