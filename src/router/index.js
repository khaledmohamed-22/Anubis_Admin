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
import ForbiddenPage from "@/views/ForbiddenPage.vue";

import {
  auth,
  homeFor,
  syncMemberSession,
  setGuestPortal,
} from "../stores/auth";
import { resetSample } from "../stores/sampleData";
import { checkAccess } from "./access";
import { toast } from "../stores/toast";

// Who may open a route (meta.roles). Guests keep the read-only demo of the
// administrator pages; they never get member pages. Members never get admin pages.
const ADMIN_AREA = ["admin", "guest"];
const MEMBER_AREA = ["member", "guest"]; // guests see sample data only
const ANY_SESSION = ["admin", "guest", "member"];

// Member Portal pages are lazy-loaded so the administrator bundle is unchanged.
const memberView = {
  login: () =>
    import(/* webpackChunkName: "member-auth" */ "@/views/MemberLoginPage.vue"),
  register: () =>
    import(/* webpackChunkName: "member-auth" */ "@/views/RegisterPage.vue"),
  applications: () =>
    import(
      /* webpackChunkName: "admin-applications" */ "@/views/MemberApplications.vue"
    ),
  dashboard: () =>
    import(
      /* webpackChunkName: "member" */ "@/views/member/MemberDashboard.vue"
    ),
  status: () =>
    import(
      /* webpackChunkName: "member" */ "@/views/member/ApplicationStatus.vue"
    ),
  documents: () =>
    import(/* webpackChunkName: "member" */ "@/views/member/MyDocuments.vue"),
  profile: () =>
    import(/* webpackChunkName: "member" */ "@/views/member/MyProfile.vue"),
  membership: () =>
    import(/* webpackChunkName: "member" */ "@/views/member/MyMembership.vue"),
  plans: () =>
    import(/* webpackChunkName: "member" */ "@/views/member/MemberPlans.vue"),
  coaches: () =>
    import(/* webpackChunkName: "member" */ "@/views/member/MemberCoaches.vue"),
  specializations: () =>
    import(
      /* webpackChunkName: "member" */ "@/views/member/MemberSpecializations.vue"
    ),
  events: () =>
    import(/* webpackChunkName: "member" */ "@/views/member/MemberEvents.vue"),
  facilities: () =>
    import(
      /* webpackChunkName: "member" */ "@/views/member/MemberFacilities.vue"
    ),
  settings: () =>
    import(
      /* webpackChunkName: "member" */ "@/views/member/MemberSettings.vue"
    ),
  support: () =>
    import(
      /* webpackChunkName: "member" */ "@/views/member/ContactSupport.vue"
    ),
};
const aboutView = () =>
  import(/* webpackChunkName: "about" */ "../views/AboutView.vue");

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
    path: "/member/login",
    name: "MemberLogin",
    component: memberView.login,
    meta: { hideSidebar: true, public: true, title: "Member Login" },
  },
  {
    path: "/register",
    name: "Register",
    component: memberView.register,
    meta: { hideSidebar: true, public: true, title: "Join Anubis Gym" },
  },

  {
    path: "/payment",
    alias: "/payments",
    name: "Payment",
    component: PaymentMethods,
    meta: { roles: ADMIN_AREA, title: "Payment Methods", parent: "Payments" },
  },

  {
    path: "/home", // This is the admin dashboard
    name: "home",
    component: HomeView,
    meta: { roles: ADMIN_AREA, title: "Dashboard" },
  },
  {
    path: "/notifications",
    name: "AlertsPage",
    component: AlertsPage,
    meta: { roles: ADMIN_AREA, title: "Notifications", parent: "Content" },
  },
  {
    path: "/specializations",
    name: "SpecializationsPage",
    component: SpecializationsPage,
    meta: { roles: ADMIN_AREA, title: "Specializations", parent: "Members" },
  },
  {
    path: "/inventory",
    name: "EquipmentInventory",
    component: EquipmentInventory,
    meta: {
      roles: ADMIN_AREA,
      title: "Equipment Inventory",
      parent: "Management",
    },
  },
  {
    path: "/subscription",
    name: "subscription",
    component: SubscriptionPage,
    meta: {
      roles: ADMIN_AREA,
      title: "Subscriptions",
      parent: "Subscriptions",
    },
  },
  {
    path: "/createplan",
    name: "createPlan",
    component: CreatePlan,
    meta: { roles: ADMIN_AREA, title: "Create Plan", parent: "Subscriptions" },
  },
  {
    path: "/posts",
    name: "PostsPage",
    component: PostsPage,
    meta: { roles: ADMIN_AREA, title: "Posts & Events", parent: "Content" },
  },
  {
    path: "/activate",
    name: "ActivateUser",
    component: ActivateUser,
    meta: { roles: ADMIN_AREA, title: "Activate User", parent: "Payments" },
  },
  {
    path: "/showplans",
    name: "showPlans",
    component: ShowPlans,
    meta: {
      roles: ADMIN_AREA,
      title: "Subscription Plans",
      parent: "Subscriptions",
    },
  },
  {
    path: "/editplan/:planId",
    name: "EditPlanPage",
    component: EditPlan,
    props: true,
    meta: { roles: ADMIN_AREA, title: "Edit Plan", parent: "Subscriptions" },
  },

  // --- MEMBERS ROUTES ---
  {
    path: "/members",
    name: "members",
    component: MembersPage,
    meta: { roles: ADMIN_AREA, title: "Members", parent: "Management" },
  },
  {
    path: "/members/trainees",
    name: "traineesList",
    component: TraineesList,
    meta: { roles: ADMIN_AREA, title: "Trainees", parent: "Members" },
  },
  // ✅ FIXED: This is the single, correct route for coaches
  {
    path: "/members/coaches",
    name: "CoachesList",
    component: CoachesList,
    meta: { roles: ADMIN_AREA, title: "Coaches", parent: "Members" },
  },
  // ✅ FIXED: Removed the duplicate, incorrect coaches route
  // --- END MEMBERS ROUTES ---

  // --- NEW: Messages & Settings (sidebar links previously had no route) ---
  {
    path: "/chats",
    alias: "/messages",
    name: "ChatsPage",
    component: ChatsPage,
    meta: { roles: ADMIN_AREA, title: "Messages", parent: "Communication" },
  },
  {
    path: "/settings",
    name: "SettingsPage",
    component: SettingsPage,
    meta: { roles: ADMIN_AREA, title: "Settings", parent: "System" },
  },

  {
    path: "/about",
    name: "about",
    component: aboutView,
    meta: { roles: ADMIN_AREA, title: "About", parent: "System" },
  },

  // --- ADMIN: registration application review -------------------------------
  {
    path: "/applications",
    name: "MemberApplications",
    component: memberView.applications,
    meta: {
      roles: ADMIN_AREA,
      title: "Member Applications",
      parent: "Members",
    },
  },

  // --- MEMBER PORTAL (role: member only) -------------------------------------
  // meta.access: "always" | "browse" | "approved" (see navigation/memberNav.js)
  { path: "/member", redirect: () => homeFor(auth.session) },
  {
    path: "/member/dashboard",
    name: "MemberDashboard",
    component: memberView.dashboard,
    meta: { roles: MEMBER_AREA, title: "Dashboard", parent: "Overview" },
  },
  {
    path: "/member/application-status",
    name: "MemberApplicationStatus",
    component: memberView.status,
    meta: {
      roles: MEMBER_AREA,
      title: "Application Status",
      parent: "Overview",
    },
  },
  {
    path: "/member/documents",
    name: "MemberDocuments",
    component: memberView.documents,
    meta: { roles: MEMBER_AREA, title: "My Documents", parent: "My Account" },
  },
  {
    path: "/member/profile",
    name: "MemberProfile",
    component: memberView.profile,
    meta: { roles: MEMBER_AREA, title: "My Profile", parent: "My Account" },
  },
  {
    path: "/member/membership",
    name: "MemberMembership",
    component: memberView.membership,
    meta: {
      roles: MEMBER_AREA,
      access: "approved",
      title: "My Membership",
      parent: "My Account",
    },
  },
  {
    path: "/member/plans",
    name: "MemberPlans",
    component: memberView.plans,
    meta: {
      roles: MEMBER_AREA,
      access: "browse",
      title: "Subscription Plans",
      parent: "Explore Gym",
    },
  },
  {
    path: "/member/coaches",
    name: "MemberCoaches",
    component: memberView.coaches,
    meta: {
      roles: MEMBER_AREA,
      access: "browse",
      title: "Coaches",
      parent: "Explore Gym",
    },
  },
  {
    path: "/member/specializations",
    name: "MemberSpecializations",
    component: memberView.specializations,
    meta: {
      roles: MEMBER_AREA,
      access: "browse",
      title: "Specializations",
      parent: "Explore Gym",
    },
  },
  {
    path: "/member/events",
    name: "MemberEvents",
    component: memberView.events,
    meta: {
      roles: MEMBER_AREA,
      access: "browse",
      title: "Posts & Events",
      parent: "Explore Gym",
    },
  },
  {
    path: "/member/facilities",
    name: "MemberFacilities",
    component: memberView.facilities,
    meta: {
      roles: MEMBER_AREA,
      access: "browse",
      title: "Gym Features",
      parent: "Explore Gym",
    },
  },
  // Shared pages: the same components as the administrator experience.
  {
    path: "/member/messages",
    name: "MemberMessages",
    component: ChatsPage,
    meta: { roles: MEMBER_AREA, title: "Messages", parent: "Communication" },
  },
  {
    path: "/member/notifications",
    name: "MemberNotifications",
    component: AlertsPage,
    meta: {
      roles: MEMBER_AREA,
      title: "Notifications",
      parent: "Communication",
    },
  },
  {
    path: "/member/support",
    name: "MemberSupport",
    component: memberView.support,
    meta: {
      roles: MEMBER_AREA,
      title: "Contact Support",
      parent: "Communication",
    },
  },
  {
    path: "/member/settings",
    name: "MemberSettings",
    component: memberView.settings,
    meta: { roles: MEMBER_AREA, title: "Settings", parent: "System" },
  },
  {
    path: "/member/about",
    name: "MemberAbout",
    component: aboutView,
    meta: { roles: MEMBER_AREA, title: "About", parent: "System" },
  },

  {
    path: "/forbidden",
    name: "Forbidden",
    component: ForbiddenPage,
    meta: { roles: ANY_SESSION, title: "Access denied" },
  },

  // Anything else: friendly 404 inside the app shell.
  {
    path: "/:pathMatch(.*)*",
    name: "NotFound",
    component: NotFoundPage,
    meta: { roles: ANY_SESSION, title: "Page not found" },
  },
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 };
  },
});

router.beforeEach((to, from) => {
  syncMemberSession();
  const result = checkAccess(to, auth.session, from);
  if (result && result.path === "/member/application-status" && result.query) {
    toast.info(
      `"${result.query.blocked}" isn't available for this application status.`,
      {
        title: "Not available yet",
      }
    );
  }
  if (result === true && auth.isGuest) {
    // Follow the guest between the two demos so the sidebar matches the page.
    if (to.path.startsWith("/member")) setGuestPortal("member");
    else if (Array.isArray(to.meta.roles) && to.meta.roles.includes("admin"))
      setGuestPortal("admin");
  }
  return result;
});

router.afterEach((to) => {
  resetSample(); // pages re-register sample data when they load

  const title = to.meta && to.meta.title;
  document.title = title ? `${title} · AGMS` : "AGMS · Anubis Gym";
});

export default router;
