// Signs the administrator or member out after the inactivity period chosen in
// Settings → Security (0 = never). Guest sessions are temporary and exempt.
import { onMounted, onBeforeUnmount } from "vue";
import { auth, logout } from "../stores/auth";
import { settings } from "../stores/settings";
import { toast } from "../stores/toast";

const EVENTS = ["mousemove", "keydown", "click", "scroll", "touchstart"];

export function useIdleLogout(router) {
  let lastActive = Date.now();
  let timer = null;

  const touch = () => {
    lastActive = Date.now();
  };

  const check = () => {
    const minutes = Number(settings.security.sessionTimeoutMin) || 0;
    if (!(auth.isAdmin || auth.isMember) || minutes <= 0) return;
    if (Date.now() - lastActive > minutes * 60000) {
      const wasMember = auth.isMember;
      logout();
      toast.info("You were signed out after a period of inactivity.", {
        title: "Session expired",
      });
      router.replace({ name: wasMember ? "MemberLogin" : "Login" });
    }
  };

  onMounted(() => {
    EVENTS.forEach((e) => window.addEventListener(e, touch, { passive: true }));
    timer = setInterval(check, 15000);
  });

  onBeforeUnmount(() => {
    EVENTS.forEach((e) => window.removeEventListener(e, touch));
    clearInterval(timer);
  });
}
