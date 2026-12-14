// Display info for the signed-in user (administrator profile or guest).
import { computed } from "vue";
import { auth } from "../stores/auth";
import { settings, adminFullName } from "../stores/settings";
import { avatarFor } from "../utils/avatar";

export function useCurrentUser() {
  const isGuest = computed(() => auth.isGuest);

  const displayName = computed(() => {
    if (auth.isGuest) return "Guest Visitor";
    return adminFullName();
  });

  const roleLabel = computed(() =>
    auth.isGuest ? "Guest · Read-only" : "Administrator"
  );

  const avatar = computed(() => {
    if (auth.isGuest) return avatarFor("Guest Visitor");
    return settings.profile.avatar || avatarFor(adminFullName());
  });

  const firstName = computed(() => {
    if (auth.isGuest) return "Guest";
    return settings.profile.firstName || "Admin";
  });

  return { isGuest, displayName, roleLabel, avatar, firstName };
}
