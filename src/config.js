// Central application metadata and backend service registry.
// Existing pages keep their own endpoint constants; this list powers the
// dashboard data loader and the "System Information" connectivity check.

export const APP_NAME = "Anubis Gym Management System";
export const APP_SHORT = "AGMS";
export const APP_VERSION = "1.0.0";
export const APP_RELEASE_DATE = "2026-12-13";

export const API_SERVICES = [
  {
    key: "trainees",
    name: "Trainee Profiles",
    url: "https://anubis-traineeprofile-services.onrender.com/api/v2/trainee_profile/",
  },
  {
    key: "coaches",
    name: "Coach Profiles",
    url: "https://anubis-gym-2.onrender.com/api/v3/trainer_profile/",
  },
  {
    key: "plans",
    name: "Subscription Plans",
    url: "https://anubis-subscriptionplan.onrender.com/api/v2/subscription_plans/",
  },
  {
    key: "posts",
    name: "Posts & Events",
    url: "https://anubis-posts.onrender.com/api/v2/posts/",
  },
  {
    key: "providers",
    name: "Payment Providers",
    url: "https://anubis-gym-paymentprovider.onrender.com/api/v3/payment-provider/",
  },
  {
    key: "specializations",
    name: "Specializations",
    url: "https://anubis-v3-specialization-service.onrender.com/api/v3/specializations/",
  },
];

// localStorage keys used across the app (existing keys are preserved).
export const STORAGE_KEYS = {
  alerts: "adminAlerts",
  inventory: "gymInventory",
  settings: "agms.settings.v1",
  chat: "agms.chat.v1",
  activation: "agms.activation.v1",
  loginHistory: "agms.loginHistory.v1",
  session: "agms.session.v1",
  // Remember-me for members (an opaque user id + expiry only; never a password).
  memberRemember: "agms.member.remember.v1",
  // Development mock backend for the Member Portal (see services/member/mockBackend.js).
  memberDb: "agms.mock.memberdb.v1",
  memberSettingsPrefix: "agms.member.settings.v1.",
};

// Member Portal backend selection.
// "mock"  -> services/member/mockBackend.js (DEVELOPMENT ONLY, browser-local).
// "api"   -> not implemented yet: implement the same interface in
//            services/member/apiBackend.js and switch the mode here.
export const MEMBER_BACKEND = {
  mode: "mock",
  label: "Development mock backend",
};

// Documents asked from new members. Configurable on purpose: these are sample
// requirements, NOT legal requirements. Edit this list (or load it from the
// backend) to match the gym's own policy.
export const DOCUMENT_REQUIREMENTS = [
  {
    key: "national_id",
    label: "Identification document",
    description:
      "National ID, passport or driving licence (clear photo or scan).",
    required: true,
  },
  {
    key: "profile_photo",
    label: "Personal photo",
    description: "A recent, clear photo of your face.",
    required: true,
    accept: ["image/jpeg", "image/png", "image/webp"],
  },
  {
    key: "medical_certificate",
    label: "Medical clearance",
    description: "Optional doctor's note if you have a medical condition.",
    required: false,
  },
];

// Registration rules (sample values: set them to the gym's real policy).
export const REGISTRATION_RULES = {
  minAge: 14,
  maxAge: 100,
};

export const DOCUMENT_RULES = {
  accept: ["application/pdf", "image/jpeg", "image/png", "image/webp"],
  maxMB: 5,
};
