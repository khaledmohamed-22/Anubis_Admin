<template>
  <div class="chats-page container-fluid py-3 px-2 px-md-4">
    <div v-if="!isMember" class="demo-note">
      <DemoBadge
        label="Demo conversations"
        hint="No messaging backend is connected. Sample conversations are stored only in this browser. Member conversations are real (development backend)."
      />
      <span
        >Sample contacts are demo data. Member conversations are listed
        first.</span
      >
      <button
        v-guest-lock="'Resetting demo chats'"
        type="button"
        class="link-btn"
        @click="resetDemo"
      >
        Reset demo
      </button>
    </div>
    <div v-else class="demo-note">
      <DemoBadge
        v-if="usingMockBackend"
        label="Dev mock backend"
        hint="Messages are stored in this browser by the development backend. A real messaging service replaces it."
      />
      <span
        >Private conversation with the gym's administrators. Only you can see
        it.</span
      >
    </div>
    <div v-if="liveError" class="demo-note error" role="alert">
      <i class="bi bi-exclamation-triangle-fill"></i>
      <span>{{ liveError }}</span>
      <button type="button" class="link-btn" @click="retryLive">Retry</button>
    </div>

    <div class="agms-panel chat-shell" :class="{ 'thread-open': !!activeId }">
      <!-- Conversations -->
      <aside class="conv-pane">
        <div class="conv-head">
          <h5 class="m-0 fw-bold">Messages</h5>
          <button
            v-guest-lock="'Marking all as read'"
            type="button"
            class="icon-btn"
            title="Mark all as read"
            aria-label="Mark all as read"
            :disabled="totalUnread === 0"
            @click="readAll"
          >
            <i class="bi bi-check2-all"></i>
          </button>
        </div>
        <div class="search-box">
          <i class="bi bi-search"></i>
          <input
            v-model="query"
            type="search"
            class="agms-input"
            placeholder="Search conversations"
            aria-label="Search conversations"
          />
        </div>
        <div class="filter-tabs" role="tablist">
          <button
            type="button"
            :class="{ active: filter === 'all' }"
            @click="filter = 'all'"
          >
            All
          </button>
          <button
            type="button"
            :class="{ active: filter === 'unread' }"
            @click="filter = 'unread'"
          >
            Unread<span v-if="totalUnread" class="mini-badge">{{
              totalUnread
            }}</span>
          </button>
          <button
            v-if="!isMember"
            type="button"
            :class="{ active: filter === 'online' }"
            @click="filter = 'online'"
          >
            Online
          </button>
        </div>

        <ul class="conv-list">
          <li v-for="c in visible" :key="c.contact.id">
            <button
              type="button"
              class="conv-item"
              :class="{ active: c.contact.id === activeId }"
              @click="open(c.contact.id)"
            >
              <span class="avatar-wrap">
                <img
                  :src="c.contact.avatar || avatarFor(c.contact.name)"
                  alt=""
                  class="avatar"
                />
                <span
                  v-if="!c.contact.live"
                  class="presence"
                  :class="c.contact.online ? 'on' : 'off'"
                  :title="c.contact.online ? 'Online' : 'Offline'"
                ></span>
              </span>
              <span class="conv-body">
                <span class="conv-top">
                  <strong
                    >{{ c.contact.name
                    }}<span
                      v-if="c.contact.live && !isMember"
                      class="agms-chip member-chip"
                      >Member</span
                    ></strong
                  >
                  <small>{{ c.last ? shortTime(c.last.at) : "" }}</small>
                </span>
                <span class="conv-bottom">
                  <span class="preview" :class="{ unread: c.conv.unread > 0 }">
                    <i
                      v-if="c.last && c.last.from === 'me'"
                      class="bi bi-reply-fill"
                    ></i>
                    {{ c.last ? c.last.text : "No messages yet" }}
                  </span>
                  <span v-if="c.conv.unread > 0" class="unread-badge">{{
                    c.conv.unread
                  }}</span>
                </span>
              </span>
            </button>
          </li>
        </ul>
        <div v-if="liveLoading && !visible.length" class="p-3">
          <SkeletonBlock height="3.5rem" />
        </div>
        <EmptyState
          v-else-if="!visible.length"
          icon="bi-chat-square-dots"
          title="No conversations"
          :message="query ? 'Nothing matches your search.' : emptyHint"
        />
      </aside>

      <!-- Thread -->
      <section class="thread-pane">
        <template v-if="activeContact">
          <header class="thread-head">
            <button
              type="button"
              class="icon-btn back-btn"
              aria-label="Back to conversations"
              @click="activeId = ''"
            >
              <i class="bi bi-arrow-left"></i>
            </button>
            <span class="avatar-wrap">
              <img
                :src="activeContact.avatar || avatarFor(activeContact.name)"
                alt=""
                class="avatar"
              />
              <span
                v-if="!activeContact.live"
                class="presence"
                :class="activeContact.online ? 'on' : 'off'"
              ></span>
            </span>
            <div class="thread-who">
              <strong>{{ activeContact.name }}</strong>
              <small v-if="activeContact.live"
                >{{ activeContact.role
                }}{{
                  activeContact.email ? " · " + activeContact.email : ""
                }}</small
              >
              <small v-else :class="{ online: activeContact.online }">
                {{
                  activeContact.online
                    ? "Online"
                    : "Last seen " + timeAgo(activeContact.lastSeen)
                }}
                · {{ activeContact.role }}
              </small>
            </div>
            <button
              type="button"
              class="icon-btn"
              title="Contact info"
              aria-label="Contact info"
              @click="showInfo = !showInfo"
            >
              <i class="bi bi-info-circle"></i>
            </button>
            <button
              v-if="!activeContact.live"
              v-guest-lock="'Clearing a conversation'"
              type="button"
              class="icon-btn"
              title="Clear conversation"
              aria-label="Clear conversation"
              @click="clearChat"
            >
              <i class="bi bi-trash3"></i>
            </button>
          </header>

          <div ref="scroller" class="messages" aria-live="polite">
            <EmptyState
              v-if="!groups.length"
              icon="bi-chat-heart"
              title="Say hello"
              :message="
                isMember
                  ? 'Write to the gym team below. Replies will appear here.'
                  : 'No messages in this conversation yet.'
              "
            />
            <template v-for="g in groups" :key="g.label">
              <div class="day-sep">
                <span>{{ g.label }}</span>
              </div>
              <div
                v-for="m in g.items"
                :key="m.id"
                class="bubble-row"
                :class="m.from === 'me' ? 'mine' : 'theirs'"
              >
                <div class="bubble">
                  <p>{{ m.text }}</p>
                  <span class="meta">
                    {{ clock(m.at) }}
                    <i
                      v-if="m.from === 'me'"
                      class="bi"
                      :class="
                        m.status === 'read' ? 'bi-check2-all read' : 'bi-check2'
                      "
                    ></i>
                  </span>
                </div>
              </div>
            </template>
          </div>

          <form class="composer" @submit.prevent="send">
            <textarea
              ref="inputEl"
              v-model="draft"
              rows="1"
              class="agms-input"
              maxlength="1000"
              :placeholder="
                isGuest
                  ? 'Sending is disabled in Guest Demo Mode'
                  : 'Type a message…'
              "
              aria-label="Message"
              @keydown.enter.exact.prevent="send"
              @input="autoGrow"
            ></textarea>
            <button
              v-guest-lock="'Sending messages'"
              type="submit"
              class="send-btn"
              :disabled="!draft.trim() || sending"
              aria-label="Send message"
            >
              <span
                v-if="sending"
                class="spinner-border spinner-border-sm"
                aria-hidden="true"
              ></span>
              <i v-else class="bi bi-send-fill"></i>
            </button>
          </form>
        </template>

        <div v-else class="thread-empty">
          <EmptyState
            icon="bi-chat-left-text"
            title="Select a conversation"
            message="Pick a contact on the left to read and reply to messages."
          />
        </div>
      </section>

      <!-- Contact info -->
      <aside v-if="activeContact && showInfo" class="info-pane">
        <img
          :src="activeContact.avatar || avatarFor(activeContact.name, 160)"
          alt=""
          class="info-avatar"
        />
        <h6 class="fw-bold mt-2 mb-0">{{ activeContact.name }}</h6>
        <span
          v-if="!activeContact.live"
          class="agms-chip mt-1"
          :class="activeContact.online ? 'is-success' : ''"
          >{{ activeContact.online ? "Online" : "Offline" }}</span
        >
        <dl class="info-list">
          <div>
            <dt>Role</dt>
            <dd>{{ activeContact.role }}</dd>
          </div>
          <div v-if="activeContact.email">
            <dt>Email</dt>
            <dd>{{ activeContact.email }}</dd>
          </div>
          <div v-if="activeContact.phone">
            <dt>Phone</dt>
            <dd>{{ activeContact.phone }}</dd>
          </div>
          <div v-if="activeContact.note">
            <dt>Note</dt>
            <dd>{{ activeContact.note }}</dd>
          </div>
        </dl>
        <button
          v-if="!activeContact.live"
          type="button"
          class="agms-btn agms-btn-ghost agms-btn-sm w-100"
          @click="markUnread(activeContact.id)"
        >
          <i class="bi bi-envelope"></i> Mark as unread
        </button>
      </aside>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted } from "vue";
import EmptyState from "../components/ui/EmptyState.vue";
import DemoBadge from "../components/ui/DemoBadge.vue";
import SkeletonBlock from "../components/ui/SkeletonBlock.vue";
import { usingMockBackend } from "../services/member/backend";
import {
  contactsList,
  liveChat,
  refreshLiveChat,
  totalUnread,
  getConversation,
  lastMessage,
  markRead,
  markUnread,
  markAllRead,
  sendMessage,
  clearConversation,
  resetChatDemo,
} from "../stores/chat";
import { auth } from "../stores/auth";
import { guardWrite } from "../composables/useGuest";
import { confirmDialog } from "../stores/confirm";
import { toast } from "../stores/toast";
import { avatarFor } from "../utils/avatar";
import { timeAgo, formatTime, dayLabel, formatDate } from "../utils/format";

const isGuest = computed(() => auth.isGuest);
const isMember = computed(() => auth.inMemberPortal);
const sending = ref(false);
const liveError = computed(() => liveChat.error);
const liveLoading = computed(() => liveChat.loading);
const emptyHint = computed(() =>
  isMember.value
    ? "Your conversation with the gym will appear here."
    : "Nothing to show for this filter."
);
const retryLive = () => refreshLiveChat();
const query = ref("");
const filter = ref("all");
const activeId = ref("");
const showInfo = ref(false);
const draft = ref("");
const scroller = ref(null);
const inputEl = ref(null);

onMounted(() => {
  // Desktop opens the first conversation; mobile starts on the list.
  refreshLiveChat({ quiet: true });
  // Members have a single conversation: open it straight away.
  if (isMember.value && contactsList.value.length) {
    open(contactsList.value[0].id);
  } else if (window.innerWidth >= 992 && sortedConversations.value.length) {
    open(sortedConversations.value[0].contact.id);
  }
});

// A member's conversation arrives after loading: open it when it appears.
watch(
  () => contactsList.value.length,
  (n) => {
    if (isMember.value && n && !activeId.value) open(contactsList.value[0].id);
  }
);

const sortedConversations = computed(() =>
  contactsList.value
    .map((contact) => {
      const conv = getConversation(contact.id) || {
        contactId: contact.id,
        unread: 0,
        messages: [],
      };
      return { contact, conv, last: lastMessage(conv) };
    })
    .sort(
      (a, b) =>
        new Date(b.last ? b.last.at : 0) - new Date(a.last ? a.last.at : 0)
    )
);

const visible = computed(() => {
  const q = query.value.trim().toLowerCase();
  return sortedConversations.value.filter((c) => {
    if (filter.value === "unread" && !c.conv.unread) return false;
    if (filter.value === "online" && !c.contact.online) return false;
    if (!q) return true;
    return (
      c.contact.name.toLowerCase().includes(q) ||
      (c.last && c.last.text.toLowerCase().includes(q))
    );
  });
});

const activeContact = computed(
  () => contactsList.value.find((c) => c.id === activeId.value) || null
);
const activeConv = computed(() =>
  activeId.value ? getConversation(activeId.value) : null
);

const groups = computed(() => {
  const out = [];
  const msgs = activeConv.value ? activeConv.value.messages : [];
  msgs.forEach((m) => {
    const label = dayLabel(m.at);
    let g = out[out.length - 1];
    if (!g || g.label !== label) {
      g = { label, items: [] };
      out.push(g);
    }
    g.items.push(m);
  });
  return out;
});

const clock = (iso) => formatTime(iso);
const shortTime = (iso) => {
  const label = dayLabel(iso);
  if (label === "Today") return formatTime(iso);
  if (label === "Yesterday") return "Yesterday";
  return formatDate(iso, { month: "short", day: "numeric" });
};

async function scrollDown() {
  await nextTick();
  if (scroller.value) scroller.value.scrollTop = scroller.value.scrollHeight;
}

function open(id) {
  activeId.value = id;
  if (!auth.isGuest) markRead(id); // guests are read-only: don't change unread state
  draft.value = "";
  scrollDown();
}

watch(() => activeConv.value && activeConv.value.messages.length, scrollDown);

function autoGrow() {
  const el = inputEl.value;
  if (!el) return;
  el.style.height = "auto";
  el.style.height = Math.min(el.scrollHeight, 120) + "px";
}

async function send() {
  if (!guardWrite("Sending messages", { allowMembers: true })) return;
  const text = draft.value.trim();
  if (!text || !activeId.value || sending.value) return;
  sending.value = true;
  try {
    await sendMessage(activeId.value, text);
    draft.value = "";
    nextTick(autoGrow);
    scrollDown();
  } catch (e) {
    toast.error(e.message || "Your message could not be sent.");
  } finally {
    sending.value = false;
  }
}

function readAll() {
  if (!guardWrite("Marking all as read", { allowMembers: true })) return;
  markAllRead();
  toast.success("All conversations marked as read.");
}

async function clearChat() {
  if (!guardWrite("Clearing a conversation")) return;
  const ok = await confirmDialog({
    title: "Clear this conversation?",
    message:
      "All messages with " +
      activeContact.value.name +
      " will be removed from this browser.",
    confirmText: "Clear messages",
  });
  if (!ok) return;
  clearConversation(activeId.value);
  toast.success("Conversation cleared.");
}

async function resetDemo() {
  if (!guardWrite("Resetting demo chats")) return;
  const ok = await confirmDialog({
    title: "Reset demo conversations?",
    message:
      "Messages you sent will be removed and the sample conversations restored.",
    confirmText: "Reset",
    variant: "primary",
  });
  if (!ok) return;
  resetChatDemo();
  activeId.value = "";
  toast.success("Demo conversations restored.");
}
</script>

<style scoped>
.chats-page {
  max-width: 1500px;
  margin: 0 auto;
}
.demo-note.error {
  border-color: rgba(255, 77, 94, 0.45);
  color: #ffb3bb;
}
.member-chip {
  margin-left: 0.4rem;
  padding: 0 0.4rem;
  font-size: 0.62rem;
  vertical-align: middle;
}
.demo-note {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  flex-wrap: wrap;
  margin-bottom: 0.8rem;
  font-size: 0.8rem;
  color: var(--agms-text-muted);
}
.link-btn {
  background: none;
  border: 0;
  color: #ff8aa3;
  font-weight: 600;
  font-size: 0.8rem;
  padding: 0;
}
.link-btn:hover {
  text-decoration: underline;
}
.chat-shell {
  display: flex;
  height: calc(100vh - var(--agms-header-h) - 6.5rem);
  min-height: 460px;
  overflow: hidden;
}
.conv-pane {
  width: 340px;
  flex: 0 0 340px;
  display: flex;
  flex-direction: column;
  border-right: 1px solid var(--agms-border);
  min-height: 0;
}
.conv-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1rem 0.5rem;
}
.search-box {
  position: relative;
  padding: 0.25rem 1rem 0.5rem;
}
.search-box .bi {
  position: absolute;
  left: 1.9rem;
  top: 50%;
  transform: translateY(-62%);
  color: var(--agms-text-muted);
}
.search-box .agms-input {
  padding-left: 2.3rem;
  padding-top: 0.5rem;
  padding-bottom: 0.5rem;
}
.filter-tabs {
  display: flex;
  gap: 0.3rem;
  padding: 0 1rem 0.6rem;
}
.filter-tabs button {
  border: 0;
  background: transparent;
  color: var(--agms-text-dim);
  font-size: 0.8rem;
  font-weight: 600;
  padding: 0.3rem 0.8rem;
  border-radius: 999px;
  transition: all 0.2s ease;
}
.filter-tabs button:hover {
  background: rgba(255, 255, 255, 0.07);
}
.filter-tabs button.active {
  background: var(--agms-gradient);
  color: #fff;
}
.mini-badge {
  margin-left: 0.35rem;
  background: rgba(0, 0, 0, 0.35);
  border-radius: 999px;
  padding: 0 0.4rem;
  font-size: 0.68rem;
}
.conv-list {
  list-style: none;
  margin: 0;
  padding: 0 0.5rem 0.5rem;
  overflow-y: auto;
  flex: 1;
}
.conv-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
  padding: 0.65rem 0.6rem;
  border: 0;
  border-radius: 14px;
  background: transparent;
  color: inherit;
  text-align: left;
  transition: background 0.2s ease, transform 0.2s ease;
}
.conv-item:hover {
  background: rgba(255, 255, 255, 0.06);
}
.conv-item.active {
  background: linear-gradient(
    90deg,
    rgba(255, 75, 43, 0.22),
    rgba(255, 65, 108, 0.14)
  );
  box-shadow: inset 3px 0 0 var(--agms-accent-1);
}
.avatar-wrap {
  position: relative;
  flex: 0 0 auto;
}
.avatar {
  width: 46px;
  height: 46px;
  border-radius: 50%;
  object-fit: cover;
  display: block;
}
.presence {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: 2px solid #1b1b20;
}
.presence.on {
  background: var(--agms-success);
  box-shadow: 0 0 8px var(--agms-success);
}
.presence.off {
  background: #6b7280;
}
.conv-body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}
.conv-top,
.conv-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
}
.conv-top strong {
  font-size: 0.9rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.conv-top small {
  color: var(--agms-text-muted);
  font-size: 0.7rem;
  white-space: nowrap;
}
.preview {
  font-size: 0.8rem;
  color: var(--agms-text-muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
}
.preview.unread {
  color: #fff;
  font-weight: 600;
}
.unread-badge {
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  border-radius: 999px;
  background: var(--agms-gradient);
  color: #fff;
  font-size: 0.68rem;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
}

.thread-pane {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  min-height: 0;
}
.thread-head {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.8rem 1rem;
  border-bottom: 1px solid var(--agms-border);
}
.thread-who {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  line-height: 1.25;
}
.thread-who strong {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.thread-who small {
  color: var(--agms-text-muted);
  font-size: 0.75rem;
}
.thread-who small.online {
  color: var(--agms-success);
}
.icon-btn {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  border: 1px solid var(--agms-border);
  background: var(--agms-surface);
  color: var(--agms-text-dim);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  transition: all 0.2s ease;
}
.icon-btn:hover:not(:disabled) {
  background: var(--agms-gradient);
  color: #fff;
  border-color: transparent;
}
.icon-btn:disabled {
  opacity: 0.4;
}
.back-btn {
  display: none;
}
.messages {
  flex: 1;
  overflow-y: auto;
  padding: 1rem 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  min-height: 0;
}
.day-sep {
  text-align: center;
  margin: 0.6rem 0;
}
.day-sep span {
  font-size: 0.7rem;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--agms-text-muted);
  background: rgba(255, 255, 255, 0.06);
  padding: 0.2rem 0.75rem;
  border-radius: 999px;
}
.bubble-row {
  display: flex;
  animation: agms-fade-up 0.3s var(--agms-ease) both;
}
.bubble-row.mine {
  justify-content: flex-end;
}
.bubble {
  max-width: min(520px, 80%);
  padding: 0.55rem 0.8rem 0.35rem;
  border-radius: 16px;
  font-size: 0.9rem;
  line-height: 1.4;
  overflow-wrap: anywhere;
}
.bubble p {
  margin: 0;
  white-space: pre-wrap;
}
.theirs .bubble {
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid var(--agms-border);
  border-bottom-left-radius: 4px;
}
.mine .bubble {
  background: linear-gradient(135deg, #ff4b2b, #ff416c);
  border-bottom-right-radius: 4px;
  box-shadow: 0 4px 14px rgba(var(--agms-accent-rgb), 0.3);
}
.meta {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 0.3rem;
  font-size: 0.66rem;
  opacity: 0.75;
  margin-top: 0.15rem;
}
.meta .read {
  color: #bfe9ff;
}
.composer {
  display: flex;
  align-items: flex-end;
  gap: 0.6rem;
  padding: 0.8rem 1rem;
  border-top: 1px solid var(--agms-border);
}
.composer textarea {
  resize: none;
  max-height: 120px;
  overflow-y: auto;
}
.send-btn {
  width: 46px;
  height: 46px;
  border-radius: 14px;
  border: 0;
  color: #fff;
  background: var(--agms-gradient);
  flex: 0 0 auto;
  transition: transform 0.2s ease, box-shadow 0.2s ease, opacity 0.2s ease;
}
.send-btn:hover:not(:disabled) {
  transform: translateY(-2px) rotate(-8deg);
  box-shadow: 0 8px 18px rgba(var(--agms-accent-rgb), 0.45);
}
.send-btn:disabled {
  opacity: 0.45;
}
.thread-empty {
  margin: auto;
}
.info-pane {
  width: 260px;
  flex: 0 0 260px;
  border-left: 1px solid var(--agms-border);
  padding: 1.5rem 1rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  overflow-y: auto;
}
.info-avatar {
  width: 96px;
  height: 96px;
  border-radius: 50%;
  border: 3px solid var(--agms-accent-1);
}
.info-list {
  width: 100%;
  margin: 1.2rem 0;
  text-align: left;
  font-size: 0.82rem;
}
.info-list div {
  padding: 0.5rem 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}
.info-list dt {
  color: var(--agms-text-muted);
  font-weight: 500;
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}
.info-list dd {
  margin: 0;
  overflow-wrap: anywhere;
}

@media (max-width: 1199.98px) {
  .info-pane {
    display: none;
  }
}
@media (max-width: 991.98px) {
  .chat-shell {
    height: calc(100vh - var(--agms-header-h) - 7rem);
  }
  .conv-pane {
    width: 100%;
    flex: 1 1 100%;
    border-right: 0;
  }
  .thread-pane {
    display: none;
  }
  .chat-shell.thread-open .conv-pane {
    display: none;
  }
  .chat-shell.thread-open .thread-pane {
    display: flex;
  }
  .back-btn {
    display: inline-flex;
  }
}
</style>
