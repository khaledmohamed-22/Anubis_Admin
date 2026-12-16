<template>
  <div class="container-fluid coaches-page">
    <PageHeader
      title="Our Coaches"
      icon="bi-award-fill"
      subtitle="Meet the professionals who will help you reach your goals."
    />

    <div
      v-if="!loading && !error && items.length"
      class="d-flex flex-wrap gap-2 align-items-center mb-3"
    >
      <input
        v-model="search"
        type="search"
        class="agms-input search"
        placeholder="Search by name or specialty…"
        aria-label="Search coaches"
      />
      <label class="check"
        ><input v-model="verifiedOnly" type="checkbox" /> Verified only</label
      >
      <small class="text-white-50 ms-auto"
        >{{ visible.length }} of {{ items.length }}</small
      >
    </div>

    <div v-if="loading" class="row g-3">
      <div v-for="n in 6" :key="n" class="col-md-6 col-xl-4">
        <SkeletonBlock height="13rem" />
      </div>
    </div>
    <EmptyState
      v-else-if="error"
      icon="bi-wifi-off"
      title="Coaches could not be loaded"
      :message="error"
    >
      <button type="button" class="agms-btn" @click="load">Retry</button>
    </EmptyState>
    <EmptyState
      v-else-if="!items.length"
      icon="bi-people"
      title="No coaches yet"
      message="Coach profiles will appear here once the gym adds them."
    />
    <EmptyState
      v-else-if="!visible.length"
      icon="bi-search"
      title="No coaches match your search"
      message="Try a different name or specialty."
    />

    <div v-else class="row g-3">
      <div v-for="c in visible" :key="c._id" class="col-md-6 col-xl-4">
        <article class="agms-panel coach h-100 is-hoverable">
          <img
            :src="c.profile_Image || avatarFor(nameOf(c), 160)"
            :alt="nameOf(c)"
            class="photo"
            loading="lazy"
            @error="(e) => (e.target.src = avatarFor(nameOf(c), 160))"
          />
          <div class="body">
            <h5 class="fw-bold mb-1">{{ nameOf(c) }}</h5>
            <div class="mb-2">
              <span class="agms-chip is-info"
                ><i class="bi bi-stars"></i>
                {{ c.specialization || "General fitness" }}</span
              >
              <span v-if="c.is_verified" class="agms-chip is-success ms-1"
                ><i class="bi bi-patch-check-fill"></i> Verified</span
              >
            </div>
            <ul class="facts">
              <li v-if="c.experience_years">
                <i class="bi bi-calendar-check"></i>
                {{ c.experience_years }} years of experience
              </li>
              <li v-if="c.gender || c.age">
                <i class="bi bi-person"></i>
                {{
                  [c.gender, c.age ? "Age " + c.age : ""]
                    .filter(Boolean)
                    .join(" · ")
                }}
              </li>
            </ul>
            <p v-if="c.description || c.bio" class="small text-white-50 mb-0">
              {{ c.description || c.bio }}
            </p>
          </div>
        </article>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import PageHeader from "../../components/ui/PageHeader.vue";
import EmptyState from "../../components/ui/EmptyState.vue";
import SkeletonBlock from "../../components/ui/SkeletonBlock.vue";
import { useApiList } from "../../composables/useApiList";
import { avatarFor } from "../../utils/avatar";

const { items, loading, error, load } = useApiList("coaches");
const search = ref("");
const verifiedOnly = ref(false);

const nameOf = (c) =>
  [c.name && c.name.first_name, c.name && c.name.last_name]
    .filter(Boolean)
    .join(" ") || "Coach";

const visible = computed(() => {
  const q = search.value.trim().toLowerCase();
  return items.value.filter((c) => {
    if (verifiedOnly.value && !c.is_verified) return false;
    return (
      !q || `${nameOf(c)} ${c.specialization || ""}`.toLowerCase().includes(q)
    );
  });
});
</script>

<style scoped>
.coaches-page {
  padding-bottom: 2rem;
}
.search {
  max-width: 320px;
}
.check {
  display: flex;
  gap: 0.5rem;
  align-items: center;
  font-size: 0.88rem;
}
.check input {
  accent-color: #ff416c;
}
.coach {
  display: flex;
  gap: 1rem;
  padding: 1.1rem;
  align-items: flex-start;
}
.photo {
  width: 88px;
  height: 88px;
  flex: 0 0 88px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid var(--agms-accent-1);
}
.body {
  min-width: 0;
}
.facts {
  list-style: none;
  padding: 0;
  margin: 0 0 0.5rem;
  font-size: 0.85rem;
  color: var(--agms-text-dim);
  display: grid;
  gap: 0.2rem;
}
@media (max-width: 420px) {
  .coach {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
}
</style>
