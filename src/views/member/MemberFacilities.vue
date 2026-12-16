<template>
  <div class="container-fluid fac-page">
    <PageHeader
      title="Gym Features"
      icon="bi-building-fill"
      subtitle="What you'll find at Anubis Gym."
    />

    <div class="row g-3 mb-4">
      <div v-for="f in highlights" :key="f.title" class="col-md-6 col-xl-3">
        <article class="agms-panel highlight h-100 is-hoverable">
          <span class="h-icon"><i class="bi" :class="f.icon"></i></span>
          <h6 class="fw-bold">{{ f.title }}</h6>
          <p class="small text-white-50 mb-0">{{ f.text }}</p>
        </article>
      </div>
    </div>

    <GlassPanel
      title="Equipment areas"
      icon="bi-boxes"
      subtitle="A summary by category. Detailed inventory is managed by the gym."
    >
      <div v-if="!areas.length">
        <EmptyState
          icon="bi-boxes"
          title="Equipment list not available"
          message="The gym hasn't shared an equipment summary here yet. Ask the team about specific machines through Messages."
        >
          <router-link to="/member/messages" class="agms-btn agms-btn-sm"
            >Ask the gym</router-link
          >
        </EmptyState>
      </div>
      <div v-else class="row g-3">
        <div v-for="a in areas" :key="a.name" class="col-6 col-md-4 col-xl-3">
          <div class="area">
            <strong>{{ a.name }}</strong>
            <small class="text-white-50"
              >{{ a.types }} type{{ a.types === 1 ? "" : "s" }} of
              equipment</small
            >
          </div>
        </div>
      </div>
    </GlassPanel>
  </div>
</template>

<script setup>
import { computed } from "vue";
import PageHeader from "../../components/ui/PageHeader.vue";
import GlassPanel from "../../components/ui/GlassPanel.vue";
import EmptyState from "../../components/ui/EmptyState.vue";
import { readJSON } from "../../utils/storage";
import { STORAGE_KEYS } from "../../config";

// General highlights (same promise as the public website).
const highlights = [
  {
    icon: "bi-boxes",
    title: "Premium equipment",
    text: "Cardio, strength and free-weight areas for every workout.",
  },
  {
    icon: "bi-star-fill",
    title: "Expert coaches",
    text: "Certified coaches specialised in different disciplines.",
  },
  {
    icon: "bi-shield-lock-fill",
    title: "Secure access",
    text: "Member access to the gym with safety and care.",
  },
  {
    icon: "bi-people-fill",
    title: "A real community",
    text: "Classes, events and a friendly training atmosphere.",
  },
];

// The equipment summary comes from the inventory kept by the gym. Only the
// category names and the number of equipment types are shown, never quantities,
// condition or repair details.
const areas = computed(() => {
  const items = readJSON(STORAGE_KEYS.inventory, []);
  const byCategory = new Map();
  (Array.isArray(items) ? items : []).forEach((i) => {
    if (!i || !i.category || i.condition === "Needs Repair") return;
    byCategory.set(i.category, (byCategory.get(i.category) || 0) + 1);
  });
  return [...byCategory.entries()].map(([name, types]) => ({ name, types }));
});
</script>

<style scoped>
.fac-page {
  padding-bottom: 2rem;
}
.highlight {
  padding: 1.2rem;
}
.h-icon {
  width: 46px;
  height: 46px;
  border-radius: 14px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 1.4rem;
  background: var(--agms-gradient-diag);
  margin-bottom: 0.7rem;
}
.area {
  padding: 0.8rem 1rem;
  border-radius: var(--agms-radius-sm);
  background: var(--agms-surface);
  border: 1px solid var(--agms-border);
  display: flex;
  flex-direction: column;
}
</style>
