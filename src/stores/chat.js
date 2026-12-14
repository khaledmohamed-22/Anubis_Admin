// Messaging store. There is no messaging backend in the project, so
// conversations are DEMO DATA persisted in this browser only.
import { reactive, computed } from "vue";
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

export const totalUnread = computed(() =>
  chat.conversations.reduce((sum, c) => sum + (c.unread || 0), 0)
);

export function getContact(id) {
  return chat.contacts.find((c) => c.id === id) || null;
}

export function getConversation(contactId) {
  return chat.conversations.find((c) => c.contactId === contactId) || null;
}

export function lastMessage(conversation) {
  const m = conversation && conversation.messages;
  return m && m.length ? m[m.length - 1] : null;
}

export function markRead(contactId) {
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
}

export function sendMessage(contactId, text) {
  const body = String(text || "").trim();
  if (!body) return null;
  let conv = getConversation(contactId);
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
