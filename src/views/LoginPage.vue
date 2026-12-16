<template>
  <div class="login-container">
    <BackButton />
    <div class="login-card glass-card">
      <img
        src="../assets/Logo.jpg"
        alt="Anubis Gym Logo"
        class="logo shadow-lg"
      />
      <h2 class="title gradient-text">Anubis Gym</h2>
      <p class="subtitle">Admin Dashboard</p>

      <form @submit.prevent="handleLogin" class="form-area" novalidate>
        <div v-if="errorMessage" class="login-error" role="alert">
          <i class="bi bi-exclamation-circle-fill me-2"></i>{{ errorMessage }}
        </div>

        <div class="form-group">
          <i class="bi bi-person-fill form-icon"></i>
          <input
            v-model="username"
            type="text"
            class="form-control custom-input"
            placeholder="Username"
            autocomplete="username"
            aria-label="Username"
            required
          />
        </div>

        <div class="form-group">
          <i class="bi bi-lock-fill form-icon"></i>
          <input
            v-model="password"
            :type="showPassword ? 'text' : 'password'"
            class="form-control custom-input has-toggle"
            placeholder="Password"
            autocomplete="current-password"
            aria-label="Password"
            required
          />
          <button
            type="button"
            class="toggle-pass"
            :aria-label="showPassword ? 'Hide password' : 'Show password'"
            @click="showPassword = !showPassword"
          >
            <i
              class="bi"
              :class="showPassword ? 'bi-eye-slash-fill' : 'bi-eye-fill'"
            ></i>
          </button>
        </div>

        <button
          type="submit"
          class="btn btn-gradient w-100 fw-bold py-2 mt-3"
          :disabled="isLoading"
        >
          <span
            v-if="isLoading"
            class="spinner-border spinner-border-sm me-2"
            aria-hidden="true"
          ></span>
          {{ isLoading ? "Signing in..." : "Login" }}
        </button>

        <div class="divider" role="separator">
          <span>or explore without an account</span>
        </div>

        <button type="button" class="btn-guest w-100" @click="continueAsGuest">
          <span class="guest-icon"><i class="bi bi-eye-fill"></i></span>
          <span class="guest-label">
            <strong>Continue as Guest</strong>
            <small>Read-only demo · no changes can be made</small>
          </span>
          <i class="bi bi-arrow-right guest-arrow"></i>
        </button>

        <p class="access-note">
          <i class="bi bi-shield-lock-fill me-1"></i>
          <strong>Administrators</strong> sign in above for full management
          access. <strong>Guests</strong> can browse the app, but creating,
          editing, deleting and activating are disabled.
        </p>

        <div class="text-center mt-3">
          <a href="#" class="forgot-link" @click.prevent="forgotPassword"
            >Forgot Password?</a
          >
          <span class="sep">·</span>
          <router-link to="/" class="forgot-link">Back to website</router-link>
          <span class="sep">·</span>
          <router-link to="/member/login" class="forgot-link"
            >Member Portal</router-link
          >
        </div>
      </form>
    </div>
  </div>
</template>
<script setup>
import { ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { auth, loginAdmin, loginGuest } from "../stores/auth";
import { resolvePostLogin } from "../router/access";
import { toast } from "../stores/toast";
import BackButton from "../components/BackButton.vue";
const router = useRouter();
const route = useRoute();
const username = ref("");
const password = ref("");
const showPassword = ref(false);
const isLoading = ref(false);
const errorMessage = ref("");

const handleLogin = async () => {
  errorMessage.value = "";
  isLoading.value = true;
  try {
    // The project has no auth API yet; see stores/auth.js to connect one.
    await loginAdmin({ username: username.value, password: password.value });
    // Open redirects are blocked and the target must be allowed for admins.
    await router.push(
      resolvePostLogin(router, route.query.redirect, auth.session)
    );
  } catch (err) {
    errorMessage.value = err.message || "Unable to sign in. Please try again.";
  } finally {
    isLoading.value = false;
  }
};

const continueAsGuest = async () => {
  loginGuest();
  await router.push("/home");
  toast.info("You're in Guest Demo Mode. Changes are disabled.", {
    title: "Welcome, guest",
  });
};

const forgotPassword = () => {
  toast.info(
    "Please contact the system owner to reset the administrator password.",
    {
      title: "Password reset",
    }
  );
};
</script>
<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #000000, #2c3e50, #111);
  padding: 20px;
}
.login-container {
  padding-top: calc(76px + env(safe-area-inset-top, 0px));
}
/* --- Card Style --- */
.glass-card {
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.3);
  padding: 2.5rem;
  width: 100%;
  max-width: 420px;
  text-align: center;
  animation: agms-fade-up 0.6s var(--agms-ease) both;
}

/* --- Logo & Title --- */
.logo {
  width: 90px;
  height: 90px;
  border-radius: 50%;
  border: 3px solid #ff416c;
  margin-bottom: 1rem;
}

.title {
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 0.25rem;
}

.gradient-text {
  background: linear-gradient(90deg, #ff4b2b, #ff416c);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.subtitle {
  color: #ccc;
  font-size: 1.1rem;
  margin-bottom: 2rem;
  letter-spacing: 1px;
}

/* --- Form --- */
.form-area {
  text-align: left;
}

.login-error {
  background: rgba(255, 77, 94, 0.14);
  border: 1px solid rgba(255, 77, 94, 0.45);
  color: #ffb3bb;
  border-radius: 12px;
  padding: 0.65rem 0.85rem;
  font-size: 0.88rem;
  margin-bottom: 1rem;
}

.form-group {
  position: relative;
  margin-bottom: 1.25rem;
}

.form-icon {
  position: absolute;
  top: 50%;
  left: 14px;
  transform: translateY(-50%);
  color: #bbb;
  font-size: 1.1rem;
}

.custom-input {
  border-radius: 12px;
  border: 1px solid #ff3b3b;
  padding: 12px 14px 12px 2.8rem; /* Left padding for icon */
  background: rgba(255, 255, 255, 0.1);
  color: white;
  transition: all 0.3s ease;
}
.custom-input.has-toggle {
  padding-right: 2.9rem;
}

.custom-input:focus {
  background: rgba(255, 255, 255, 0.2);
  outline: none;
  color: white;
  border-color: #ff0000;
  box-shadow: 0 0 10px #ff3b3b;
}

.custom-input::placeholder {
  color: #bbb;
}

.toggle-pass {
  position: absolute;
  top: 50%;
  right: 8px;
  transform: translateY(-50%);
  background: none;
  border: 0;
  color: #bbb;
  width: 34px;
  height: 34px;
  border-radius: 8px;
  transition: color 0.2s ease, background 0.2s ease;
}
.toggle-pass:hover {
  color: #fff;
  background: rgba(255, 255, 255, 0.1);
}

/* --- Button & Link --- */
.btn-gradient {
  background: linear-gradient(90deg, #ff0000, #8b0000);
  border: none;
  color: white;
  transition: 0.3s;
  border-radius: 12px;
  font-size: 1.1rem;
}

.btn-gradient:hover:not(:disabled) {
  transform: scale(1.02);
  box-shadow: 0 0 20px rgba(255, 0, 0, 0.4);
  color: #fff;
}
.btn-gradient:active:not(:disabled) {
  transform: scale(0.98);
}

/* --- Guest access --- */
.divider {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin: 1.25rem 0 1rem;
  color: #8b929b;
  font-size: 0.78rem;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}
.divider::before,
.divider::after {
  content: "";
  flex: 1;
  height: 1px;
  background: rgba(255, 255, 255, 0.12);
}

.btn-guest {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.85rem;
  padding: 0.7rem 1rem;
  border-radius: 12px;
  color: #fff;
  text-align: left;
  cursor: pointer;
  /* Gradient border over a glass fill */
  border: 1.5px solid transparent;
  background: linear-gradient(rgba(24, 24, 28, 0.85), rgba(24, 24, 28, 0.85))
      padding-box,
    linear-gradient(90deg, #ff4b2b, #ff416c) border-box;
  transition: transform 0.25s ease, box-shadow 0.3s ease, background 0.3s ease;
}
.btn-guest:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 22px rgba(255, 65, 108, 0.35);
  background: linear-gradient(
        rgba(255, 65, 108, 0.16),
        rgba(255, 65, 108, 0.16)
      )
      padding-box,
    linear-gradient(90deg, #ff4b2b, #ff416c) border-box;
}
.btn-guest:active {
  transform: translateY(0) scale(0.985);
}
.guest-icon {
  flex: 0 0 auto;
  width: 38px;
  height: 38px;
  border-radius: 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 1.15rem;
  background: linear-gradient(135deg, #ff4b2b, #ff416c);
  box-shadow: 0 4px 12px rgba(255, 65, 108, 0.4);
}
.guest-label {
  display: flex;
  flex-direction: column;
  line-height: 1.25;
  flex: 1;
  min-width: 0;
}
.guest-label strong {
  font-size: 1rem;
}
.guest-label small {
  color: #aab0b8;
  font-size: 0.74rem;
}
.guest-arrow {
  color: #ff8aa3;
  transition: transform 0.25s ease;
}
.btn-guest:hover .guest-arrow {
  transform: translateX(4px);
}

.access-note {
  margin: 1rem 0 0;
  padding: 0.7rem 0.85rem;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px dashed rgba(255, 255, 255, 0.14);
  color: #aab0b8;
  font-size: 0.76rem;
  line-height: 1.5;
}
.access-note strong {
  color: #e6e6e6;
}

.forgot-link {
  color: #ccc;
  text-decoration: none;
  font-size: 0.9rem;
  transition: 0.3s;
}
.sep {
  color: #666;
  margin: 0 0.5rem;
}

.forgot-link:hover {
  color: #ff416c;
}

@media (max-width: 480px) {
  .glass-card {
    padding: 1.75rem 1.25rem;
  }
  .title {
    font-size: 2rem;
  }
}
</style>
