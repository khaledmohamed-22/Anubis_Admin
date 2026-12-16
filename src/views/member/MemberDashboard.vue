<template>
  <div class="container-fluid dash-page">
    <!-- Welcome -->
    <section class="agms-panel welcome agms-fade-up">
      <img :src="avatar" alt="" class="w-avatar" />
      <div class="flex-grow-1 min-w-0">
        <small class="text-white-50">{{ greeting() }}</small>
        <h2 class="gradient-text fw-bold m-0 text-truncate">
          Welcome, {{ firstName }}!
        </h2>
        <div class="d-flex flex-wrap gap-2 mt-2">
          <StatusBadge
            :status="auth.safe.applicationStatus"
            :label="
              'Application: ' + statusMeta(auth.safe.applicationStatus).label
            "
          />
          <StatusBadge
            kind="membership"
            :status="auth.safe.membershipStatus"
            :label="'Membership: ' + membershipLabel"
          />
        </div>
      </div>
      <router-link
        to="/member/profile"
        class="agms-btn agms-btn-ghost agms-btn-sm d-none d-sm-inline-flex"
      >
        <i class="bi bi-pencil-fill"></i> Edit profile
      </router-link>
    </section>

    <!-- Application card (until approved) -->
    <section
      v-if="auth.safe.applicationStatus !== 'approved'"
      class="agms-panel app-card"
      :class="'tone-' + meta.tone"
    >
      <span class="a-icon"><i class="bi" :class="meta.icon"></i></span>
      <div class="flex-grow-1">
        <h5 class="fw-bold mb-1">{{ meta.label }}</h5>
        <p class="mb-1 text-white-50">{{ meta.summary }}</p>
        <p class="mb-0 small"><strong>Next step:</strong> {{ nextStep }}</p>
      </div>
      <router-link :to="nextLink" class="agms-btn">{{ nextLabel }}</router-link>
    </section>

    <div class="row g-3 mt-0">
      <!-- Membership -->
      <div class="col-12 col-xl-7">
        <GlassPanel title="Membership overview" icon="bi-gem">
          <div v-if="loadingMembership"><SkeletonBlock height="7rem" /></div>
          <template v-else-if="membership">
            <div class="d-flex justify-content-between flex-wrap gap-2 mb-2">
              <h5 class="fw-bold m-0">{{ membership.planName }}</h5>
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
                <small>Remaining</small
                ><strong>{{ remainingDays }} days</strong>
              </div>
            </div>
          </template>
          <EmptyState
            v-else
            icon="bi-credit-card-2-front"
            title="No membership yet"
            :message="
              auth.isApprovedMember
                ? 'Browse the plans and ask the gym to set one up.'
                : 'Memberships open after your application is approved.'
            "
          >
            <router-link to="/member/plans" class="agms-btn agms-btn-sm"
              >See plans</router-link
            >
          </EmptyState>
        </GlassPanel>
      </div>

      <!-- Communication -->
      <div class="col-12 col-xl-5">
        <GlassPanel title="Communication" icon="bi-chat-dots-fill">
          <router-link to="/member/messages" class="comm-row">
            <i class="bi bi-chat-left-text-fill"></i>
            <div class="min-w-0 flex-grow-1">
              <strong>Messages</strong>
              <small class="d-block text-white-50 text-truncate">{{
                lastMessage ? lastMessage : "No messages yet"
              }}</small>
            </div>
            <span v-if="memberUnreadMessages > 0" class="count">{{
              memberUnreadMessages
            }}</span>
          </router-link>
          <ul v-if="notifications.length" class="notes">
            <li
              v-for="n in notifications"
              :key="n.id"
              :class="{ unread: !n.read }"
            >
              <strong>{{ n.title }}</strong>
              <small class="d-block text-white-50">{{ timeAgo(n.at) }}</small>
            </li>
          </ul>
          <p v-else class="small text-white-50 mt-3 mb-0">
            No notifications yet.
          </p>
          <router-link
            to="/member/notifications"
            class="agms-btn agms-btn-ghost agms-btn-sm mt-3"
            >All notifications</router-link
          >
        </GlassPanel>
      </div>

      <!-- Updates -->
      <div class="col-12 col-xl-7">
        <GlassPanel title="Gym updates" icon="bi-megaphone-fill">
          <div v-if="posts.loading.value"><SkeletonBlock height="8rem" /></div>
          <template v-else>
            <ul v-if="announcements.length" class="announce">
              <li v-for="a in announcements" :key="a.id">
                <strong>{{ a.title }}</strong>
                <p class="mb-0 small text-white-50">{{ a.message }}</p>
              </li>
            </ul>
            <div
              v-if="latestPosts.length"
              class="post-strip"
              :class="{ 'mt-3': announcements.length }"
            >
              <img
                v-for="p in latestPosts"
                :key="p._id || p.Post_url"
                :src="p.Post_url"
                :alt="p.title || 'Gym post'"
                loading="lazy"
              />
            </div>
            <p
              v-if="!announcements.length && !latestPosts.length"
              class="small text-white-50 mb-0"
            >
              {{ posts.error.value || "No announcements or posts yet." }}
            </p>
          </template>
          <router-link
            to="/member/events"
            class="agms-btn agms-btn-ghost agms-btn-sm mt-3"
            >See all posts & events</router-link
          >
        </GlassPanel>
      </div>

      <!-- Explore -->
      <div class="col-12 col-xl-5">
        <GlassPanel title="Explore the gym" icon="bi-compass-fill">
          <div class="tiles">
            <component
              :is="canBrowse ? 'router-link' : 'div'"
              v-for="t in tiles"
              :key="t.to"
              :to="canBrowse ? t.to : undefined"
              class="tile"
              :class="{ locked: !canBrowse }"
            >
              <i class="bi" :class="t.icon"></i>
              <span>{{ t.label }}</span>
            </component>
          </div>
          <p v-if="!canBrowse" class="small text-white-50 mt-2 mb-0">
            Not available for this application status.
          </p>
        </GlassPanel>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from "vue";
import GlassPanel from "../../components/ui/GlassPanel.vue";
import EmptyState from "../../components/ui/EmptyState.vue";
import SkeletonBlock from "../../components/ui/SkeletonBlock.vue";
import StatusBadge from "../../components/member/StatusBadge.vue";
import { useApiList } from "../../composables/useApiList";
import { useCurrentUser } from "../../composables/useCurrentUser";
import { membershipService } from "../../services/member/membershipService";
import { memberNotificationService } from "../../services/member/memberNotificationService";
import { conversationService } from "../../services/member/conversationService";
import { statusMeta, MEMBERSHIP_META } from "../../services/member/constants";
import { memberCanOpen } from "../../navigation/memberNav";
import {
  memberUnreadMessages,
  backendRevision,
} from "../../stores/backendSync";
import { alertsState } from "../../stores/alerts";
import { auth } from "../../stores/auth";
import { formatDate, timeAgo, greeting } from "../../utils/format";

const { firstName, avatar } = useCurrentUser();
const posts = useApiList("posts");
const membership = ref(null);
const loadingMembership = ref(true);
const notifications = ref([]);
const lastMessage = ref("");

const meta = computed(() => statusMeta(auth.safe.applicationStatus));
const membershipLabel = computed(
  () =>
    (MEMBERSHIP_META[auth.safe.membershipStatus] || MEMBERSHIP_META.none).label
);
const canBrowse = computed(() =>
  memberCanOpen("browse", auth.safe.applicationStatus)
);
const announcements = computed(() => alertsState.items.slice(0, 3));
const latestPosts = computed(() =>
  posts.items.value.filter((p) => p && p.Post_url).slice(0, 4)
);
const remainingDays = computed(() =>
  membership.value
    ? Math.max(
        0,
        Math.ceil((new Date(membership.value.endDate) - Date.now()) / 86400000)
      )
    : 0
);

const next = computed(() => {
  const s = auth.safe;
  if (s.applicationStatus === "requires_documents") {
    return {
      text: "Upload the documents the administrator asked for.",
      to: "/member/documents",
      label: "Upload documents",
    };
  }
  if (s.applicationStatus === "rejected") {
    return s.canResubmit
      ? {
          text: "Read the feedback, correct your documents and resubmit.",
          to: "/member/documents",
          label: "Correct & resubmit",
        }
      : {
          text: "Read the feedback or contact support.",
          to: "/member/application-status",
          label: "See feedback",
        };
  }
  return {
    text: "Nothing to do right now. We'll notify you when an administrator reviews it.",
    to: "/member/application-status",
    label: "View status",
  };
});
const nextStep = computed(() => next.value.text);
const nextLink = computed(() => next.value.to);
const nextLabel = computed(() => next.value.label);

const tiles = [
  { to: "/member/plans", icon: "bi-gem", label: "Subscription plans" },
  { to: "/member/coaches", icon: "bi-award-fill", label: "Coaches" },
  { to: "/member/specializations", icon: "bi-stars", label: "Specializations" },
  { to: "/member/facilities", icon: "bi-building-fill", label: "Gym features" },
];

async function loadAccount() {
  try {
    const result = await membershipService.get(auth.safe.userId);
    membership.value = result.membership;
  } catch (_e) {
    membership.value = null;
  } finally {
    loadingMembership.value = false;
  }
  try {
    notifications.value = (await memberNotificationService.list()).slice(0, 3);
  } catch (_e) {
    notifications.value = [];
  }
  try {
    const thread = await conversationService.getMine();
    const last = thread.messages[thread.messages.length - 1];
    lastMessage.value = last
      ? (last.from === "me" ? "You: " : "") + last.text
      : "";
  } catch (_e) {
    lastMessage.value = "";
  }
}

onMounted(loadAccount);
watch(backendRevision, loadAccount);
</script>

<style scoped>
.dash-page {
  padding-bottom: 2rem;
  display: grid;
  grid-template-columns: minmax(
    0,
    1fr
  ); /* lets the column shrink to the screen width */
  gap: 1rem;
  max-width: 100%;
}
.welcome {
  display: flex;
  align-items: center;
  gap: 1.1rem;
  padding: 1.25rem 1.4rem;
}
.w-avatar {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid var(--agms-accent-1);
  flex: 0 0 72px;
}
.min-w-0 {
  min-width: 0;
}
.app-card {
  display: flex;
  gap: 1rem;
  align-items: center;
  padding: 1.1rem 1.3rem;
  flex-wrap: wrap;
  border-left: 4px solid var(--agms-warning);
}
.app-card.tone-danger {
  border-left-color: var(--agms-danger);
}
.app-card.tone-info {
  border-left-color: var(--agms-info);
}
.a-icon {
  font-size: 2rem;
  color: var(--agms-warning);
}
.tone-danger .a-icon {
  color: var(--agms-danger);
}
.tone-info .a-icon {
  color: var(--agms-info);
}
.dates {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
  gap: 0.75rem;
}
.dates small {
  display: block;
  color: var(--agms-text-muted);
}
.comm-row {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  padding: 0.7rem 0.8rem;
  border-radius: var(--agms-radius-sm);
  background: var(--agms-surface-2);
  color: inherit;
  text-decoration: none;
}
.comm-row > .bi {
  font-size: 1.4rem;
  color: var(--agms-accent-1);
}
.count {
  min-width: 24px;
  height: 24px;
  padding: 0 6px;
  border-radius: 12px;
  background: var(--agms-gradient);
  color: #fff;
  font-size: 0.78rem;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.notes,
.announce {
  list-style: none;
  padding: 0;
  margin: 0.8rem 0 0;
  display: grid;
  gap: 0.5rem;
}
.announce {
  margin-top: 0;
}
.notes li,
.announce li {
  padding: 0.5rem 0.75rem;
  border-left: 3px solid var(--agms-border-strong);
  background: var(--agms-surface);
  border-radius: 0 var(--agms-radius-sm) var(--agms-radius-sm) 0;
}
.notes li.unread {
  border-left-color: var(--agms-accent-1);
}
.post-strip {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(110px, 1fr));
  gap: 0.5rem;
}
.post-strip img {
  width: 100%;
  height: 90px;
  object-fit: cover;
  border-radius: 10px;
  background: #15151a;
}
.tiles {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.6rem;
}
.tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.35rem;
  text-align: center;
  padding: 1rem 0.5rem;
  border-radius: var(--agms-radius-sm);
  background: var(--agms-surface-2);
  border: 1px solid var(--agms-border);
  color: var(--agms-text);
  text-decoration: none;
  font-size: 0.86rem;
  transition: all 0.25s var(--agms-ease);
}
.tile i {
  font-size: 1.5rem;
  color: var(--agms-accent-1);
}
a.tile:hover {
  transform: translateY(-3px);
  border-color: var(--agms-accent-1);
}
.tile.locked {
  opacity: 0.45;
  cursor: not-allowed;
}
@media (max-width: 575px) {
  .welcome {
    flex-wrap: wrap;
    padding: 1rem;
    gap: 0.8rem;
  }
  .w-avatar {
    width: 56px;
    height: 56px;
    flex-basis: 56px;
  }
  .app-card {
    padding: 1rem;
  }
  .app-card .agms-btn {
    width: 100%;
    justify-content: center;
  }
  .dates {
    grid-template-columns: 1fr 1fr;
  }
  .tiles {
    gap: 0.5rem;
  }
}
</style>
