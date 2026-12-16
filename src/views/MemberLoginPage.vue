<template>
  <AuthShell
    title="Member Portal"
    subtitle="Sign in to your Anubis Gym account"
  >
    <form class="auth-form" novalidate @submit.prevent="submit">
      <div v-if="info" class="auth-alert info" role="status">
        <i class="bi bi-info-circle-fill me-2"></i>{{ info }}
      </div>
      <div v-if="errorMessage" class="auth-alert" role="alert">
        <i class="bi bi-exclamation-circle-fill me-2"></i>{{ errorMessage }}
      </div>

      <div class="auth-field">
        <i class="bi bi-person-fill form-icon"></i>
        <input
          v-model.trim="identifier"
          type="text"
          class="auth-input"
          :class="{ 'is-invalid': errors.identifier }"
          placeholder="Email or username"
          autocomplete="username"
          aria-label="Email or username"
        />
        <div v-if="errors.identifier" class="auth-error">
          {{ errors.identifier }}
        </div>
      </div>

      <div class="auth-field">
        <i class="bi bi-lock-fill form-icon"></i>
        <input
          v-model="password"
          :type="showPassword ? 'text' : 'password'"
          class="auth-input has-toggle"
          :class="{ 'is-invalid': errors.password }"
          placeholder="Password"
          autocomplete="current-password"
          aria-label="Password"
        />
        <button
          type="button"
          class="auth-toggle"
          :aria-label="showPassword ? 'Hide password' : 'Show password'"
          @click="showPassword = !showPassword"
        >
          <i
            class="bi"
            :class="showPassword ? 'bi-eye-slash-fill' : 'bi-eye-fill'"
          ></i>
        </button>
        <div v-if="errors.password" class="auth-error">
          {{ errors.password }}
        </div>
      </div>

      <div
        class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3"
      >
        <label class="remember">
          <input v-model="remember" type="checkbox" />
          <span>Remember me on this device</span>
        </label>
        <button type="button" class="auth-link" @click="showReset = !showReset">
          Forgot password?
        </button>
      </div>

      <div v-if="showReset" class="auth-alert info" role="status">
        <i class="bi bi-envelope-exclamation-fill me-2"></i>
        Password reset by email isn't available yet because no email service is
        connected. Please ask the gym's front desk or an administrator to help
        you regain access.
      </div>

      <button type="submit" class="auth-btn w-100" :disabled="loading">
        <span
          v-if="loading"
          class="spinner-border spinner-border-sm me-2"
          aria-hidden="true"
        ></span>
        {{ loading ? "Signing in..." : "Sign in" }}
      </button>

      <div class="auth-divider"><span>or</span></div>
      <button
        type="button"
        class="auth-btn-ghost w-100"
        :disabled="loading"
        @click="continueAsGuest"
      >
        <i class="bi bi-eye-fill me-2"></i>Continue as Guest
        <small class="d-block text-white-50"
          >Explore the Member Portal with sample data (read-only)</small
        >
      </button>

      <div class="text-center mt-4">
        <span class="small text-white-50">New to Anubis Gym?</span>
        <router-link to="/register" class="auth-link ms-1"
          >Create an account</router-link
        >
      </div>
      <div class="text-center mt-3">
        <router-link to="/" class="auth-link">Back to website</router-link>
        <span class="auth-sep">·</span>
        <router-link to="/login" class="auth-link"
          >Administrator login</router-link
        >
      </div>
      <p v-if="usingMockBackend" class="dev-note">
        <i class="bi bi-flask-fill"></i> Development backend: accounts are
        stored in this browser only.
      </p>
    </form>
  </AuthShell>
</template>

<script setup>
import { ref, reactive } from "vue";
import { useRoute, useRouter } from "vue-router";
import AuthShell from "../components/auth/AuthShell.vue";
import { loginMember, loginGuest } from "../stores/auth";
import { resolvePostLogin } from "../router/access";
import { usingMockBackend } from "../services/member/backend";
import { toast } from "../stores/toast";

const router = useRouter();
const route = useRoute();

const identifier = ref("");
const password = ref("");
const remember = ref(false);
const showPassword = ref(false);
const showReset = ref(false);
const loading = ref(false);
const errorMessage = ref("");
const errors = reactive({});
const info = route.query.registered
  ? "Your account was created. Sign in to follow your application."
  : "";

// Guest Demo Mode: sample data only, no member permissions, nothing is saved.
async function continueAsGuest() {
  loginGuest("member");
  await router.push("/member/dashboard");
  toast.info("You're in Guest Demo Mode. Changes are disabled.", {
    title: "Welcome, guest",
  });
}

async function submit() {
  errorMessage.value = "";
  delete errors.identifier;
  delete errors.password;
  if (!identifier.value) errors.identifier = "Enter your email or username.";
  if (!password.value) errors.password = "Enter your password.";
  if (Object.keys(errors).length) return;

  loading.value = true;
  try {
    const session = await loginMember({
      identifier: identifier.value,
      password: password.value,
      remember: remember.value,
    });
    password.value = "";
    await router.push(resolvePostLogin(router, route.query.redirect, session));
    toast.success(`Welcome back, ${session.profile.firstName}!`);
  } catch (e) {
    errorMessage.value = e.message || "Unable to sign in. Please try again.";
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.auth-divider {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin: 1.1rem 0;
  color: rgba(255, 255, 255, 0.45);
  font-size: 0.8rem;
}
.auth-divider::before,
.auth-divider::after {
  content: "";
  flex: 1;
  height: 1px;
  background: rgba(255, 255, 255, 0.15);
}
.remember {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.86rem;
  color: #d0d4da;
  cursor: pointer;
}
.remember input {
  accent-color: #ff416c;
  width: 16px;
  height: 16px;
}
.dev-note {
  margin: 1.25rem 0 0;
  text-align: center;
  font-size: 0.74rem;
  color: #8b929b;
}
</style>
