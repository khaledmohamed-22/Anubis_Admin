// Member <-> administrator conversations, isolated per account.
import { backend } from "./backend";
import { currentActor } from "./actor";
import { isDemoActor, demoReadOnly, demoWait } from "./demoGuard";
import { demoThread } from "../../data/demoMember";

export const conversationService = {
  // Member: their own support thread.
  async getMine() {
    const actor = currentActor();
    if (isDemoActor(actor)) {
      await demoWait();
      return demoThread();
    }
    return backend.getMemberThread(actor);
  },
  // Administrator: every member conversation that has messages.
  listAll: () => backend.listAdminThreads(currentActor()),
  send: ({ threadId, text }) => {
    const actor = currentActor();
    if (isDemoActor(actor))
      return Promise.reject(demoReadOnly("Sending a message"));
    return backend.sendMessage(actor, { threadId, text });
  },
  markRead: (threadId) => {
    const actor = currentActor();
    if (isDemoActor(actor)) return Promise.resolve();
    return backend.markThreadRead(actor, threadId);
  },
  unreadCount: () => backend.unreadMessageCount(currentActor()),
};
