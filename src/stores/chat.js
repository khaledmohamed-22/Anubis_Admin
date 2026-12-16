// Messaging store with two kinds of conversations:
//  * DEMO conversations (administrator/guest only): sample data persisted in
//    this browser. There is no demo chat for members.
//  * LIVE conversations between members and administrators, loaded through
//    services/member/conversationService.js (development mock today). A member
//    only ever receives their own thread; an administrator receives every
//    member thread; guests never receive member conversations.
import { reactive, computed, watch } from "vue";
import { auth } from "./auth";
import { backendRevision } from "./backendSync";
import { conversationService } from "../services/member/conversationService";
import { readJSON, writeJSON } from "../utils/storage";
import { STORAGE_KEYS } from "../config";
import { seedChat } from "../data/demo";

function load() {
  const stored = readJSON(STORAGE_KEYS.chat, null);
  if (
    stored &&
    Array.isArray(stored.contacts) &&
    Array.isArray(stored.conversations)
  ) {
    return stored;
  }
  const seeded = seedChat();
  writeJSON(STORAGE_KEYS.chat, seeded);
  return seeded;
}

export const chat = reactive(load());

function persist() {
  writeJSON(STORAGE_KEYS.chat, JSON.parse(JSON.stringify(chat)));
}

// Live (member <-> administrator) conversations.
export const liveChat = reactive({
  contacts: [],
  conversations: [],
  loading: false,
  error: "",
  loaded: false,
});

const isLive = (contactId) => String(contactId).startsWith("thread:");
const threadIdOf = (contactId) => String(contactId).slice("thread:".length);

const showDemo = computed(() => !auth.inMemberPortal);
const showLive = computed(() => auth.isAdmin || auth.inMemberPortal);

// What the Messages page lists for the current role.
export const contactsList = computed(() => [
  ...(showLive.value ? liveChat.contacts : []),
  ...(showDemo.value ? chat.contacts : []),
]);
export const conversationsList = computed(() => [
  ...(showLive.value ? liveChat.conversations : []),
  ...(showDemo.value ? chat.conversations : []),
]);

export const totalUnread = computed(() =>
  conversationsList.value.reduce((sum, c) => sum + (c.unread || 0), 0)
);

export function isLiveContact(contactId) {
  return isLive(contactId);
}

export function getContact(id) {
  return contactsList.value.find((c) => c.id === id) || null;
}

export function getConversation(contactId) {
  return conversationsList.value.find((c) => c.contactId === contactId) || null;
}

function mapThread(thread, forMember) {
  const id = `thread:${thread.id}`;
  const contact = forMember
    ? {
        id,
        name: "Anubis Gym Support",
        role: "Administrator",
        email: "",
        phone: "",
        note: "Gym administrators reply here. Replies may not be instant.",
        online: false,
        lastSeen: null,
        live: true,
      }
    : {
        id,
        name: thread.memberName,
        role: "Member",
        email: thread.memberEmail,
        phone: "",
        note: "Member conversation",
        online: false,
        lastSeen: null,
        live: true,
        avatar: thread.memberAvatar || "",
      };
  return {
    contact,
    conversation: {
      contactId: id,
      unread: thread.unread,
      messages: thread.messages,
    },
  };
}

// Reload the live conversations for the signed-in account.
export async function refreshLiveChat({ quiet = false } = {}) {
  if (!showLive.value) {
    liveChat.contacts = [];
    liveChat.conversations = [];
    return;
  }
  if (!quiet) liveChat.loading = true;
  liveChat.error = "";
  try {
    const mapped = auth.inMemberPortal
      ? [mapThread(await conversationService.getMine(), true)]
      : (await conversationService.listAll()).map((t) => mapThread(t, false));
    liveChat.contacts = mapped.map((m) => m.contact);
    liveChat.conversations = mapped.map((m) => m.conversation);
    liveChat.loaded = true;
  } catch (e) {
    liveChat.error = e.message || "Messages could not be loaded.";
  } finally {
    liveChat.loading = false;
  }
}

// Keep live conversations current: when the account changes and whenever the
// backend reports a change (including from another browser tab).
watch(
  () =>
    auth.session
      ? auth.session.role +
        ":" +
        (auth.session.userId || "") +
        ":" +
        auth.portal
      : "",
  () => {
    liveChat.contacts = [];
    liveChat.conversations = [];
    liveChat.loaded = false;
    refreshLiveChat();
  },
  { immediate: true }
);
watch(backendRevision, () => refreshLiveChat({ quiet: true }));

export function lastMessage(conversation) {
  const m = conversation && conversation.messages;
  return m && m.length ? m[m.length - 1] : null;
}

export function markRead(contactId) {
  if (isLive(contactId)) {
    const conv = getConversation(contactId);
    if (conv && conv.unread) {
      conv.unread = 0;
      conversationService
        .markRead(auth.inMemberPortal ? null : threadIdOf(contactId))
        .catch(() => refreshLiveChat({ quiet: true }));
    }
    return;
  }
  const conv = getConversation(contactId);
  if (conv && conv.unread) {
    conv.unread = 0;
    conv.messages.forEach((m) => {
      if (m.from === "them") m.status = "read";
    });
    persist();
  }
}

export function markUnread(contactId) {
  if (isLive(contactId)) return;
  const conv = getConversation(contactId);
  if (conv) {
    conv.unread = Math.max(1, conv.unread || 0);
    persist();
  }
}

export function markAllRead() {
  chat.conversations.forEach((c) => {
    c.unread = 0;
  });
  persist();
  if (showLive.value && liveChat.conversations.some((c) => c.unread)) {
    liveChat.conversations.forEach((c) => {
      c.unread = 0;
    });
    conversationService
      .markRead(null)
      .catch(() => refreshLiveChat({ quiet: true }));
  }
}

// Resolves to the sent message (demo) or the refreshed state (live); rejects
// with an Error(message) when a live message could not be sent.
export async function sendMessage(contactId, text) {
  const body = String(text || "").trim();
  if (!body) return null;
  if (isLive(contactId)) {
    await conversationService.send({
      threadId: threadIdOf(contactId),
      text: body,
    });
    await refreshLiveChat({ quiet: true });
    return true;
  }
  let conv = chat.conversations.find((c) => c.contactId === contactId);
  if (!conv) {
    conv = { contactId, unread: 0, messages: [] };
    chat.conversations.push(conv);
  }
  const message = {
    id: `m${Date.now()}${conv.messages.length}`,
    from: "me",
    text: body,
    at: new Date().toISOString(),
    status: "sent",
  };
  conv.messages.push(message);
  persist();
  return message;
}

export function clearConversation(contactId) {
  if (isLive(contactId)) return; // real conversations can't be cleared from the UI
  const conv = getConversation(contactId);
  if (conv) {
    conv.messages = [];
    conv.unread = 0;
    persist();
  }
}

export function resetChatDemo() {
  const fresh = seedChat();
  chat.contacts = fresh.contacts;
  chat.conversations = fresh.conversations;
  persist();
}
