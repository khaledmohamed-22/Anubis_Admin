// Guest Demo Mode helpers. Every write handler should begin with:
//   if (!guardWrite("Deleting a post")) return;
// The `v-guest-lock` directive provides the matching visual lock on buttons.
import { auth } from "../stores/auth";
import { toast } from "../stores/toast";

export function guardWrite(action = "This action") {
  if (auth.isAdmin) return true;
  toast.warning(`${action} is disabled in Guest Demo Mode.`, {
    title: "Read-only mode",
  });
  return false;
}

export function useGuest() {
  return { auth, guardWrite };
}
