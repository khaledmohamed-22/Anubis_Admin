// Who is calling the backend. Services pass this with every request so the
// backend (mock today, real API later) can authorize it.
import { auth } from "../../stores/auth";

export function currentActor() {
  const s = auth.session;
  if (!s) return null;
  return {
    role: s.role,
    userId: s.userId || null,
    name:
      s.role === "admin"
        ? s.username || "administrator"
        : s.profile
        ? `${s.profile.firstName} ${s.profile.lastName}`.trim()
        : s.username,
  };
}
