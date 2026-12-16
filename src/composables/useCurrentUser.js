// Display info for the signed-in user (administrator, member or guest).
import { computed } from "vue";
import { auth } from "../stores/auth";
import { settings, adminFullName } from "../stores/settings";
import { avatarFor } from "../utils/avatar";

export function useCurrentUser() {
  const isGuest = computed(() => auth.isGuest);
  const isMember = computed(() => auth.isMember);

  const memberName = () => {
    const p = auth.session && auth.session.profile;
    return p ? [p.firstName, p.lastName].filter(Boolean).join(" ") : "";
  };

  const displayName = computed(() => {
    if (auth.isGuest) return "Guest Visitor";
    if (auth.isMember) return memberName() || auth.session.username || "Member";
    return adminFullName();
  });

  const roleLabel = computed(() => {
    if (auth.isGuest) return "Guest · Read-only";
    if (auth.isMember) return "Member";
    return "Administrator";
  });

  const avatar = computed(() => {
    if (auth.isGuest) return avatarFor("Guest Visitor");
    if (auth.isMember) {
      return (
        (auth.session.profile && auth.session.profile.avatar) ||
        avatarFor(displayName.value)
      );
    }
    return settings.profile.avatar || avatarFor(adminFullName());
  });

  const firstName = computed(() => {
    if (auth.isGuest) return "Guest";
    if (auth.isMember)
      return (
        (auth.session.profile && auth.session.profile.firstName) || "Member"
      );
    return settings.profile.firstName || "Admin";
  });

  return { isGuest, isMember, displayName, roleLabel, avatar, firstName };
}
