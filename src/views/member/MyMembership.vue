<template>
  <div class="container-fluid ms-page">
    <PageHeader
      title="My Membership"
      icon="bi-credit-card-2-front-fill"
      subtitle="Your subscription, its dates and your history with the gym."
    />

    <div v-if="loading" class="row g-3">
      <div class="col-12 col-lg-7"><SkeletonBlock height="14rem" /></div>
      <div class="col-12 col-lg-5"><SkeletonBlock height="14rem" /></div>
    </div>
    <EmptyState
      v-else-if="error"
      icon="bi-wifi-off"
      title="Membership could not be loaded"
      :message="error"
    >
      <button type="button" class="agms-btn" @click="reload">Retry</button>
    </EmptyState>

    <div v-else class="row g-3">
      <div class="col-12 col-lg-7 d-grid gap-3 align-content-start">
        <GlassPanel
          v-if="membership"
          title="Current subscription"
          icon="bi-gem"
        >
          <div
            class="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3"
          >
            <div>
              <h4 class="fw-bold m-0">{{ membership.planName }}</h4>
              <small class="text-white-50">
                <template v-if="membership.price"
                  >{{ membership.price }} {{ membership.currency }} · </template
                >{{ membership.durationDays }} days
              </small>
            </div>
            <StatusBadge kind="membership" :status="membership.status" />
          </div>
          <div class="dates">
            <div>
              <small>Start</small
              ><strong>{{ formatDate(membership.startDate) }}</strong>
            </div>
            <div>
              <small>Expires</small
              ><strong>{{ formatDate(membership.endDate) }}</strong>
            </div>
            <div>
              <small>Remaining</small>
              <strong>{{
                remainingDays > 0 ? remainingDays + " days" : "Expired"
              }}</strong>
            </div>
          </div>
          <div
            class="progress bar-wrap"
            role="progressbar"
            :aria-valuenow="usedPercent"
            aria-valuemin="0"
            aria-valuemax="100"
          >
            <div
              class="progress-bar"
              :style="{ width: usedPercent + '%' }"
            ></div>
          </div>
          <p
            v-if="membership.status === 'expired'"
            class="small text-warning mt-3 mb-0"
          >
            Your membership has expired. Ask about a plan below to renew.
          </p>
        </GlassPanel>

        <GlassPanel v-else>
          <EmptyState
            icon="bi-credit-card-2-front"
            title="No membership recorded yet"
            message="Your application is approved, but no subscription has been activated for you. Browse the plans and ask the gym to set one up."
          >
            <router-link to="/member/plans" class="agms-btn agms-btn-sm"
              >Browse plans</router-link
            >
          </EmptyState>
        </GlassPanel>

        <GlassPanel title="Payment information" icon="bi-receipt">
          <p class="small text-white-50 mb-0">
            Payment details and receipts are managed by the gym and aren't
            available online yet. For payment questions,
            <router-link to="/member/support">contact support</router-link>.
          </p>
        </GlassPanel>
      </div>

      <div class="col-12 col-lg-5 d-grid gap-3 align-content-start">
        <GlassPanel title="History" icon="bi-clock-history">
          <EmptyState
            v-if="!events.length"
            icon="bi-clock"
            title="No history yet"
            message="Subscription inquiries and activations will be listed here."
          />
          <ul v-else class="events">
            <li v-for="e in events" :key="e.id">
              <span class="dot" :class="e.type"></span>
              <div>
                <strong
                  >{{
                    e.type === "activated"
                      ? "Membership activated"
                      : "Subscription inquiry"
                  }}: {{ e.planName }}</strong
                >
                <small class="d-block text-white-50">{{
                  formatDateTime(e.at)
                }}</small>
                <small v-if="e.note" class="d-block">{{ e.note }}</small>
              </div>
            </li>
          </ul>
        </GlassPanel>

        <GlassPanel title="Available plans" icon="bi-collection-fill">
          <div v-if="plans.loading.value"><SkeletonBlock height="5rem" /></div>
          <p v-else-if="plans.error.value" class="small text-white-50 mb-0">
            {{ plans.error.value }}
          </p>
          <ul v-else class="plan-list">
            <li v-for="p in plans.items.value.slice(0, 4)" :key="p._id">
              <span class="fw-semibold">{{ p.name }}</span>
              <span class="text-white-50 small"
                >{{ discountedPrice(p) }} {{ p.currency }} ·
                {{ p.duration_days }}d</span
              >
            </li>
          </ul>
          <router-link
            to="/member/plans"
            class="agms-btn agms-btn-ghost agms-btn-sm mt-3"
            >Compare all plans</router-link
          >
        </GlassPanel>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from "vue";
import PageHeader from "../../components/ui/PageHeader.vue";
import GlassPanel from "../../components/ui/GlassPanel.vue";
import EmptyState from "../../components/ui/EmptyState.vue";
import SkeletonBlock from "../../components/ui/SkeletonBlock.vue";
import StatusBadge from "../../components/member/StatusBadge.vue";
import { useApiList, discountedPrice } from "../../composables/useApiList";
import { membershipService } from "../../services/member/membershipService";
import { backendRevision } from "../../stores/backendSync";
import { auth } from "../../stores/auth";
import { formatDate, formatDateTime } from "../../utils/format";

const plans = useApiList("plans");
const membership = ref(null);
const events = ref([]);
const loading = ref(true);
const error = ref("");

async function reload(quiet = false) {
  if (!quiet) loading.value = true;
  error.value = "";
  try {
    const result = await membershipService.get(auth.session.userId);
    membership.value = result.membership;
    events.value = result.events;
  } catch (e) {
    error.value = e.message || "Please try again.";
  } finally {
    loading.value = false;
  }
}

const remainingDays = computed(() =>
  membership.value
    ? Math.max(
        0,
        Math.ceil((new Date(membership.value.endDate) - Date.now()) / 86400000)
      )
    : 0
);
const usedPercent = computed(() => {
  const m = membership.value;
  if (!m) return 0;
  const total = new Date(m.endDate) - new Date(m.startDate);
  if (total <= 0) return 100;
  return Math.min(
    100,
    Math.max(
      0,
      Math.round(((Date.now() - new Date(m.startDate)) / total) * 100)
    )
  );
});

onMounted(() => reload());
watch(backendRevision, () => reload(true));
</script>

<style scoped>
.ms-page {
  padding-bottom: 2rem;
}
.dates {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(110px, 1fr));
  gap: 0.75rem;
  margin-bottom: 1rem;
}
.dates small {
  display: block;
  color: var(--agms-text-muted);
}
.bar-wrap {
  height: 8px;
  background: rgba(255, 255, 255, 0.1);
}
.bar-wrap .progress-bar {
  background: var(--agms-gradient);
}
.events,
.plan-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 0.8rem;
}
.events li {
  display: flex;
  gap: 0.7rem;
}
.dot {
  flex: 0 0 10px;
  height: 10px;
  margin-top: 0.4rem;
  border-radius: 50%;
  background: var(--agms-info);
}
.dot.activated {
  background: var(--agms-success);
}
.plan-list li {
  display: flex;
  justify-content: space-between;
  gap: 0.5rem;
  flex-wrap: wrap;
}
</style>
