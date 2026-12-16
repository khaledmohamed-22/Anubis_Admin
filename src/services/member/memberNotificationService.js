// Account-specific notifications (member inbox or administrator inbox).
import { backend } from "./backend";
import { currentActor } from "./actor";
import { isDemoActor, demoReadOnly, demoWait } from "./demoGuard";
import { demoNotifications } from "../../data/demoMember";

export const memberNotificationService = {
  async list() {
    const actor = currentActor();
    if (isDemoActor(actor)) {
      await demoWait();
      return demoNotifications();
    }
    return backend.listNotifications(actor);
  },
  markRead(id) {
    const actor = currentActor();
    if (isDemoActor(actor))
      return Promise.reject(demoReadOnly("Updating notifications"));
    return backend.markNotifications(actor, { id, read: true });
  },
  markAllRead() {
    const actor = currentActor();
    if (isDemoActor(actor))
      return Promise.reject(demoReadOnly("Updating notifications"));
    return backend.markNotifications(actor, { read: true });
  },
  remove(id) {
    const actor = currentActor();
    if (isDemoActor(actor))
      return Promise.reject(demoReadOnly("Deleting notifications"));
    return backend.deleteNotification(actor, id);
  },
  unreadCount() {
    const actor = currentActor();
    if (isDemoActor(actor))
      return Promise.resolve(demoNotifications().filter((n) => !n.read).length);
    return backend.unreadNotificationCount(actor);
  },
};
