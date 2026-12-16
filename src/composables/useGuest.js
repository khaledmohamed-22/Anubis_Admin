// Guest Demo Mode helpers. Every write handler should begin with:
//   if (!guardWrite("Deleting a post")) return;
// The `v-guest-lock` directive provides the matching visual lock on buttons.
import { auth } from "../stores/auth";
import { toast } from "../stores/toast";

// Administrators may always write. Pass { allowMembers: true } for actions a
// signed-in member may perform on their OWN data (their settings, messages).
// Guests are read-only everywhere.
export function guardWrite(
  action = "This action",
  { allowMembers = false } = {}
) {
  if (auth.isAdmin) return true;
  if (allowMembers && auth.isMember) return true;
  if (auth.isMember) {
    toast.warning(`${action} isn't available for member accounts.`, {
      title: "Not permitted",
    });
    return false;
  }
  toast.warning(`${action} is disabled in Guest Demo Mode.`, {
    title: "Read-only mode",
  });
  return false;
}

export function useGuest() {
  return { auth, guardWrite };
}
