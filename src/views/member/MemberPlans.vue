<template>
  <div class="container-fluid plans-page">
    <PageHeader
      title="Subscription Plans"
      icon="bi-gem"
      subtitle="Compare the gym's plans and ask about the one that suits you."
    >
      <div class="btn-group" role="group" aria-label="View mode">
        <button
          type="button"
          class="agms-btn agms-btn-sm"
          :class="{ 'agms-btn-ghost': view !== 'cards' }"
          @click="view = 'cards'"
        >
          <i class="bi bi-grid-fill"></i> Cards
        </button>
        <button
          type="button"
          class="agms-btn agms-btn-sm"
          :class="{ 'agms-btn-ghost': view !== 'compare' }"
          @click="view = 'compare'"
        >
          <i class="bi bi-table"></i> Compare
        </button>
      </div>
    </PageHeader>

    <div v-if="!auth.isApprovedMember" class="notice mb-3" role="note">
      <i class="bi bi-info-circle-fill"></i>
      {{
        auth.isGuest
          ? "Guest Demo Mode: you can browse every plan, but sending inquiries is disabled."
          : "You can browse every plan now. Subscription inquiries open once your application is approved."
      }}
    </div>

    <div class="d-flex flex-wrap gap-2 mb-3">
      <select v-model="sort" class="agms-input sort" aria-label="Sort plans">
        <option value="price">Price: low to high</option>
        <option value="duration">Duration: short to long</option>
        <option value="name">Name</option>
      </select>
    </div>

    <div v-if="loading" class="row g-3">
      <div v-for="n in 3" :key="n" class="col-md-6 col-xl-4">
        <SkeletonBlock height="22rem" />
      </div>
    </div>
    <EmptyState
      v-else-if="error"
      icon="bi-wifi-off"
      title="Plans could not be loaded"
      :message="error"
    >
      <button type="button" class="agms-btn" @click="load">Retry</button>
    </EmptyState>
    <EmptyState
      v-else-if="!sorted.length"
      icon="bi-gem"
      title="No plans available yet"
      message="The gym hasn't published any subscription plans."
    />

    <div v-else-if="view === 'cards'" class="row g-3">
      <div v-for="p in sorted" :key="p._id" class="col-md-6 col-xl-4">
        <article class="agms-panel plan h-100">
          <div class="plan-top">
            <h5 class="fw-bold m-0">{{ p.name }}</h5>
            <span v-if="p.discount_percent > 0" class="agms-chip is-success"
              >{{ p.discount_percent }}% off</span
            >
          </div>
          <div class="price">
            <span class="amount gradient-text">{{ discountedPrice(p) }}</span>
            <span class="cur">{{ p.currency }}</span>
            <s v-if="p.discount_percent > 0" class="old">{{ p.price }}</s>
          </div>
          <p class="text-white-50 small mb-2">
            <i class="bi bi-calendar-event"></i> {{ p.duration_days }} days
            <span v-if="perDay(p)">
              · about {{ perDay(p) }} {{ p.currency }}/day</span
            >
          </p>
          <ul class="features">
            <li v-for="(f, i) in (p.features || []).slice(0, 4)" :key="i">
              <i class="bi bi-check2-circle"></i> {{ f }}
            </li>
          </ul>
          <div class="d-flex gap-2 mt-auto pt-3 flex-wrap">
            <button
              type="button"
              class="agms-btn agms-btn-ghost agms-btn-sm"
              @click="detail = p"
            >
              Details
            </button>
            <button
              type="button"
              class="agms-btn agms-btn-sm"
              :disabled="!auth.isApprovedMember || busy === p._id"
              @click="ask(p)"
            >
              <span
                v-if="busy === p._id"
                class="spinner-border spinner-border-sm me-1"
                aria-hidden="true"
              ></span>
              Ask about this plan
            </button>
          </div>
        </article>
      </div>
    </div>

    <GlassPanel v-else flush>
      <div class="table-responsive">
        <table class="table table-dark align-middle compare">
          <thead>
            <tr>
              <th>Plan</th>
              <th>Price</th>
              <th>Discount</th>
              <th>Duration</th>
              <th>Per day</th>
              <th>Features</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in sorted" :key="p._id">
              <td class="fw-semibold">{{ p.name }}</td>
              <td>{{ discountedPrice(p) }} {{ p.currency }}</td>
              <td>
                {{ p.discount_percent > 0 ? p.discount_percent + "%" : "—" }}
              </td>
              <td>{{ p.duration_days }} days</td>
              <td>{{ perDay(p) || "—" }}</td>
              <td class="small">{{ (p.features || []).length }} included</td>
            </tr>
          </tbody>
        </table>
      </div>
    </GlassPanel>

    <transition name="modal-fx">
      <div
        v-if="detail"
        class="agms-modal-backdrop"
        @mousedown.self="detail = null"
      >
        <div
          class="agms-modal plan-modal"
          role="dialog"
          aria-modal="true"
          :aria-label="detail.name"
        >
          <div class="d-flex justify-content-between align-items-center mb-2">
            <h5 class="m-0 fw-bold">{{ detail.name }}</h5>
            <button
              type="button"
              class="btn-close btn-close-white"
              aria-label="Close"
              @click="detail = null"
            ></button>
          </div>
          <div class="price mb-1">
            <span class="amount gradient-text">{{
              discountedPrice(detail)
            }}</span>
            <span class="cur">{{ detail.currency }}</span>
            <s v-if="detail.discount_percent > 0" class="old">{{
              detail.price
            }}</s>
          </div>
          <p class="text-white-50 small">
            {{ detail.duration_days }} days
            <span v-if="detail.discount_percent > 0"
              >· {{ detail.discount_percent }}% discount applied</span
            >
          </p>
          <h6 class="fw-bold">What's included</h6>
          <ul class="features" v-if="(detail.features || []).length">
            <li v-for="(f, i) in detail.features" :key="i">
              <i class="bi bi-check2-circle"></i> {{ f }}
            </li>
          </ul>
          <p v-else class="text-white-50 small">
            The gym hasn't listed features for this plan.
          </p>
          <button
            type="button"
            class="agms-btn w-100 mt-2"
            :disabled="!auth.isApprovedMember || busy === detail._id"
            @click="ask(detail)"
          >
            Ask about this plan
          </button>
          <small v-if="!auth.isApprovedMember" class="agms-hint d-block mt-2">{{
            auth.isGuest
              ? "Disabled in Guest Demo Mode."
              : "Available after your application is approved."
          }}</small>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import { useRouter } from "vue-router";
import PageHeader from "../../components/ui/PageHeader.vue";
import GlassPanel from "../../components/ui/GlassPanel.vue";
import EmptyState from "../../components/ui/EmptyState.vue";
import SkeletonBlock from "../../components/ui/SkeletonBlock.vue";
import { useApiList, discountedPrice } from "../../composables/useApiList";
import { membershipService } from "../../services/member/membershipService";
import { auth } from "../../stores/auth";
import { confirmDialog } from "../../stores/confirm";
import { toast } from "../../stores/toast";

const router = useRouter();
const { items, loading, error, load } = useApiList("plans");
const view = ref("cards");
const sort = ref("price");
const detail = ref(null);
const busy = ref("");

const sorted = computed(() => {
  const list = [...items.value];
  if (sort.value === "price")
    list.sort((a, b) => discountedPrice(a) - discountedPrice(b));
  else if (sort.value === "duration")
    list.sort((a, b) => a.duration_days - b.duration_days);
  else list.sort((a, b) => String(a.name).localeCompare(String(b.name)));
  return list;
});

const perDay = (p) =>
  p.duration_days > 0
    ? Math.round((discountedPrice(p) / p.duration_days) * 100) / 100
    : 0;

async function ask(plan) {
  if (!auth.isApprovedMember) return;
  const ok = await confirmDialog({
    title: "Send a subscription inquiry?",
    message: `We'll message the gym that you're interested in "${plan.name}". This is an inquiry, not a payment or an activation.`,
    confirmText: "Send inquiry",
    variant: "primary",
    icon: "bi-send-fill",
  });
  if (!ok) return;
  busy.value = plan._id;
  try {
    await membershipService.requestPlan({
      planId: plan._id,
      planName: plan.name,
    });
    detail.value = null;
    toast.success("Inquiry sent. The gym will reply in your messages.");
    router.push("/member/messages");
  } catch (e) {
    toast.error(e.message || "The inquiry could not be sent.");
  } finally {
    busy.value = "";
  }
}
</script>

<style scoped>
.plans-page {
  padding-bottom: 2rem;
}
.notice {
  padding: 0.7rem 1rem;
  border-radius: var(--agms-radius-sm);
  background: rgba(56, 189, 248, 0.1);
  border: 1px solid rgba(56, 189, 248, 0.35);
  font-size: 0.9rem;
  display: flex;
  gap: 0.6rem;
}
.sort {
  max-width: 230px;
}
.plan {
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
}
.plan-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
}
.price {
  display: flex;
  align-items: baseline;
  gap: 0.4rem;
  flex-wrap: wrap;
}
.amount {
  font-size: 2.1rem;
  font-weight: 800;
}
.cur {
  color: var(--agms-text-dim);
  font-weight: 600;
}
.old {
  color: var(--agms-text-muted);
  font-size: 0.9rem;
}
.features {
  list-style: none;
  padding: 0;
  margin: 0;
  font-size: 0.88rem;
  display: grid;
  gap: 0.35rem;
}
.features i {
  color: var(--agms-success);
  margin-right: 0.35rem;
}
.plan-modal {
  max-width: 460px;
  padding: 1.5rem;
}
.compare {
  --bs-table-bg: transparent;
  margin: 0;
}
</style>
