<template>
  <div class="guest-banner" role="status">
    <div class="guest-text">
      <span class="guest-pill"
        ><i class="bi bi-eye-fill"></i> Guest Demo Mode</span
      >
      <span class="guest-copy">
        {{
          auth.inMemberPortal
            ? "You're exploring the Member Portal with sample data. Saving, uploading and sending are disabled."
            : "You're exploring a read-only demo. Creating, editing, deleting and activating are disabled."
        }}
      </span>
    </div>
    <div class="guest-actions">
      <router-link
        :to="auth.inMemberPortal ? '/home' : '/member/dashboard'"
        class="guest-exit"
      >
        <i class="bi bi-arrow-left-right me-1"></i>
        {{ auth.inMemberPortal ? "View admin demo" : "View member demo" }}
      </router-link>
      <button type="button" class="guest-exit" @click="exitGuest">
        <i class="bi bi-box-arrow-left me-1"></i> Exit Guest Mode
      </button>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from "vue-router";
import { auth, logout } from "../stores/auth";
import { toast } from "../stores/toast";

const router = useRouter();

async function exitGuest() {
  const fromMember = auth.inMemberPortal;
  logout();
  await router.replace({ name: fromMember ? "MemberLogin" : "Login" });
  toast.info("Guest session ended.");
}
</script>

<style scoped>
.guest-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  flex-wrap: wrap;
  padding: 0.45rem 1.25rem;
  background: linear-gradient(
    90deg,
    rgba(255, 176, 32, 0.18),
    rgba(255, 65, 108, 0.18)
  );
  border-bottom: 1px solid rgba(255, 176, 32, 0.35);
  color: #ffe2a8;
  font-size: 0.82rem;
}
.guest-text {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  flex-wrap: wrap;
  min-width: 0;
}
.guest-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.15rem 0.7rem;
  border-radius: 999px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  font-size: 0.72rem;
  color: #1a1204;
  background: linear-gradient(90deg, #ffb020, #ffd27a);
}
.guest-copy {
  color: #ffe2a8;
}
.guest-actions {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}
.guest-exit {
  text-decoration: none;
  display: inline-block;
  border: 1px solid rgba(255, 210, 122, 0.55);
  background: rgba(0, 0, 0, 0.25);
  color: #ffe2a8;
  border-radius: 10px;
  padding: 0.25rem 0.8rem;
  font-weight: 600;
  font-size: 0.8rem;
  transition: all 0.25s ease;
}
.guest-exit:hover {
  background: #ffb020;
  color: #1a1204;
  transform: translateY(-1px);
}
@media (max-width: 575.98px) {
  .guest-copy {
    display: none;
  }
  .guest-banner {
    padding: 0.35rem 0.75rem;
    gap: 0.4rem;
  }
  .guest-actions {
    flex: 1 1 100%;
    flex-wrap: nowrap;
    gap: 0.4rem;
  }
  .guest-actions .guest-exit {
    flex: 1 1 0;
    min-width: 0;
    padding: 0.25rem 0.4rem;
    font-size: 0.72rem;
    text-align: center;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
}
</style>
