<template>
  <div class="member-settings container-fluid py-4 px-3 px-lg-4">
    <PageHeader
      title="Settings"
      icon="bi-gear-fill"
      subtitle="Your personal profile, preferences, notifications and security. Gym-wide settings are managed by the administrators."
    />

    <div class="settings-layout">
      <nav class="settings-nav agms-panel" aria-label="Settings sections">
        <button
          v-for="s in sections"
          :key="s.key"
          type="button"
          :class="{ active: active === s.key }"
          @click="active = s.key"
        >
          <i class="bi" :class="s.icon"></i><span>{{ s.label }}</span>
        </button>
      </nav>

      <div class="settings-content">
        <transition name="fade" mode="out-in">
          <GlassPanel
            v-if="active === 'profile'"
            key="profile"
            title="Personal profile"
            icon="bi-person-badge-fill"
            subtitle="Saved to your member account"
          >
            <MemberProfileForm />
          </GlassPanel>

          <GlassPanel
            v-else-if="active === 'account'"
            key="account"
            title="Account preferences"
            icon="bi-person-gear"
            subtitle="Sign-in name and regional preferences"
          >
            <div class="row g-3">
              <div class="col-12 col-md-6">
                <label class="agms-label" for="ms-user">Username</label>
                <input
                  id="ms-user"
                  class="agms-input"
                  :value="username"
                  readonly
                />
                <div class="agms-hint">
                  Your username identifies your account and cannot be changed
                  here.
                </div>
              </div>
              <div class="col-12 col-md-6">
                <label class="agms-label" for="ms-lang">Language</label>
                <select id="ms-lang" v-model="pref.language" class="agms-input">
                  <option value="en">English</option>
                  <option value="ar">العربية (preference only)</option>
                </select>
              </div>
              <div class="col-12 col-md-6">
                <label class="agms-label" for="ms-tz">Time zone</label>
                <select id="ms-tz" v-model="pref.timezone" class="agms-input">
                  <option v-for="tz in timezones" :key="tz" :value="tz">
                    {{ tz }}
                  </option>
                </select>
              </div>
            </div>
            <div class="form-actions">
              <button type="button" class="agms-btn" @click="savePrefs">
                <i class="bi bi-check2-circle"></i> Save preferences
              </button>
            </div>
          </GlassPanel>

          <GlassPanel
            v-else-if="active === 'notifications'"
            key="notifications"
            title="Notification preferences"
            icon="bi-bell-fill"
            subtitle="Choose what you see in the portal"
          >
            <ToggleSwitch
              v-model="n.toasts"
              label="Pop-up toasts"
              description="Show success and info toasts. Errors and warnings always appear."
            />
            <ToggleSwitch
              v-model="n.applicationUpdates"
              label="Application updates"
              description="Show application status notifications in your list."
            />
            <ToggleSwitch
              v-model="n.messages"
              label="Messages"
              description="Show a badge when support replies."
            />
            <ToggleSwitch
              v-model="n.announcements"
              label="Gym announcements"
              description="Show announcements published by the gym."
            />
            <ToggleSwitch
              v-model="n.membershipReminders"
              label="Membership reminders"
              description="Reminders about your membership, when a membership record exists."
            />
            <div class="form-actions">
              <button type="button" class="agms-btn" @click="saveNotifications">
                <i class="bi bi-check2-circle"></i> Save notifications
              </button>
            </div>
          </GlassPanel>

          <GlassPanel
            v-else-if="active === 'appearance'"
            key="appearance"
            title="Appearance"
            icon="bi-palette-fill"
            subtitle="Readability and motion on this device"
          >
            <div class="row g-3 mb-2">
              <div class="col-12 col-md-6">
                <label class="agms-label" for="ma-font">Text size</label>
                <select id="ma-font" v-model="ap.fontSize" class="agms-input">
                  <option value="small">Small</option>
                  <option value="default">Default</option>
                  <option value="large">Large</option>
                </select>
              </div>
              <div class="col-12 col-md-6">
                <label class="agms-label" for="ma-den">Layout density</label>
                <select id="ma-den" v-model="ap.density" class="agms-input">
                  <option value="comfortable">Comfortable</option>
                  <option value="compact">Compact</option>
                </select>
              </div>
            </div>
            <ToggleSwitch
              v-model="ap.animations"
              label="Animations"
              description="Page transitions and count-up numbers."
            />
            <ToggleSwitch
              v-model="ap.glass"
              label="Glass blur effects"
              description="Turn off to improve performance on older devices."
            />
            <ToggleSwitch
              v-model="ap.highContrast"
              label="High-contrast text"
              description="Brighter secondary text and borders."
            />
            <div class="form-actions">
              <button type="button" class="agms-btn" @click="saveAppearance">
                <i class="bi bi-check2-circle"></i> Apply &amp; save
              </button>
            </div>
          </GlassPanel>

          <GlassPanel
            v-else-if="active === 'security'"
            key="security"
            title="Security"
            icon="bi-shield-lock-fill"
            subtitle="Protect your member session"
          >
            <div class="row g-3 mb-2">
              <div class="col-12 col-md-6">
                <label class="agms-label" for="msec-time"
                  >Sign out after inactivity</label
                >
                <select
                  id="msec-time"
                  v-model.number="sec.sessionTimeoutMin"
                  class="agms-input"
                >
                  <option :value="0">Never</option>
                  <option :value="15">15 minutes</option>
                  <option :value="30">30 minutes</option>
                  <option :value="60">1 hour</option>
                  <option :value="120">2 hours</option>
                </select>
              </div>
            </div>
            <ToggleSwitch
              v-model="sec.loginAlerts"
              label="Record sign-ins"
              description="Keep a list of sign-ins made from this browser."
            />
            <div class="form-actions">
              <button type="button" class="agms-btn" @click="saveSecurity">
                <i class="bi bi-check2-circle"></i> Save security
              </button>
            </div>

            <h6 class="mt-4 mb-2">Recent sign-ins on this browser</h6>
            <p v-if="!history.length" class="agms-hint">
              No sign-ins recorded yet.
            </p>
            <ul v-else class="history">
              <li v-for="(h, i) in history.slice(0, 8)" :key="i">
                <i class="bi bi-box-arrow-in-right"></i>
                <span>{{ h.username || "member" }}</span>
                <small class="text-white-50">{{ formatDateTime(h.at) }}</small>
              </li>
            </ul>
          </GlassPanel>

          <GlassPanel
            v-else
            key="password"
            title="Password"
            icon="bi-key-fill"
            subtitle="Choose a strong, unique password"
          >
            <form novalidate class="pw-form" @submit.prevent="changePassword">
              <div class="field">
                <label class="agms-label" for="mpw-cur">Current password</label>
                <input
                  id="mpw-cur"
                  v-model="pw.current"
                  :type="showPw ? 'text' : 'password'"
                  class="agms-input"
                  :class="{ 'is-invalid': pwErr.current }"
                  autocomplete="current-password"
                />
                <div v-if="pwErr.current" class="agms-error">
                  {{ pwErr.current }}
                </div>
              </div>
              <div class="field">
                <label class="agms-label" for="mpw-new">New password</label>
                <input
                  id="mpw-new"
                  v-model="pw.next"
                  :type="showPw ? 'text' : 'password'"
                  class="agms-input"
                  :class="{ 'is-invalid': pwErr.next }"
                  autocomplete="new-password"
                />
                <div class="meter">
                  <span
                    :style="{ width: strength.percent + '%' }"
                    :class="'s' + strength.score"
                  ></span>
                </div>
                <small class="agms-hint">{{
                  pw.next ? strength.label : "Enter a password"
                }}</small>
                <ul class="checks">
                  <li
                    v-for="c in checks"
                    :key="c.key"
                    :class="{ ok: c.passed }"
                  >
                    <i
                      class="bi"
                      :class="c.passed ? 'bi-check-circle-fill' : 'bi-circle'"
                    ></i>
                    {{ c.label }}
                  </li>
                </ul>
                <div v-if="pwErr.next" class="agms-error">{{ pwErr.next }}</div>
              </div>
              <div class="field">
                <label class="agms-label" for="mpw-conf"
                  >Confirm new password</label
                >
                <input
                  id="mpw-conf"
                  v-model="pw.confirm"
                  :type="showPw ? 'text' : 'password'"
                  class="agms-input"
                  :class="{ 'is-invalid': pwErr.confirm }"
                  autocomplete="new-password"
                />
                <div v-if="pwErr.confirm" class="agms-error">
                  {{ pwErr.confirm }}
                </div>
              </div>
              <label class="show-pw"
                ><input v-model="showPw" type="checkbox" /> Show
                passwords</label
              >
              <div v-if="pwErr.form" class="agms-error mb-2">
                {{ pwErr.form }}
              </div>
              <div class="form-actions">
                <button type="submit" class="agms-btn" :disabled="savingPw">
                  <i class="bi bi-key"></i>
                  {{ savingPw ? "Updating…" : "Update password" }}
                </button>
              </div>
            </form>
          </GlassPanel>
        </transition>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from "vue";
import PageHeader from "../../components/ui/PageHeader.vue";
import GlassPanel from "../../components/ui/GlassPanel.vue";
import ToggleSwitch from "../../components/ui/ToggleSwitch.vue";
import MemberProfileForm from "../../components/member/MemberProfileForm.vue";
import { auth, getLoginHistory } from "../../stores/auth";
import { settings, saveSection, defaultSettings } from "../../stores/settings";
import { memberAuthService } from "../../services/member/memberAuthService";
import { guardWrite } from "../../composables/useGuest";
import { toast } from "../../stores/toast";
import { formatDateTime } from "../../utils/format";
import {
  passwordChecks,
  passwordStrength,
  validateNewPassword,
} from "../../utils/validators";

const sections = [
  { key: "profile", label: "Personal profile", icon: "bi-person-badge-fill" },
  { key: "account", label: "Account", icon: "bi-person-gear" },
  { key: "notifications", label: "Notifications", icon: "bi-bell-fill" },
  { key: "appearance", label: "Appearance", icon: "bi-palette-fill" },
  { key: "security", label: "Security", icon: "bi-shield-lock-fill" },
  { key: "password", label: "Password", icon: "bi-key-fill" },
];
const active = ref("profile");
const timezones = [
  "Africa/Cairo",
  "Asia/Riyadh",
  "Asia/Dubai",
  "Europe/London",
  "Europe/Berlin",
  "America/New_York",
  "America/Los_Angeles",
  "UTC",
];

const username = computed(() => (auth.session && auth.session.username) || "");
// A guest session uses the administrator settings scope, so show member defaults
// (read-only: guests cannot save).
const source = auth.isGuest ? defaultSettings("member") : settings;
const pref = reactive({ ...source.preferences });
const n = reactive({ ...source.notifications });
const ap = reactive({ ...source.appearance });
const sec = reactive({ ...source.security });
const history = computed(() => getLoginHistory());

function afterSave(ok, label) {
  if (ok) toast.success(label + " saved.");
  else
    toast.error(
      "Couldn't write to browser storage. Is storage blocked or full?"
    );
}
// Preferences are personal, so members are allowed to save them.
const canSave = (label) => guardWrite(label, { allowMembers: true });

function savePrefs() {
  if (!canSave("Saving preferences")) return;
  afterSave(saveSection("preferences", { ...pref }), "Preferences");
}
function saveNotifications() {
  if (!canSave("Saving notification preferences")) return;
  afterSave(saveSection("notifications", { ...n }), "Notification preferences");
}
function saveAppearance() {
  if (!canSave("Saving appearance")) return;
  afterSave(saveSection("appearance", { ...ap }), "Appearance");
}
function saveSecurity() {
  if (!canSave("Saving security settings")) return;
  afterSave(saveSection("security", { ...sec }), "Security settings");
}

// Password: really changed in the (dev) backend through the service. -------
const pw = reactive({ current: "", next: "", confirm: "" });
const pwErr = reactive({});
const showPw = ref(false);
const savingPw = ref(false);
const checks = computed(() => passwordChecks(pw.next));
const strength = computed(() => passwordStrength(pw.next));

async function changePassword() {
  if (!canSave("Changing the password")) return;
  Object.keys(pwErr).forEach((k) => delete pwErr[k]);
  Object.assign(pwErr, validateNewPassword(pw));
  if (Object.keys(pwErr).length) return;
  savingPw.value = true;
  try {
    await memberAuthService.changePassword({
      current: pw.current,
      next: pw.next,
    });
    pw.current = pw.next = pw.confirm = "";
    toast.success("Your password was updated.");
  } catch (e) {
    if (e && e.code === "bad_password")
      pwErr.current = "Current password is incorrect.";
    else pwErr.form = (e && e.message) || "Could not update the password.";
  } finally {
    savingPw.value = false;
  }
}
</script>

<style scoped>
.settings-layout {
  display: grid;
  grid-template-columns: 230px 1fr;
  gap: 1rem;
  align-items: start;
}
.settings-nav {
  display: grid;
  gap: 0.25rem;
  padding: 0.5rem;
}
.settings-nav button {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  border: 0;
  background: transparent;
  color: var(--agms-text-dim);
  padding: 0.6rem 0.8rem;
  border-radius: var(--agms-radius-sm);
  text-align: left;
}
.settings-nav button:hover {
  background: var(--agms-surface-hover);
  color: #fff;
}
.settings-nav button.active {
  background: linear-gradient(90deg, #ff4b2b, #ff416c);
  color: #fff;
}
.form-actions {
  display: flex;
  gap: 0.5rem;
  margin-top: 1.2rem;
}
.field {
  margin-bottom: 1rem;
}
.pw-form {
  max-width: 460px;
}
.meter {
  height: 6px;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.1);
  margin-top: 0.4rem;
  overflow: hidden;
}
.meter span {
  display: block;
  height: 100%;
  background: var(--agms-danger);
  transition: width 0.25s;
}
.meter .s2 {
  background: var(--agms-warning);
}
.meter .s3,
.meter .s4 {
  background: var(--agms-success);
}
.checks {
  list-style: none;
  padding: 0;
  margin: 0.4rem 0 0;
  display: grid;
  gap: 0.15rem;
  font-size: 0.82rem;
  color: var(--agms-text-dim);
}
.checks li.ok {
  color: var(--agms-success);
}
.show-pw {
  display: flex;
  gap: 0.5rem;
  align-items: center;
  font-size: 0.85rem;
  margin-bottom: 0.8rem;
}
.history {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 0.35rem;
}
.history li {
  display: flex;
  gap: 0.6rem;
  align-items: center;
}
@media (max-width: 767px) {
  .settings-layout {
    grid-template-columns: 1fr;
  }
  .settings-nav {
    grid-auto-flow: column;
    overflow-x: auto;
  }
}
</style>
