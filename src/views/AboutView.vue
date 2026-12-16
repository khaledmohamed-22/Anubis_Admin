<template>
  <div class="about container py-4">
    <section class="agms-panel about-hero agms-fade-up">
      <img src="../assets/Logo.jpg" alt="Anubis Gym logo" class="about-logo" />
      <div>
        <h1 class="about-title"><span class="gradient-text">AGMS</span></h1>
        <p class="about-name">{{ APP_NAME }}</p>
        <div class="d-flex gap-2 flex-wrap">
          <span class="agms-chip is-success"
            ><i class="bi bi-tag-fill"></i> Version {{ APP_VERSION }}</span
          >
          <span class="agms-chip"
            ><i class="bi bi-calendar-check"></i> Released
            {{ APP_RELEASE_DATE }}</span
          >
          <span class="agms-chip is-info"
            ><i class="bi bi-lightning-charge-fill"></i> Vue
            {{ vueVersion }}</span
          >
        </div>
      </div>
    </section>

    <GlassPanel class="mt-3" title="Project Overview" icon="bi-compass-fill">
      <p class="lead-text">
        AGMS is the administrative console for Anubis Gym. It brings members,
        coaches, subscriptions, payments, equipment and communication into one
        place, so the team can run daily operations from a single dashboard.
      </p>
      <p class="text-muted mb-0">
        The app talks to Anubis microservices for trainee, coach, plan, post,
        payment provider and specialization data. Where a service does not exist
        yet (payment history, messaging, schedule) the interface uses clearly
        labelled demo data.
      </p>
    </GlassPanel>

    <h3 class="section-title">System Capabilities</h3>
    <div class="grid cols-3">
      <div
        v-for="c in capabilities"
        :key="c.title"
        class="agms-panel is-hoverable feature"
      >
        <span class="feature-icon"><i class="bi" :class="c.icon"></i></span>
        <h5>{{ c.title }}</h5>
        <p>{{ c.text }}</p>
      </div>
    </div>

    <h3 class="section-title">Management Modules</h3>
    <div class="grid cols-4">
      <router-link
        v-for="m in modules"
        :key="m.to"
        :to="m.to"
        class="agms-panel is-hoverable module"
      >
        <i class="bi" :class="m.icon"></i>
        <strong>{{ m.label }}</strong>
        <small>{{ m.text }}</small>
      </router-link>
    </div>

    <h3 class="section-title">Technology Stack</h3>
    <div class="grid cols-4">
      <div v-for="t in stack" :key="t.name" class="agms-panel tech">
        <i class="bi" :class="t.icon"></i>
        <div>
          <strong>{{ t.name }}</strong>
          <small>{{ t.role }}</small>
        </div>
      </div>
    </div>

    <footer class="about-footer">
      <div class="footer-brand">
        <img src="../assets/Logo.jpg" alt="" />
        <strong class="gradient-text">Anubis Gym</strong>
      </div>
      <p>© {{ year }} Anubis Gym · {{ APP_SHORT }} v{{ APP_VERSION }}</p>
      <div class="footer-links">
        <router-link :to="links.home">Dashboard</router-link>
        <router-link :to="links.settings">Settings</router-link>
        <router-link :to="links.messages">Messages</router-link>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { version as vueVersion, computed } from "vue";
import { auth } from "../stores/auth";
import GlassPanel from "../components/ui/GlassPanel.vue";
import { APP_NAME, APP_SHORT, APP_VERSION, APP_RELEASE_DATE } from "../config";

const year = new Date().getFullYear();

const capabilities = [
  {
    icon: "bi-people-fill",
    title: "Member Management",
    text: "Browse trainees and coaches, view profiles, and track subscription status.",
  },
  {
    icon: "bi-gem",
    title: "Subscriptions & Plans",
    text: "Create, edit and discount plans, and see who is on each one.",
  },
  {
    icon: "bi-credit-card-2-front",
    title: "Payments & Activation",
    text: "Manage payment providers and review payment proofs to activate members.",
  },
  {
    icon: "bi-boxes",
    title: "Equipment Tracking",
    text: "Log equipment, quantities and condition, and spot items needing repair.",
  },
  {
    icon: "bi-megaphone-fill",
    title: "Content & Alerts",
    text: "Publish posts and events and broadcast alerts to the community.",
  },
  {
    icon: "bi-speedometer2",
    title: "Live Analytics",
    text: "Dashboard KPIs, growth and distribution charts built from live service data.",
  },
];

const isMember = computed(() => auth.inMemberPortal);
const links = computed(() =>
  isMember.value
    ? {
        home: "/member/dashboard",
        settings: "/member/settings",
        messages: "/member/messages",
      }
    : { home: "/home", settings: "/settings", messages: "/chats" }
);

const adminModules = [
  {
    icon: "bi-speedometer2",
    label: "Dashboard",
    text: "KPIs and activity",
    to: "/home",
  },
  {
    icon: "bi-people-fill",
    label: "Members",
    text: "Trainees & coaches",
    to: "/members",
  },
  {
    icon: "bi-stars",
    label: "Specializations",
    text: "Coach expertise",
    to: "/specializations",
  },
  {
    icon: "bi-card-list",
    label: "Plans",
    text: "Subscription plans",
    to: "/showplans",
  },
  {
    icon: "bi-wallet2",
    label: "Payments",
    text: "Payment methods",
    to: "/payment",
  },
  {
    icon: "bi-person-check-fill",
    label: "Activation",
    text: "Approve members",
    to: "/activate",
  },
  { icon: "bi-boxes", label: "Equipment", text: "Inventory", to: "/inventory" },
  {
    icon: "bi-megaphone-fill",
    label: "Posts & Events",
    text: "Announcements",
    to: "/posts",
  },
  {
    icon: "bi-bell-fill",
    label: "Notifications",
    text: "Alerts",
    to: "/notifications",
  },
  {
    icon: "bi-chat-left-text-fill",
    label: "Messages",
    text: "Conversations",
    to: "/chats",
  },
  {
    icon: "bi-gear-fill",
    label: "Settings",
    text: "Preferences",
    to: "/settings",
  },
  {
    icon: "bi-gem",
    label: "Subscriptions",
    text: "Plans overview",
    to: "/subscription",
  },
];

const memberModules = [
  {
    icon: "bi-speedometer2",
    label: "Dashboard",
    text: "Your overview",
    to: "/member/dashboard",
  },
  {
    icon: "bi-card-checklist",
    label: "Application",
    text: "Status & feedback",
    to: "/member/application-status",
  },
  {
    icon: "bi-folder2-open",
    label: "Documents",
    text: "Your uploads",
    to: "/member/documents",
  },
  {
    icon: "bi-person-vcard",
    label: "Membership",
    text: "Your membership",
    to: "/member/membership",
  },
  {
    icon: "bi-card-list",
    label: "Plans",
    text: "Subscription plans",
    to: "/member/plans",
  },
  {
    icon: "bi-person-arms-up",
    label: "Coaches",
    text: "Meet the team",
    to: "/member/coaches",
  },
  {
    icon: "bi-megaphone-fill",
    label: "Events",
    text: "News & events",
    to: "/member/events",
  },
  {
    icon: "bi-chat-left-text-fill",
    label: "Messages",
    text: "Contact the gym",
    to: "/member/messages",
  },
];
const modules = computed(() => (isMember.value ? memberModules : adminModules));

const stack = [
  {
    icon: "bi-lightning-charge-fill",
    name: "Vue 3",
    role: "Composition API · Single-file components",
  },
  {
    icon: "bi-signpost-split-fill",
    name: "Vue Router 4",
    role: "Hash routing and session guards",
  },
  {
    icon: "bi-bootstrap-fill",
    name: "Bootstrap 5",
    role: "Grid, utilities and base components",
  },
  { icon: "bi-emoji-sunglasses", name: "Bootstrap Icons", role: "Iconography" },
  {
    icon: "bi-arrow-left-right",
    name: "Axios / Fetch",
    role: "REST calls to Anubis services",
  },
  {
    icon: "bi-bar-chart-line-fill",
    name: "Custom SVG charts",
    role: "Lightweight, dependency-free",
  },
  {
    icon: "bi-hdd-network-fill",
    name: "Anubis microservices",
    role: "Trainees, coaches, plans, posts, payments",
  },
  { icon: "bi-fonts", name: "Montserrat", role: "Typography" },
];
</script>

<style scoped>
.about {
  max-width: 1150px;
}
.about-hero {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  padding: 2rem;
  flex-wrap: wrap;
  background: linear-gradient(
    135deg,
    rgba(255, 65, 108, 0.15),
    rgba(255, 255, 255, 0.04) 60%
  );
}
.about-logo {
  width: 110px;
  height: 110px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid var(--agms-accent-1);
  box-shadow: 0 0 35px rgba(var(--agms-accent-rgb), 0.45);
}
.about-title {
  font-size: clamp(2.4rem, 6vw, 3.6rem);
  font-weight: 900;
  margin: 0;
  line-height: 1;
}
.about-name {
  color: var(--agms-text-dim);
  margin: 0.4rem 0 0.8rem;
  font-size: 1.05rem;
}
.lead-text {
  font-size: 1.02rem;
  color: var(--agms-text);
}
.section-title {
  font-size: 1.2rem;
  font-weight: 700;
  margin: 2rem 0 1rem;
}
.grid {
  display: grid;
  gap: 1rem;
}
.cols-3 {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
.cols-4 {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}
.feature {
  padding: 1.4rem;
}
.feature h5 {
  font-size: 1rem;
  font-weight: 700;
}
.feature p {
  margin: 0;
  color: var(--agms-text-muted);
  font-size: 0.88rem;
}
.feature-icon {
  width: 46px;
  height: 46px;
  border-radius: 14px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 1.3rem;
  margin-bottom: 0.8rem;
  background: var(--agms-gradient-diag);
  box-shadow: 0 6px 16px rgba(var(--agms-accent-rgb), 0.35);
}
.module {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  padding: 1.1rem;
  text-decoration: none;
  color: var(--agms-text);
}
.module .bi {
  font-size: 1.4rem;
  color: var(--agms-accent-1);
  margin-bottom: 0.3rem;
}
.module small {
  color: var(--agms-text-muted);
}
.tech {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  padding: 1rem;
}
.tech .bi {
  font-size: 1.5rem;
  color: var(--agms-accent-1);
}
.tech div {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.tech small {
  color: var(--agms-text-muted);
  font-size: 0.74rem;
}
.about-footer {
  margin-top: 2.5rem;
  padding: 1.5rem 0 0.5rem;
  border-top: 1px solid var(--agms-border);
  text-align: center;
  color: var(--agms-text-muted);
  font-size: 0.85rem;
}
.footer-brand {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  margin-bottom: 0.4rem;
}
.footer-brand img {
  width: 30px;
  height: 30px;
  border-radius: 50%;
}
.footer-links {
  display: flex;
  justify-content: center;
  gap: 1.2rem;
  flex-wrap: wrap;
}
.footer-links a {
  color: #ff8aa3;
  text-decoration: none;
}
.footer-links a:hover {
  color: #fff;
  text-decoration: underline;
}
@media (max-width: 991.98px) {
  .cols-3 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .cols-4 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 575.98px) {
  .cols-3,
  .cols-4 {
    grid-template-columns: minmax(0, 1fr);
  }
  .about-hero {
    padding: 1.4rem;
  }
}
</style>
