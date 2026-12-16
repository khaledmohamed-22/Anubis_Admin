<template>
  <div class="container-fluid events-page">
    <PageHeader
      title="Posts & Events"
      icon="bi-megaphone-fill"
      subtitle="News, announcements and events from Anubis Gym."
    />

    <GlassPanel
      v-if="announcements.length"
      title="Announcements"
      icon="bi-bell-fill"
      class="mb-3"
    >
      <ul class="announce">
        <li v-for="a in announcements" :key="a.id" :class="'t-' + a.type">
          <strong>{{ a.title }}</strong>
          <p class="mb-0 small">{{ a.message }}</p>
        </li>
      </ul>
    </GlassPanel>

    <div v-if="loading" class="row g-3">
      <div v-for="n in 6" :key="n" class="col-md-6 col-xl-4">
        <SkeletonBlock height="16rem" />
      </div>
    </div>
    <EmptyState
      v-else-if="error"
      icon="bi-wifi-off"
      title="Posts could not be loaded"
      :message="error"
    >
      <button type="button" class="agms-btn" @click="load">Retry</button>
    </EmptyState>
    <EmptyState
      v-else-if="!posts.length"
      icon="bi-megaphone"
      title="No posts yet"
      message="When the gym publishes news or events, you'll see them here."
    />

    <div v-else class="row g-3">
      <div
        v-for="p in posts"
        :key="p._id || p.Post_url"
        class="col-md-6 col-xl-4"
      >
        <article
          class="agms-panel post h-100 is-hoverable"
          tabindex="0"
          @click="open = p"
          @keydown.enter="open = p"
        >
          <img
            :src="p.Post_url"
            :alt="titleOf(p)"
            loading="lazy"
            @error="(e) => (e.target.style.visibility = 'hidden')"
          />
          <div class="p-3">
            <h6 class="fw-bold mb-1">{{ titleOf(p) }}</h6>
            <small v-if="dateOf(p)" class="text-white-50"
              ><i class="bi bi-calendar-event"></i>
              {{ formatDate(dateOf(p)) }}</small
            >
            <p v-if="textOf(p)" class="small text-white-50 mt-2 mb-0 clamp">
              {{ textOf(p) }}
            </p>
          </div>
        </article>
      </div>
    </div>

    <transition name="modal-fx">
      <div
        v-if="open"
        class="agms-modal-backdrop"
        @mousedown.self="open = null"
      >
        <div
          class="agms-modal post-modal"
          role="dialog"
          aria-modal="true"
          :aria-label="titleOf(open)"
        >
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h5 class="m-0 fw-bold">{{ titleOf(open) }}</h5>
            <button
              type="button"
              class="btn-close btn-close-white"
              aria-label="Close"
              @click="open = null"
            ></button>
          </div>
          <img
            :src="open.Post_url"
            :alt="titleOf(open)"
            class="img-fluid rounded-3 mb-3"
          />
          <small v-if="dateOf(open)" class="text-white-50 d-block mb-2">{{
            formatDate(dateOf(open))
          }}</small>
          <p v-if="textOf(open)" class="mb-0">{{ textOf(open) }}</p>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import PageHeader from "../../components/ui/PageHeader.vue";
import GlassPanel from "../../components/ui/GlassPanel.vue";
import EmptyState from "../../components/ui/EmptyState.vue";
import SkeletonBlock from "../../components/ui/SkeletonBlock.vue";
import { useApiList } from "../../composables/useApiList";
import { alertsState } from "../../stores/alerts";
import { formatDate } from "../../utils/format";

const { items, loading, error, load } = useApiList("posts");
const open = ref(null);

// The posts API may or may not provide these optional fields.
const titleOf = (p) => p.title || p.caption || p.name || "Gym post";
const textOf = (p) => p.description || p.content || p.text || "";
const dateOf = (p) => p.createdAt || p.created_at || p.date || "";

// Newest first when the API provides dates, otherwise keep the API order.
const posts = computed(() => {
  const list = items.value.filter((p) => p && p.Post_url);
  return list.some(dateOf)
    ? [...list].sort(
        (a, b) => new Date(dateOf(b) || 0) - new Date(dateOf(a) || 0)
      )
    : list;
});

// Announcements published from the administrator Notifications page.
const announcements = computed(() => alertsState.items.slice(0, 5));
</script>

<style scoped>
.events-page {
  padding-bottom: 2rem;
}
.post {
  overflow: hidden;
  cursor: pointer;
}
.post img {
  width: 100%;
  height: 190px;
  object-fit: cover;
  display: block;
  background: #15151a;
}
.clamp {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.post-modal {
  max-width: 640px;
  padding: 1.25rem;
  max-height: 92vh;
  overflow-y: auto;
}
.announce {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 0.6rem;
}
.announce li {
  padding: 0.6rem 0.85rem;
  border-radius: var(--agms-radius-sm);
  border-left: 3px solid var(--agms-info);
  background: var(--agms-surface);
}
.announce li.t-warning {
  border-left-color: var(--agms-warning);
}
.announce li.t-urgent {
  border-left-color: var(--agms-danger);
}
</style>
