<template>
  <div class="auth-container">
    <div class="auth-card" :class="{ wide }">
      <img
        src="../../assets/Logo.jpg"
        alt="Anubis Gym Logo"
        class="auth-logo shadow-lg"
      />
      <h2 class="auth-title gradient-text">{{ title }}</h2>
      <p v-if="subtitle" class="auth-subtitle">{{ subtitle }}</p>
      <slot></slot>
    </div>
  </div>
</template>

<script setup>
// eslint-disable-next-line no-undef
defineProps({
  title: { type: String, default: "Anubis Gym" },
  subtitle: { type: String, default: "" },
  wide: { type: Boolean, default: false },
});
</script>

<style>
/* Shared look for the member sign-in and registration pages (matches LoginPage). */
.auth-container {
  display: flex;
  justify-content: center;
  align-items: flex-start;
  min-height: 100vh;
  background: linear-gradient(135deg, #000000, #2c3e50, #111);
  padding: 32px 16px;
}
.auth-card {
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.3);
  padding: 2.25rem;
  width: 100%;
  max-width: 440px;
  text-align: center;
  margin: auto 0;
  animation: agms-fade-up 0.6s var(--agms-ease) both;
}
.auth-card.wide {
  max-width: 760px;
}
.auth-logo {
  width: 84px;
  height: 84px;
  border-radius: 50%;
  border: 3px solid #ff416c;
  margin-bottom: 0.9rem;
}
.auth-title {
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 0.25rem;
}
.auth-subtitle {
  color: #ccc;
  margin-bottom: 1.5rem;
}
.auth-form {
  text-align: left;
}
.auth-alert {
  background: rgba(255, 77, 94, 0.14);
  border: 1px solid rgba(255, 77, 94, 0.45);
  color: #ffb3bb;
  border-radius: 12px;
  padding: 0.65rem 0.85rem;
  font-size: 0.88rem;
  margin-bottom: 1rem;
}
.auth-alert.info {
  background: rgba(56, 189, 248, 0.12);
  border-color: rgba(56, 189, 248, 0.4);
  color: #b6e4fb;
}
.auth-field {
  position: relative;
  margin-bottom: 1rem;
}
.auth-field > .form-icon {
  position: absolute;
  top: 50%;
  left: 14px;
  transform: translateY(-50%);
  color: #bbb;
  font-size: 1.05rem;
  pointer-events: none;
}
.auth-input {
  width: 100%;
  border-radius: 12px;
  border: 1px solid #ff3b3b;
  padding: 12px 14px 12px 2.7rem;
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  transition: all 0.3s ease;
}
.auth-input.no-icon {
  padding-left: 14px;
}
.auth-input.has-toggle {
  padding-right: 2.9rem;
}
.auth-input:focus {
  background: rgba(255, 255, 255, 0.2);
  outline: none;
  color: #fff;
  border-color: #ff0000;
  box-shadow: 0 0 10px #ff3b3b;
}
.auth-input.is-invalid {
  border-color: var(--agms-danger);
}
.auth-input::placeholder {
  color: #bbb;
}
.auth-input option {
  background: #1a1a1f;
  color: #fff;
}
.auth-label {
  display: block;
  margin-bottom: 0.3rem;
  font-size: 0.82rem;
  color: #d8dce1;
  font-weight: 600;
}
.auth-error {
  color: #ff8a96;
  font-size: 0.8rem;
  margin-top: 0.25rem;
}
.auth-toggle {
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
}
.auth-toggle:hover {
  color: #fff;
  background: rgba(255, 255, 255, 0.1);
}
.auth-btn {
  background: linear-gradient(90deg, #ff4b2b, #ff416c);
  border: none;
  color: #fff;
  border-radius: 12px;
  font-weight: 700;
  padding: 0.65rem 1.25rem;
  transition: 0.3s;
}
.auth-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 8px 20px rgba(255, 65, 108, 0.4);
  color: #fff;
}
.auth-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
.auth-btn-ghost {
  background: rgba(255, 255, 255, 0.07);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: #fff;
  border-radius: 12px;
  padding: 0.65rem 1.25rem;
  transition: 0.3s;
}
.auth-btn-ghost:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.14);
  color: #fff;
}
.auth-link {
  color: #ff8aa3;
  text-decoration: none;
  font-size: 0.88rem;
  background: none;
  border: 0;
  padding: 0;
}
.auth-link:hover {
  color: #fff;
  text-decoration: underline;
}
.auth-sep {
  margin: 0 0.5rem;
  color: #666;
}
</style>
