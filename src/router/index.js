import { createRouter, createWebHashHistory } from "vue-router";
import PublicHome from "@/views/PublicHome.vue";
import LoginPage from "@/views/LoginPage.vue";
import HomeView from "../views/HomeView.vue";
import SubscriptionPage from "@/views/SubscriptionPage.vue";
import CreatePlan from "@/views/CreatePlan.vue";
import EditPlan from "@/views/EditPlan.vue";
import ShowPlans from "@/views/ShowPlans.vue";
import PostsPage from "@/views/PostsPage.vue";
import ActivateUser from "@/views/ActivateUser.vue";

// Imports for New Pages
import MembersPage from "@/views/MembersPage.vue";
import TraineesList from "@/views/TraineesList.vue";
import EquipmentInventory from "@/views/EquipmentInventory.vue";
import AlertsPage from "@/views/AlertsPage.vue";
import CoachesList from "@/views/CoachesList.vue";
import SpecializationsPage from "@/views/SpecializationsPage.vue";
import PaymentMethods from "@/views/PaymentMethods.vue";
import ChatsPage from "@/views/ChatsPage.vue";
import SettingsPage from "@/views/SettingsPage.vue";
import NotFoundPage from "@/views/NotFoundPage.vue";

import { auth } from "../stores/auth";

// meta.hideSidebar  → page renders without the admin shell (original flag, kept)
// meta.public       → reachable without a session (landing + login)
// meta.title/parent → used by the top bar and the browser tab title
const routes = [
  {
    path: "/", // This is now the first page
    name: "PublicHome",
    component: PublicHome,
    meta: { hideSidebar: true, public: true, title: "Welcome" },
  },
  {
    path: "/login",
    name: "Login",
    component: LoginPage,
    meta: { hideSidebar: true, public: true, title: "Login" },
  },

  {
    path: "/payment",
    alias: "/payments",
    name: "Payment",
    component: PaymentMethods,
    meta: { title: "Payment Methods", parent: "Payments" },
  },

  {
    path: "/home", // This is the admin dashboard
    name: "home",
    component: HomeView,
    meta: { title: "Dashboard" },
  },
  {
    path: "/notifications",
    name: "AlertsPage",
    component: AlertsPage,
    meta: { title: "Notifications", parent: "Content" },
  },
  {
    path: "/specializations",
    name: "SpecializationsPage",
    component: SpecializationsPage,
    meta: { title: "Specializations", parent: "Members" },
  },
  {
    path: "/inventory",
    name: "EquipmentInventory",
    component: EquipmentInventory,
    meta: { title: "Equipment Inventory", parent: "Management" },
  },
  {
    path: "/subscription",
    name: "subscription",
    component: SubscriptionPage,
    meta: { title: "Subscriptions", parent: "Subscriptions" },
  },
  {
    path: "/createplan",
    name: "createPlan",
    component: CreatePlan,
    meta: { title: "Create Plan", parent: "Subscriptions" },
  },
  {
    path: "/posts",
    name: "PostsPage",
    component: PostsPage,
    meta: { title: "Posts & Events", parent: "Content" },
  },
  {
    path: "/activate",
    name: "ActivateUser",
    component: ActivateUser,
    meta: { title: "Activate User", parent: "Payments" },
  },
  {
    path: "/showplans",
    name: "showPlans",
    component: ShowPlans,
    meta: { title: "Subscription Plans", parent: "Subscriptions" },
  },
  {
    path: "/editplan/:planId",
    name: "EditPlanPage",
    component: EditPlan,
    props: true,
    meta: { title: "Edit Plan", parent: "Subscriptions" },
  },

  // --- MEMBERS ROUTES ---
  {
    path: "/members",
    name: "members",
    component: MembersPage,
    meta: { title: "Members", parent: "Management" },
  },
  {
    path: "/members/trainees",
    name: "traineesList",
    component: TraineesList,
    meta: { title: "Trainees", parent: "Members" },
  },
  // ✅ FIXED: This is the single, correct route for coaches
  {
    path: "/members/coaches",
    name: "CoachesList",
    component: CoachesList,
    meta: { title: "Coaches", parent: "Members" },
  },
  // ✅ FIXED: Removed the duplicate, incorrect coaches route
  // --- END MEMBERS ROUTES ---

  // --- NEW: Messages & Settings (sidebar links previously had no route) ---
  {
    path: "/chats",
    alias: "/messages",
    name: "ChatsPage",
    component: ChatsPage,
    meta: { title: "Messages", parent: "Communication" },
  },
  {
    path: "/settings",
    name: "SettingsPage",
    component: SettingsPage,
    meta: { title: "Settings", parent: "System" },
  },

  {
    path: "/about",
    name: "about",
    component: () =>
      import(/* webpackChunkName: "about" */ "../views/AboutView.vue"),
    meta: { title: "About", parent: "System" },
  },

  // Anything else: friendly 404 inside the app shell.
  {
    path: "/:pathMatch(.*)*",
    name: "NotFound",
    component: NotFoundPage,
    meta: { title: "Page not found" },
  },
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 };
  },
});

// Session guard: every page except the landing page and login needs a session
// (administrator login or Guest Demo Mode).
router.beforeEach((to) => {
  if (!to.meta.public && !auth.isAuthenticated) {
    return { name: "Login", query: { redirect: to.fullPath } };
  }
  if (to.name === "Login" && auth.isAuthenticated) {
    return { path: "/home" };
  }
  return true;
});

router.afterEach((to) => {
  const title = to.meta && to.meta.title;
  document.title = title ? `${title} · AGMS` : "AGMS · Anubis Gym";
});

export default router;
