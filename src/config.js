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
};
