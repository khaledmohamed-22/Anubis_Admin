// ---------------------------------------------------------------------------
// GUEST DEMO — MEMBER PORTAL
// Sample "member" shown to Guest Demo Mode inside the Member Portal. Nothing
// here is a real person, application, membership or payment. The guest is
// read-only and never receives member permissions: the services return this
// data instead of calling the member backend.
// ---------------------------------------------------------------------------
const DAY = 86400000;
const iso = (offsetDays) =>
  new Date(Date.now() + offsetDays * DAY).toISOString();

export const DEMO_MEMBER_PROFILE = {
  firstName: "Sample",
  lastName: "Member",
  email: "sample.member@anubis-demo.test",
  phone: "+20 100 000 0000",
  dateOfBirth: "1995-05-15",
  gender: "",
  bio: "This is a sample profile shown in Guest Demo Mode.",
  avatar: "",
};

// Extra fields merged into a guest session so member pages can render.
export function demoMemberSessionFields() {
  return {
    profile: { ...DEMO_MEMBER_PROFILE },
    applicationId: "demo-my-app",
    applicationStatus: "approved",
    canResubmit: false,
    membershipStatus: "active",
  };
}

export function demoMyApplication() {
  const at = iso(-20);
  const doc = (key, name, type) => ({
    id: `demo-my-${key}`,
    requirementKey: key,
    name,
    size: 184000,
    type,
    status: "verified",
    uploadedAt: at,
    reviewedAt: iso(-18),
    note: "",
    previewAvailable: false,
  });
  return {
    id: "demo-my-app",
    userId: "demo-guest",
    status: "approved",
    submittedAt: at,
    updatedAt: iso(-18),
    adminFeedback: "Welcome to Anubis Gym! (sample feedback)",
    rejectionReason: "",
    canResubmit: false,
    requestedDocuments: [],
    documents: [
      doc("national_id", "identification-sample.pdf", "application/pdf"),
      doc("profile_photo", "photo-sample.png", "image/png"),
    ],
    history: [
      { status: "pending", at, by: "member", note: "Application submitted." },
      {
        status: "under_review",
        at: iso(-19),
        by: "admin",
        note: "Review started.",
      },
      {
        status: "approved",
        at: iso(-18),
        by: "admin",
        note: "Welcome to Anubis Gym! (sample feedback)",
      },
    ],
    adminNotes: [],
    isDemo: true,
  };
}

export function demoMembership() {
  return {
    membership: {
      id: "demo-membership",
      userId: "demo-guest",
      planName: "Sample Gold Plan",
      price: 750,
      currency: "EGP",
      durationDays: 90,
      startDate: iso(-30),
      endDate: iso(60),
      status: "active",
      isDemo: true,
    },
    events: [
      {
        id: "demo-ev1",
        type: "activated",
        planName: "Sample Gold Plan",
        at: iso(-30),
        note: "Sample membership (demo data).",
      },
    ],
  };
}

export function demoNotifications() {
  return [
    {
      id: "demo-n1",
      title: "Application approved",
      message: "Your application was approved. Welcome! (sample)",
      type: "success",
      link: "/member/application-status",
      at: iso(-18),
      read: false,
    },
    {
      id: "demo-n2",
      title: "New plans available",
      message: "Check this month's subscription plans. (sample)",
      type: "info",
      link: "/member/plans",
      at: iso(-6),
      read: true,
    },
  ];
}

export function demoThread() {
  return {
    id: "demo-thread",
    userId: "demo-guest",
    memberName: "Sample Member",
    memberEmail: DEMO_MEMBER_PROFILE.email,
    memberAvatar: "",
    unread: 0,
    messages: [
      {
        id: "demo-m1",
        text: "Hi! Welcome to Anubis Gym. How can we help? (sample message)",
        at: iso(-2),
        from: "them",
        status: "read",
      },
    ],
  };
}
