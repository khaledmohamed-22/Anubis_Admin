<template>
  <div class="container-fluid spec-page">
    <PageHeader
      title="Specializations"
      icon="bi-stars"
      subtitle="Training disciplines offered at Anubis Gym and the coaches who teach them."
    />

    <div v-if="loading" class="row g-3">
      <div v-for="n in 6" :key="n" class="col-md-6 col-xl-4">
        <SkeletonBlock height="15rem" />
      </div>
    </div>
    <EmptyState
      v-else-if="error"
      icon="bi-wifi-off"
      title="Specializations could not be loaded"
      :message="error"
    >
      <button type="button" class="agms-btn" @click="reload">Retry</button>
    </EmptyState>
    <EmptyState
      v-else-if="!items.length"
      icon="bi-stars"
      title="No specializations yet"
      message="They will appear here once the gym publishes them."
    />

    <div v-else class="row g-3">
      <div v-for="s in items" :key="s._id" class="col-md-6 col-xl-4">
        <article class="agms-panel spec h-100 is-hoverable">
          <div class="img-wrap">
            <img
              v-if="s.imageUrl"
              :src="s.imageUrl"
              :alt="s.name"
              loading="lazy"
              @error="(e) => (e.target.style.display = 'none')"
            />
            <i class="bi bi-stars fallback"></i>
          </div>
          <div class="p-3">
            <h5 class="fw-bold">{{ s.name }}</h5>
            <p class="small text-white-50">{{ s.description }}</p>
            <div v-if="coachesFor(s).length" class="coaches">
              <small class="text-white-50 d-block mb-1">Coaches</small>
              <span
                v-for="c in coachesFor(s)"
                :key="c._id"
                class="agms-chip me-1 mb-1"
                >{{ nameOf(c) }}</span
              >
            </div>
          </div>
        </article>
      </div>
    </div>
  </div>
</template>

<script setup>
import PageHeader from "../../components/ui/PageHeader.vue";
import EmptyState from "../../components/ui/EmptyState.vue";
import SkeletonBlock from "../../components/ui/SkeletonBlock.vue";
import { useApiList } from "../../composables/useApiList";

const { items, loading, error, load } = useApiList("specializations");
// Related coaches are optional extra data: if they fail to load the page still works.
const coaches = useApiList("coaches");

const reload = () => {
  load();
  coaches.load();
};

const nameOf = (c) =>
  [c.name && c.name.first_name, c.name && c.name.last_name]
    .filter(Boolean)
    .join(" ") || "Coach";

const coachesFor = (spec) =>
  coaches.items.value
    .filter(
      (c) =>
        String(c.specialization || "")
          .trim()
          .toLowerCase() ===
        String(spec.name || "")
          .trim()
          .toLowerCase()
    )
    .slice(0, 6);
</script>

<style scoped>
.spec-page {
  padding-bottom: 2rem;
}
.spec {
  overflow: hidden;
}
.img-wrap {
  position: relative;
  height: 160px;
  background: linear-gradient(135deg, #1b1b20, #2c3e50);
  display: flex;
  align-items: center;
  justify-content: center;
}
.img-wrap img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  z-index: 1;
}
.fallback {
  font-size: 3rem;
  color: var(--agms-accent-1);
}
</style>
