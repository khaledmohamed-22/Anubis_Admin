<template>
  <div class="dashboard container-fluid py-4 px-3 px-lg-4">
    <!-- Welcome / filters -->
    <section class="agms-panel hero agms-fade-up">
      <div class="hero-text">
        <p class="hero-date">
          <i class="bi bi-calendar3 me-2"></i>{{ fullDate }}
        </p>
        <h1 class="hero-title">
          {{ greetingText }}, <span class="gradient-text">{{ firstName }}</span>
        </h1>
        <p class="hero-sub">
          <span
            class="agms-chip"
            :class="isGuest ? 'is-warning' : 'is-success'"
          >
            <i
              class="bi"
              :class="isGuest ? 'bi-eye-fill' : 'bi-shield-check'"
            ></i>
            {{ roleLabel }}
          </span>
          <span
            class="agms-chip"
            :class="sourcesChipClass"
            :title="sourcesTitle"
          >
            <i class="bi bi-hdd-network"></i> {{ okCount }}/{{
              sourceKeys.length
            }}
            live data sources
          </span>
        </p>
      </div>
      <div class="hero-controls">
        <div class="range-switch" role="group" aria-label="Chart range">
          <button
            v-for="r in ranges"
            :key="r.value"
            type="button"
            :class="{ active: range === r.value }"
            @click="range = r.value"
          >
            {{ r.label }}
          </button>
        </div>
        <button
          type="button"
          class="agms-btn agms-btn-ghost agms-btn-sm"
          :disabled="loading"
          @click="load"
        >
          <i
            class="bi bi-arrow-clockwise"
            :class="{ 'agms-spin': loading }"
          ></i>
          {{ loading ? "Loading…" : "Refresh" }}
        </button>
        <span v-if="updatedAt" class="updated">Updated {{ updatedAt }}</span>
      </div>
    </section>

    <div
      v-if="!loading && failedSources.length"
      class="agms-panel source-alert"
      role="alert"
    >
      <i class="bi bi-exclamation-triangle-fill"></i>
      <span>
        Could not reach: <strong>{{ failedSources.join(", ") }}</strong
        >. Related figures show zero or demo values until the service responds.
      </span>
      <button type="button" class="agms-btn agms-btn-sm" @click="load">
        Retry
      </button>
    </div>

    <!-- Quick actions -->
    <section class="quick-actions agms-fade-up">
      <router-link
        v-for="a in quickActions"
        :key="a.to"
        :to="a.to"
        class="quick-btn"
      >
        <i class="bi" :class="a.icon"></i><span>{{ a.label }}</span>
        <span v-if="a.badge && a.badge.value" class="quick-badge">{{
          a.badge.value
        }}</span>
      </router-link>
    </section>

    <!-- Stats -->
    <section class="stat-grid">
      <StatCard
        label="Total Members"
        icon="bi-people-fill"
        :value="members.total"
        :loading="loading"
        to="/members/trainees"
        hint="Registered trainees"
      />
      <StatCard
        label="Active Members"
        icon="bi-person-check-fill"
        tone="success"
        :value="members.active"
        :loading="loading"
        :hint="activePercent + '% of all members'"
        to="/members/trainees"
      />
      <StatCard
        label="Total Coaches"
        icon="bi-award-fill"
        tone="info"
        :value="coaches.total"
        :loading="loading"
        :hint="coaches.verified + ' verified'"
        to="/members/coaches"
      />
      <StatCard
        label="Monthly Revenue"
        icon="bi-cash-stack"
        tone="warning"
        :value="revenue.amount"
        suffix="EGP"
        :loading="loading"
        :demo="revenue.demo"
        :hint="
          revenue.demo
            ? 'No payments API — sample figure'
            : 'Estimated from active plans'
        "
      />
      <StatCard
        label="Active Subscriptions"
        icon="bi-gem"
        :value="members.withPlan"
        :loading="loading"
        :hint="plansCount + ' plans available'"
        to="/showplans"
      />
      <StatCard
        label="Pending Requests"
        icon="bi-hourglass-split"
        tone="warning"
        :value="pendingRequests.length"
        demo
        demo-hint="Activation requests are sample data stored in this browser."
        hint="Awaiting activation"
        to="/activate"
      />
    </section>

    <!-- Analytics -->
    <section class="dash-grid mt-3">
      <GlassPanel
        class="s-8"
        title="Membership Growth"
        icon="bi-graph-up-arrow"
        :demo="growth.demo"
        :subtitle="
          growth.demo
            ? 'Sample trend — API has no registration dates'
            : 'Total members at the end of each month'
        "
      >
        <SkeletonBlock v-if="loading" height="260px" radius="14px" />
        <LineChart
          v-else
          :key="'g' + range + growth.demo"
          :labels="growth.labels"
          :series="[{ name: 'Members', values: growth.values }]"
          aria-label="Membership growth by month"
        />
      </GlassPanel>

      <GlassPanel
        class="s-4"
        title="Subscription Distribution"
        icon="bi-pie-chart-fill"
        subtitle="Members by plan"
      >
        <SkeletonBlock v-if="loading" height="220px" radius="14px" />
        <EmptyState
          v-else-if="!distribution.length"
          icon="bi-pie-chart"
          title="No members yet"
          message="Plan distribution appears once trainees exist."
        />
        <DonutChart
          v-else
          :items="distribution"
          total-label="Members"
          aria-label="Members by subscription plan"
        />
      </GlassPanel>

      <GlassPanel
        class="s-8"
        title="Monthly Revenue"
        icon="bi-bar-chart-fill"
        demo
        subtitle="Sample data — connect a payments API for live revenue (EGP)"
      >
        <BarChart
          :key="'r' + range"
          :labels="revenueSeries.labels"
          :values="revenueSeries.values"
          series-name="Revenue (EGP)"
          :formatter="money"
          aria-label="Monthly revenue"
        />
      </GlassPanel>

      <GlassPanel
        class="s-4"
        title="Member Activity"
        icon="bi-activity"
        subtitle="Attended days per member"
      >
        <SkeletonBlock v-if="loading" height="220px" radius="14px" />
        <EmptyState
          v-else-if="!members.total"
          icon="bi-activity"
          title="No activity data"
        />
        <template v-else>
          <HBarList :items="activity" suffix=" members" />
          <div v-if="effort.length" class="effort">
            <span class="agms-label">Effort level</span>
            <span v-for="e in effort" :key="e.label" class="agms-chip me-1"
              >{{ e.label }} · {{ e.value }}</span
            >
          </div>
        </template>
      </GlassPanel>
    </section>

    <!-- Management overview -->
    <section class="dash-grid mt-3">
      <GlassPanel
        class="s-4"
        title="Recent Registrations"
        icon="bi-person-plus-fill"
      >
        <template #actions
          ><router-link to="/members/trainees" class="panel-link"
            >View all</router-link
          ></template
        >
        <div v-if="loading" class="d-grid gap-2">
          <SkeletonBlock v-for="n in 4" :key="n" height="44px" radius="12px" />
        </div>
        <EmptyState
          v-else-if="!registrations.length"
          icon="bi-person-plus"
          title="No registrations"
        />
        <ul v-else class="row-list">
          <li v-for="r in registrations" :key="r.id">
            <img
              :src="r.image || avatarFor(r.name)"
              alt=""
              class="row-avatar"
              @error="fallbackImg($event, r.name)"
            />
            <div class="row-main">
              <strong>{{ r.name }}</strong
              ><small>{{ r.plan }}</small>
            </div>
            <small class="row-time">{{ r.date ? timeAgo(r.date) : "" }}</small>
          </li>
        </ul>
      </GlassPanel>

      <GlassPanel
        class="s-4"
        title="Pending Requests"
        icon="bi-hourglass-split"
        demo
      >
        <template #actions
          ><router-link to="/activate" class="panel-link"
            >Review</router-link
          ></template
        >
        <EmptyState
          v-if="!pendingRequests.length"
          icon="bi-check2-circle"
          title="All caught up"
          message="No activation requests are waiting."
        />
        <ul v-else class="row-list">
          <li v-for="r in pendingRequests.slice(0, 5)" :key="r.payment._id">
            <img :src="avatarFor(traineeName(r))" alt="" class="row-avatar" />
            <div class="row-main">
              <strong>{{ traineeName(r) }}</strong
              ><small
                >{{ money(r.payment.amount) }} ·
                {{ timeAgo(r.payment.createdAt) }}</small
              >
            </div>
            <span class="agms-chip is-warning">Pending</span>
          </li>
        </ul>
      </GlassPanel>

      <GlassPanel
        class="s-4"
        title="Recent Payments"
        icon="bi-credit-card-2-front-fill"
        demo
      >
        <template #actions
          ><router-link to="/payment" class="panel-link"
            >Methods</router-link
          ></template
        >
        <ul class="row-list">
          <li v-for="r in recentPayments" :key="r.payment._id">
            <span class="row-icon is-ok"><i class="bi bi-check-lg"></i></span>
            <div class="row-main">
              <strong>{{ traineeName(r) }}</strong
              ><small>{{ timeAgo(r.payment.paid_at) }}</small>
            </div>
            <strong class="row-amount">{{ money(r.payment.amount) }}</strong>
          </li>
        </ul>
      </GlassPanel>

      <GlassPanel
        class="s-4"
        title="Upcoming Sessions"
        icon="bi-calendar-event-fill"
        demo
      >
        <template #actions
          ><router-link to="/posts" class="panel-link"
            >Events</router-link
          ></template
        >
        <ul class="row-list">
          <li v-for="s in sessions" :key="s.id">
            <span class="row-icon"
              ><i class="bi bi-lightning-charge-fill"></i
            ></span>
            <div class="row-main">
              <strong>{{ s.title }}</strong
              ><small>{{ s.coach }} · {{ s.spots }}</small>
            </div>
            <small class="row-time">{{ whenLabel(s.at) }}</small>
          </li>
        </ul>
      </GlassPanel>

      <GlassPanel class="s-4" title="Equipment Status" icon="bi-boxes">
        <template #actions
          ><router-link to="/inventory" class="panel-link"
            >Inventory</router-link
          ></template
        >
        <EmptyState
          v-if="!inventory.types"
          icon="bi-boxes"
          title="No equipment logged"
          message="Add items to track their condition."
        >
          <router-link to="/inventory" class="agms-btn agms-btn-sm"
            >Open inventory</router-link
          >
        </EmptyState>
        <template v-else>
          <p class="inv-total">
            <strong>{{ inventory.totalQty }}</strong> units across
            <strong>{{ inventory.types }}</strong> equipment types
          </p>
          <HBarList :items="inventoryBars" :max="inventory.totalQty" />
          <p v-if="inventory.needsRepair.length" class="inv-warn">
            <i class="bi bi-wrench-adjustable-circle-fill"></i>
            Needs repair:
            {{ inventory.needsRepair.map((i) => i.name).join(", ") }}
          </p>
        </template>
      </GlassPanel>

      <GlassPanel class="s-4" title="System Notifications" icon="bi-bell-fill">
        <template #actions
          ><router-link to="/notifications" class="panel-link"
            >All</router-link
          ></template
        >
        <EmptyState
          v-if="!notices.length"
          icon="bi-bell-slash"
          title="No notifications"
        />
        <ul v-else class="row-list">
          <li v-for="n in notices" :key="n.id">
            <span class="row-icon" :class="'tone-' + n.tone"
              ><i class="bi" :class="n.icon"></i
            ></span>
            <div class="row-main">
              <strong>{{ n.text }}</strong
              ><small v-if="n.sub">{{ n.sub }}</small>
            </div>
            <DemoBadge v-if="n.demo" label="Demo" />
          </li>
        </ul>
      </GlassPanel>

      <GlassPanel
        class="s-12"
        title="Recent Activity"
        icon="bi-clock-history"
        subtitle="Live items come from the backend or this browser; demo items are labelled"
      >
        <EmptyState
          v-if="!timeline.length"
          icon="bi-clock-history"
          title="No activity yet"
        />
        <ol v-else class="timeline">
          <li v-for="e in timeline" :key="e.id" :class="'tone-' + e.tone">
            <span class="tl-dot"><i class="bi" :class="e.icon"></i></span>
            <div class="tl-body">
              <span>{{ e.text }}</span>
              <small>{{ timeAgo(e.at) }}</small>
            </div>
            <DemoBadge v-if="e.demo" label="Demo" />
          </li>
        </ol>
      </GlassPanel>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import StatCard from "../components/ui/StatCard.vue";
import GlassPanel from "../components/ui/GlassPanel.vue";
import EmptyState from "../components/ui/EmptyState.vue";
import SkeletonBlock from "../components/ui/SkeletonBlock.vue";
import DemoBadge from "../components/ui/DemoBadge.vue";
import LineChart from "../components/charts/LineChart.vue";
import BarChart from "../components/charts/BarChart.vue";
import DonutChart from "../components/charts/DonutChart.vue";
import HBarList from "../components/charts/HBarList.vue";
import { useCurrentUser } from "../composables/useCurrentUser";
import { loadDashboardSources } from "../services/dashboardApi";
import { activation, pendingRequests } from "../stores/activation";
import { alertsState } from "../stores/alerts";
import { pendingApplications } from "../stores/backendSync";
import { STORAGE_KEYS, API_SERVICES } from "../config";
import { readJSON } from "../utils/storage";
import { avatarFor } from "../utils/avatar";
import {
  formatFullDate,
  greeting,
  timeAgo,
  formatCurrency,
  formatTime,
  formatDate,
} from "../utils/format";
import {
  memberStats,
  coachStats,
  registrationsByMonth,
  planDistribution,
  activityBuckets,
  effortBreakdown,
  estimateMonthlyRevenue,
  recentRegistrations,
  inventoryStats,
} from "../utils/dashboardMetrics";
import {
  demoRevenueSeries,
  demoGrowthSeries,
  demoUpcomingSessions,
  demoSystemNotes,
} from "../data/demo";

const { firstName, roleLabel, isGuest } = useCurrentUser();

const ranges = [
  { label: "3M", value: 3 },
  { label: "6M", value: 6 },
  { label: "12M", value: 12 },
];
const range = ref(6);

const sourceKeys = [
  "trainees",
  "coaches",
  "plans",
  "posts",
  "providers",
  "specializations",
];
const loading = ref(true);
const raw = ref({
  trainees: [],
  coaches: [],
  plans: [],
  posts: [],
  providers: [],
  specializations: [],
});
const status = ref({});
const updatedAt = ref("");
const now = ref(new Date());

async function load() {
  loading.value = true;
  try {
    const result = await loadDashboardSources();
    raw.value = result.data;
    status.value = result.status;
    now.value = new Date();
    updatedAt.value = formatTime(now.value);
  } finally {
    loading.value = false;
  }
}
onMounted(load);

const fullDate = formatFullDate();
const greetingText = greeting();

const okCount = computed(
  () => sourceKeys.filter((k) => status.value[k] === "ok").length
);
const failedSources = computed(() =>
  sourceKeys
    .filter((k) => status.value[k] === "error" || status.value[k] === "sample")
    .map((k) => (API_SERVICES.find((s) => s.key === k) || { name: k }).name)
);
const sourcesChipClass = computed(() => {
  if (loading.value) return "";
  if (okCount.value === sourceKeys.length) return "is-success";
  return okCount.value === 0 ? "is-danger" : "is-warning";
});
const sourcesTitle = computed(() =>
  failedSources.value.length
    ? "Unreachable: " + failedSources.value.join(", ")
    : "All backend services responded"
);

// ---- real figures ----
const members = computed(() => memberStats(raw.value.trainees));
const coaches = computed(() => coachStats(raw.value.coaches));
const plansCount = computed(() => raw.value.plans.length);
const activePercent = computed(() =>
  members.value.total
    ? Math.round((members.value.active / members.value.total) * 100)
    : 0
);

const revenue = computed(() => {
  const est = estimateMonthlyRevenue(raw.value.trainees);
  if (est) return { amount: est.amount, demo: false };
  const series = demoRevenueSeries(12);
  return { amount: series.values[series.values.length - 1], demo: true };
});

const growth = computed(() => {
  const real = registrationsByMonth(raw.value.trainees, range.value, now.value);
  if (real.hasDates)
    return { demo: false, labels: real.labels, values: real.cumulative };
  const d = demoGrowthSeries(range.value, now.value);
  return { demo: true, labels: d.labels, values: d.values };
});
const revenueSeries = computed(() => demoRevenueSeries(range.value, now.value));
const distribution = computed(() =>
  planDistribution(raw.value.trainees, raw.value.plans)
);
const activity = computed(() => activityBuckets(raw.value.trainees));
const effort = computed(() => effortBreakdown(raw.value.trainees));
const registrations = computed(() =>
  recentRegistrations(raw.value.trainees, 5)
);

// ---- local / demo sources ----
const inventory = computed(() =>
  inventoryStats(readJSON(STORAGE_KEYS.inventory, []))
);
const inventoryBars = computed(() => {
  const colors = {
    New: "#34d399",
    Good: "#38bdf8",
    Fair: "#ffb020",
    "Needs Repair": "#ff4d5e",
  };
  return inventory.value.byCondition.map((c) => ({
    ...c,
    color: colors[c.label],
  }));
});
const recentPayments = computed(() =>
  [...activation.requests]
    .sort((a, b) => new Date(b.payment.paid_at) - new Date(a.payment.paid_at))
    .slice(0, 5)
);
const sessions = computed(() => demoUpcomingSessions(now.value));

const money = (v) => formatCurrency(v);
const traineeName = (r) => {
  const n = r.payment.trainee_data.name;
  return [n.first_name, n.last_name].filter(Boolean).join(" ");
};
const fallbackImg = (event, name) => {
  event.target.src = avatarFor(name);
};
const whenLabel = (iso) => {
  const d = new Date(iso);
  const sameDay = d.toDateString() === new Date().toDateString();
  return (
    (sameDay ? "Today " : formatDate(d, { weekday: "short" }) + " ") +
    formatTime(d)
  );
};

const notices = computed(() => {
  const list = [];
  if (inventory.value.needsRepair.length) {
    list.push({
      id: "inv",
      icon: "bi-wrench-adjustable",
      tone: "warning",
      text:
        inventory.value.needsRepair.length + " equipment item(s) need repair",
      sub: "From your equipment inventory",
    });
  }
  if (coaches.value.unverified > 0) {
    list.push({
      id: "coach",
      icon: "bi-patch-question-fill",
      tone: "info",
      text:
        coaches.value.unverified + " coach profile(s) awaiting verification",
      sub: "From the coach service",
    });
  }
  alertsState.items.slice(0, 3).forEach((a) =>
    list.push({
      id: "a" + a.id,
      icon: "bi-megaphone-fill",
      tone:
        a.type === "urgent"
          ? "danger"
          : a.type === "warning"
          ? "warning"
          : "info",
      text: a.title,
      sub: "Alert sent to members",
    })
  );
  demoSystemNotes(now.value)
    .slice(0, 1)
    .forEach((n) => list.push({ ...n, demo: true }));
  return list.slice(0, 5);
});

const timeline = computed(() => {
  const items = [];
  registrations.value.forEach((r) => {
    if (r.date)
      items.push({
        id: "reg" + r.id,
        icon: "bi-person-plus-fill",
        tone: "success",
        text: r.name + " registered",
        at: r.date,
      });
  });
  alertsState.items.slice(0, 3).forEach((a) =>
    items.push({
      id: "al" + a.id,
      icon: "bi-megaphone-fill",
      tone: "info",
      text: 'Alert sent: "' + a.title + '"',
      at: new Date(a.id).toISOString(),
    })
  );
  recentPayments.value.slice(0, 3).forEach((r) =>
    items.push({
      id: "pay" + r.payment._id,
      icon: "bi-cash-coin",
      tone: "warning",
      text: traineeName(r) + " paid " + money(r.payment.amount),
      at: r.payment.paid_at,
      demo: true,
    })
  );
  return items.sort((a, b) => new Date(b.at) - new Date(a.at)).slice(0, 8);
});

const quickActions = [
  {
    label: "Member Applications",
    icon: "bi-person-lines-fill",
    to: "/applications",
    badge: pendingApplications,
  },
  { label: "Create Plan", icon: "bi-plus-circle-fill", to: "/createplan" },
  { label: "Review Requests", icon: "bi-person-check-fill", to: "/activate" },
  { label: "New Post", icon: "bi-megaphone-fill", to: "/posts" },
  { label: "Add Equipment", icon: "bi-boxes", to: "/inventory" },
  { label: "Send Alert", icon: "bi-bell-fill", to: "/notifications" },
  { label: "Messages", icon: "bi-chat-left-text-fill", to: "/chats" },
];
</script>

<style scoped>
.dashboard {
  max-width: 1500px;
  margin: 0 auto;
}
.hero {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 1.25rem;
  flex-wrap: wrap;
  padding: 1.5rem 1.6rem;
  background: linear-gradient(
    135deg,
    rgba(255, 65, 108, 0.14),
    rgba(255, 255, 255, 0.04) 55%
  );
}
.hero-date {
  color: var(--agms-text-muted);
  font-size: 0.85rem;
  margin-bottom: 0.3rem;
}
.hero-title {
  font-size: clamp(1.5rem, 3vw, 2.2rem);
  font-weight: 700;
  margin: 0 0 0.6rem;
}
.hero-sub {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
  margin: 0;
}
.hero-controls {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  flex-wrap: wrap;
}
.range-switch {
  display: inline-flex;
  padding: 3px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.07);
  border: 1px solid var(--agms-border);
}
.range-switch button {
  border: 0;
  background: transparent;
  color: var(--agms-text-dim);
  font-weight: 600;
  font-size: 0.82rem;
  padding: 0.3rem 0.85rem;
  border-radius: 9px;
  transition: all 0.25s ease;
}
.range-switch button:hover {
  color: #fff;
}
.range-switch button.active {
  background: var(--agms-gradient);
  color: #fff;
  box-shadow: 0 3px 10px rgba(var(--agms-accent-rgb), 0.4);
}
.updated {
  font-size: 0.75rem;
  color: var(--agms-text-muted);
}
.source-alert {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
  margin-top: 1rem;
  padding: 0.7rem 1rem;
  border-color: rgba(255, 176, 32, 0.4);
  color: #ffe2a8;
  font-size: 0.88rem;
}
.source-alert .bi {
  color: var(--agms-warning);
}
.source-alert .agms-btn {
  margin-left: auto;
}
.quick-actions {
  display: flex;
  gap: 0.6rem;
  flex-wrap: wrap;
  margin: 1.1rem 0;
}
.quick-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.55rem 1rem;
  border-radius: 12px;
  background: var(--agms-surface);
  border: 1px solid var(--agms-border);
  color: var(--agms-text);
  font-size: 0.86rem;
  font-weight: 600;
  text-decoration: none;
  transition: all 0.25s var(--agms-ease);
}
.quick-btn .bi {
  color: var(--agms-accent-1);
  transition: color 0.2s ease;
}
.quick-btn {
  position: relative;
}
.quick-badge {
  position: absolute;
  top: 6px;
  right: 8px;
  min-width: 20px;
  padding: 0 6px;
  border-radius: 10px;
  font-size: 0.72rem;
  font-weight: 700;
  line-height: 20px;
  text-align: center;
  background: #ff416c;
  color: #fff;
}
.quick-btn:hover {
  background: var(--agms-gradient);
  border-color: transparent;
  color: #fff;
  transform: translateY(-3px);
  box-shadow: 0 8px 18px rgba(var(--agms-accent-rgb), 0.35);
}
.quick-btn:hover .bi {
  color: #fff;
}
.stat-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 1rem;
}
.dash-grid {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: 1.1rem;
}
.s-4 {
  grid-column: span 4;
}
.s-8 {
  grid-column: span 8;
}
.s-12 {
  grid-column: span 12;
}
@media (max-width: 1199.98px) {
  .s-4 {
    grid-column: span 6;
  }
  .s-8 {
    grid-column: span 12;
  }
}
@media (max-width: 767.98px) {
  .s-4,
  .s-8,
  .s-12 {
    grid-column: span 12;
  }
}
.panel-link {
  font-size: 0.78rem;
  font-weight: 600;
  color: #ff8aa3;
  text-decoration: none;
}
.panel-link:hover {
  color: #fff;
  text-decoration: underline;
}
.row-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}
.row-list li {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  padding: 0.5rem 0.4rem;
  border-radius: 12px;
  transition: background 0.2s ease;
}
.row-list li:hover {
  background: rgba(255, 255, 255, 0.05);
}
.row-avatar {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  object-fit: cover;
  flex: 0 0 auto;
}
.row-icon {
  width: 38px;
  height: 38px;
  border-radius: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  color: var(--agms-accent-1);
  background: rgba(var(--agms-accent-rgb), 0.12);
}
.row-icon.is-ok,
.row-icon.tone-success {
  color: var(--agms-success);
  background: rgba(46, 204, 113, 0.12);
}
.row-icon.tone-warning {
  color: var(--agms-warning);
  background: rgba(255, 176, 32, 0.12);
}
.row-icon.tone-info {
  color: var(--agms-info);
  background: rgba(56, 189, 248, 0.12);
}
.row-icon.tone-danger {
  color: var(--agms-danger);
  background: rgba(255, 77, 94, 0.12);
}
.row-main {
  display: flex;
  flex-direction: column;
  min-width: 0;
  flex: 1;
  line-height: 1.3;
}
.row-main strong {
  font-size: 0.88rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.row-main small,
.row-time {
  color: var(--agms-text-muted);
  font-size: 0.74rem;
}
.row-time {
  white-space: nowrap;
}
.row-amount {
  font-size: 0.85rem;
  white-space: nowrap;
}
.effort {
  margin-top: 1.1rem;
  padding-top: 0.9rem;
  border-top: 1px solid var(--agms-border);
}
.inv-total {
  font-size: 0.85rem;
  color: var(--agms-text-dim);
  margin-bottom: 0.9rem;
}
.inv-warn {
  margin: 0.9rem 0 0;
  font-size: 0.8rem;
  color: #ffd27a;
}
.timeline {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 0.6rem 1.5rem;
}
.timeline li {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.4rem 0;
}
.tl-dot {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  background: rgba(var(--agms-accent-rgb), 0.14);
  color: var(--agms-accent-1);
}
.tone-success .tl-dot {
  background: rgba(46, 204, 113, 0.14);
  color: var(--agms-success);
}
.tone-warning .tl-dot {
  background: rgba(255, 176, 32, 0.14);
  color: var(--agms-warning);
}
.tone-info .tl-dot {
  background: rgba(56, 189, 248, 0.14);
  color: var(--agms-info);
}
.tl-body {
  display: flex;
  flex-direction: column;
  min-width: 0;
  flex: 1;
  font-size: 0.86rem;
  line-height: 1.3;
}
.tl-body small {
  color: var(--agms-text-muted);
  font-size: 0.74rem;
}
</style>
