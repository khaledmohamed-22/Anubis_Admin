<template>
  <div class="settings-page container-fluid py-4 px-3 px-lg-4">
    <PageHeader
      title="Settings"
      icon="bi-gear-fill"
      subtitle="Manage the gym, your administrator account, preferences and security."
    />

    <div v-if="isGuest" class="agms-panel guest-note">
      <i class="bi bi-eye-fill"></i>
      Guest Demo Mode: you can browse every section, but saving is disabled.
    </div>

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
          <!-- GENERAL -->
          <GlassPanel
            v-if="active === 'general'"
            key="general"
            title="General Settings"
            icon="bi-building"
            subtitle="Information about your gym"
          >
            <form novalidate @submit.prevent="saveGeneral">
              <div class="form-grid">
                <div class="field">
                  <label class="agms-label" for="g-name">Gym name</label>
                  <input
                    id="g-name"
                    v-model.trim="g.gymName"
                    class="agms-input"
                    :class="{ 'is-invalid': gErr.gymName }"
                  />
                  <div v-if="gErr.gymName" class="agms-error">
                    {{ gErr.gymName }}
                  </div>
                </div>
                <div class="field">
                  <label class="agms-label" for="g-tag">Tagline</label>
                  <input
                    id="g-tag"
                    v-model.trim="g.tagline"
                    class="agms-input"
                    maxlength="80"
                  />
                </div>
                <div class="field">
                  <label class="agms-label" for="g-email">Contact email</label>
                  <input
                    id="g-email"
                    v-model.trim="g.email"
                    type="email"
                    class="agms-input"
                    :class="{ 'is-invalid': gErr.email }"
                  />
                  <div v-if="gErr.email" class="agms-error">
                    {{ gErr.email }}
                  </div>
                </div>
                <div class="field">
                  <label class="agms-label" for="g-phone">Contact phone</label>
                  <input
                    id="g-phone"
                    v-model.trim="g.phone"
                    class="agms-input"
                    :class="{ 'is-invalid': gErr.phone }"
                  />
                  <div v-if="gErr.phone" class="agms-error">
                    {{ gErr.phone }}
                  </div>
                </div>
                <div class="field span-2">
                  <label class="agms-label" for="g-addr">Address</label>
                  <input
                    id="g-addr"
                    v-model.trim="g.address"
                    class="agms-input"
                  />
                </div>
                <div class="field">
                  <label class="agms-label" for="g-tz">Time zone</label>
                  <select id="g-tz" v-model="g.timezone" class="agms-input">
                    <option v-for="tz in timezones" :key="tz" :value="tz">
                      {{ tz }}
                    </option>
                  </select>
                </div>
                <div class="field">
                  <label class="agms-label" for="g-cur">Currency</label>
                  <select id="g-cur" v-model="g.currency" class="agms-input">
                    <option v-for="c in currencies" :key="c" :value="c">
                      {{ c }}
                    </option>
                  </select>
                </div>
                <div class="field">
                  <label class="agms-label" for="g-open">Opens</label>
                  <input
                    id="g-open"
                    v-model="g.openTime"
                    type="time"
                    class="agms-input"
                  />
                </div>
                <div class="field">
                  <label class="agms-label" for="g-close">Closes</label>
                  <input
                    id="g-close"
                    v-model="g.closeTime"
                    type="time"
                    class="agms-input"
                    :class="{ 'is-invalid': gErr.closeTime }"
                  />
                  <div v-if="gErr.closeTime" class="agms-error">
                    {{ gErr.closeTime }}
                  </div>
                </div>
                <div class="field span-2">
                  <span class="agms-label">Working days</span>
                  <div class="day-chips">
                    <button
                      v-for="d in days"
                      :key="d"
                      type="button"
                      class="day-chip"
                      :class="{ on: g.workingDays.includes(d) }"
                      :aria-pressed="
                        g.workingDays.includes(d) ? 'true' : 'false'
                      "
                      @click="toggleDay(d)"
                    >
                      {{ d }}
                    </button>
                  </div>
                  <div v-if="gErr.workingDays" class="agms-error">
                    {{ gErr.workingDays }}
                  </div>
                </div>
              </div>
              <div class="form-actions">
                <button
                  v-guest-lock="'Saving settings'"
                  type="submit"
                  class="agms-btn"
                >
                  <i class="bi bi-check2-circle"></i> Save changes
                </button>
              </div>
            </form>
          </GlassPanel>

          <!-- PROFILE -->
          <GlassPanel
            v-else-if="active === 'profile'"
            key="profile"
            title="Administrator Profile"
            icon="bi-person-badge-fill"
            subtitle="How you appear across AGMS"
          >
            <form novalidate @submit.prevent="saveProfile">
              <div class="avatar-row">
                <img
                  :src="pAvatar || avatarFor(pFullName)"
                  alt="Profile picture"
                  class="big-avatar"
                />
                <div>
                  <input
                    ref="fileInput"
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    class="d-none"
                    @change="onAvatar"
                  />
                  <button
                    v-guest-lock="'Changing the photo'"
                    type="button"
                    class="agms-btn agms-btn-ghost agms-btn-sm me-2"
                    @click="fileInput && fileInput.click()"
                  >
                    <i class="bi bi-upload"></i> Upload photo
                  </button>
                  <button
                    v-if="pAvatar"
                    v-guest-lock="'Removing the photo'"
                    type="button"
                    class="agms-btn agms-btn-ghost agms-btn-sm"
                    @click="pAvatar = ''"
                  >
                    <i class="bi bi-trash3"></i> Remove
                  </button>
                  <div class="agms-hint">
                    PNG, JPG or WebP up to 2 MB. Stored in this browser.
                  </div>
                  <div v-if="pErr.avatar" class="agms-error">
                    {{ pErr.avatar }}
                  </div>
                </div>
              </div>
              <div class="form-grid">
                <div class="field">
                  <label class="agms-label" for="p-first">First name</label>
                  <input
                    id="p-first"
                    v-model.trim="p.firstName"
                    class="agms-input"
                    :class="{ 'is-invalid': pErr.firstName }"
                  />
                  <div v-if="pErr.firstName" class="agms-error">
                    {{ pErr.firstName }}
                  </div>
                </div>
                <div class="field">
                  <label class="agms-label" for="p-last">Last name</label>
                  <input
                    id="p-last"
                    v-model.trim="p.lastName"
                    class="agms-input"
                  />
                </div>
                <div class="field">
                  <label class="agms-label" for="p-email">Email</label>
                  <input
                    id="p-email"
                    v-model.trim="p.email"
                    type="email"
                    class="agms-input"
                    :class="{ 'is-invalid': pErr.email }"
                  />
                  <div v-if="pErr.email" class="agms-error">
                    {{ pErr.email }}
                  </div>
                </div>
                <div class="field">
                  <label class="agms-label" for="p-phone">Phone</label>
                  <input
                    id="p-phone"
                    v-model.trim="p.phone"
                    class="agms-input"
                    :class="{ 'is-invalid': pErr.phone }"
                    placeholder="Optional"
                  />
                  <div v-if="pErr.phone" class="agms-error">
                    {{ pErr.phone }}
                  </div>
                </div>
                <div class="field span-2">
                  <label class="agms-label" for="p-bio">Bio</label>
                  <textarea
                    id="p-bio"
                    v-model="p.bio"
                    rows="3"
                    maxlength="240"
                    class="agms-input"
                  ></textarea>
                  <div class="agms-hint">{{ p.bio.length }}/240</div>
                </div>
                <div class="field">
                  <span class="agms-label">Role</span>
                  <div>
                    <span class="agms-chip is-success"
                      ><i class="bi bi-shield-check"></i> Administrator</span
                    >
                  </div>
                </div>
              </div>
              <div class="form-actions">
                <button
                  v-guest-lock="'Saving the profile'"
                  type="submit"
                  class="agms-btn"
                >
                  <i class="bi bi-check2-circle"></i> Save profile
                </button>
              </div>
            </form>
          </GlassPanel>

          <!-- ACCOUNT -->
          <GlassPanel
            v-else-if="active === 'account'"
            key="account"
            title="Account Settings"
            icon="bi-person-gear"
            subtitle="Sign-in identity and your data"
          >
            <form novalidate @submit.prevent="saveAccount">
              <div class="form-grid">
                <div class="field">
                  <label class="agms-label" for="a-user">Username</label>
                  <input
                    id="a-user"
                    v-model.trim="a.username"
                    class="agms-input"
                    :class="{ 'is-invalid': aErr.username }"
                    autocomplete="username"
                  />
                  <div v-if="aErr.username" class="agms-error">
                    {{ aErr.username }}
                  </div>
                  <div class="agms-hint">
                    3–32 letters, numbers, dots, dashes or underscores.
                  </div>
                </div>
                <div class="field">
                  <label class="agms-label" for="a-rec">Recovery email</label>
                  <input
                    id="a-rec"
                    v-model.trim="a.recoveryEmail"
                    type="email"
                    class="agms-input"
                    :class="{ 'is-invalid': aErr.recoveryEmail }"
                    placeholder="Optional"
                  />
                  <div v-if="aErr.recoveryEmail" class="agms-error">
                    {{ aErr.recoveryEmail }}
                  </div>
                </div>
              </div>
              <div class="form-actions">
                <button
                  v-guest-lock="'Saving the account'"
                  type="submit"
                  class="agms-btn"
                >
                  <i class="bi bi-check2-circle"></i> Save account
                </button>
              </div>
            </form>

            <hr class="soft" />
            <h6 class="fw-bold">Your data</h6>
            <p class="text-muted small">
              Settings, demo conversations and activation requests live in this
              browser only.
            </p>
            <div class="d-flex flex-wrap gap-2">
              <button
                type="button"
                class="agms-btn agms-btn-ghost agms-btn-sm"
                @click="exportSettings"
              >
                <i class="bi bi-download"></i> Export settings (JSON)
              </button>
              <button
                v-guest-lock="'Resetting settings'"
                type="button"
                class="agms-btn agms-btn-ghost agms-btn-sm"
                @click="resetAll"
              >
                <i class="bi bi-arrow-counterclockwise"></i> Reset all settings
              </button>
            </div>
          </GlassPanel>

          <!-- NOTIFICATIONS -->
          <GlassPanel
            v-else-if="active === 'notifications'"
            key="notifications"
            title="Notification Preferences"
            icon="bi-bell-fill"
            subtitle="Choose what AGMS tells you about"
          >
            <h6 class="group-title">In-app</h6>
            <ToggleSwitch
              v-model="n.toasts"
              label="Pop-up toasts"
              description="Show success and info toasts. Errors and warnings always appear."
            />
            <ToggleSwitch
              v-model="n.newRegistrations"
              label="New registrations"
              description="When a trainee joins the gym."
            />
            <ToggleSwitch
              v-model="n.payments"
              label="Payments received"
              description="When a subscription payment is completed."
            />
            <ToggleSwitch
              v-model="n.pendingRequests"
              label="Pending activation requests"
              description="When a member is waiting to be activated."
            />
            <ToggleSwitch
              v-model="n.equipment"
              label="Equipment alerts"
              description="When equipment needs repair."
            />
            <ToggleSwitch
              v-model="n.messages"
              label="New messages"
              description="When someone sends you a message."
            />
            <h6 class="group-title mt-4">Email</h6>
            <ToggleSwitch
              v-model="n.weeklyDigest"
              label="Weekly digest"
              description="A summary of members, revenue and activity."
            />
            <ToggleSwitch
              v-model="n.urgentEmail"
              label="Urgent alerts by email"
              description="Only critical issues."
            />
            <p class="agms-hint mt-2">
              <i class="bi bi-info-circle"></i> Preferences are saved now; email
              delivery needs a mail service on the backend.
            </p>
            <div class="form-actions">
              <button
                v-guest-lock="'Saving notification preferences'"
                type="button"
                class="agms-btn"
                @click="saveNotifications"
              >
                <i class="bi bi-check2-circle"></i> Save preferences
              </button>
            </div>
          </GlassPanel>

          <!-- APPEARANCE -->
          <GlassPanel
            v-else-if="active === 'appearance'"
            key="appearance"
            title="Appearance Settings"
            icon="bi-palette-fill"
            subtitle="Premium Dark is the AGMS theme; tune readability and motion"
          >
            <div class="form-grid">
              <div class="field">
                <label class="agms-label" for="ap-font">Text size</label>
                <select id="ap-font" v-model="ap.fontSize" class="agms-input">
                  <option value="small">Small</option>
                  <option value="default">Default</option>
                  <option value="large">Large</option>
                </select>
              </div>
              <div class="field">
                <label class="agms-label" for="ap-den">Layout density</label>
                <select id="ap-den" v-model="ap.density" class="agms-input">
                  <option value="comfortable">Comfortable</option>
                  <option value="compact">Compact</option>
                </select>
              </div>
            </div>
            <ToggleSwitch
              v-model="ap.animations"
              label="Animations"
              description="Page transitions, count-up numbers and chart animations."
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
              <button
                v-guest-lock="'Saving appearance'"
                type="button"
                class="agms-btn"
                @click="saveAppearance"
              >
                <i class="bi bi-check2-circle"></i> Apply &amp; save
              </button>
            </div>
          </GlassPanel>

          <!-- SECURITY -->
          <GlassPanel
            v-else-if="active === 'security'"
            key="security"
            title="Security Settings"
            icon="bi-shield-lock-fill"
            subtitle="Protect the administrator session"
          >
            <div class="field narrow">
              <label class="agms-label" for="s-time"
                >Sign out after inactivity</label
              >
              <select
                id="s-time"
                v-model.number="s.sessionTimeoutMin"
                class="agms-input"
              >
                <option :value="0">Never</option>
                <option :value="15">15 minutes</option>
                <option :value="30">30 minutes</option>
                <option :value="60">1 hour</option>
                <option :value="120">2 hours</option>
              </select>
              <div class="agms-hint">
                Applies to administrator sessions and takes effect immediately
                after saving.
              </div>
            </div>
            <ToggleSwitch
              v-model="s.loginAlerts"
              label="Login alerts"
              description="Record each sign-in in the activity list below."
            />
            <ToggleSwitch
              v-model="s.twoFactor"
              label="Two-factor authentication"
              description="Preference only — enforcement requires an authentication backend."
            />
            <div class="form-actions">
              <button
                v-guest-lock="'Saving security settings'"
                type="button"
                class="agms-btn"
                @click="saveSecurity"
              >
                <i class="bi bi-check2-circle"></i> Save security
              </button>
            </div>

            <hr class="soft" />
            <h6 class="fw-bold">Current session</h6>
            <ul class="kv">
              <li>
                <span>Signed in as</span
                ><strong
                  >{{ auth.session ? auth.session.username : "—" }} ({{
                    auth.isGuest ? "guest" : "administrator"
                  }})</strong
                >
              </li>
              <li>
                <span>Since</span
                ><strong>{{
                  auth.session ? formatDateTime(auth.session.loginAt) : "—"
                }}</strong>
              </li>
              <li>
                <span>Browser</span><strong>{{ info.browser }}</strong>
              </li>
            </ul>
            <h6 class="fw-bold mt-3">Recent sign-ins on this browser</h6>
            <EmptyState
              v-if="!history.length"
              icon="bi-clock-history"
              title="No sign-ins recorded"
            />
            <div v-else class="table-responsive">
              <table
                class="table table-borderless align-middle text-light mb-0 hist-table"
              >
                <thead>
                  <tr>
                    <th>When</th>
                    <th>User</th>
                    <th>Role</th>
                    <th>Browser</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(h, i) in history" :key="i">
                    <td>{{ formatDateTime(h.at) }}</td>
                    <td>{{ h.username }}</td>
                    <td>
                      <span
                        class="agms-chip"
                        :class="
                          h.role === 'guest' ? 'is-warning' : 'is-success'
                        "
                        >{{ h.role }}</span
                      >
                    </td>
                    <td>{{ h.browser }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </GlassPanel>

          <!-- PASSWORD -->
          <GlassPanel
            v-else-if="active === 'password'"
            key="password"
            title="Password Management"
            icon="bi-key-fill"
            subtitle="Choose a strong, unique password"
          >
            <form novalidate class="pw-form" @submit.prevent="changePassword">
              <div class="field">
                <label class="agms-label" for="pw-cur">Current password</label>
                <div class="pw-wrap">
                  <input
                    id="pw-cur"
                    v-model="pw.current"
                    :type="showPw ? 'text' : 'password'"
                    class="agms-input"
                    :class="{ 'is-invalid': pwErr.current }"
                    autocomplete="current-password"
                  />
                </div>
                <div v-if="pwErr.current" class="agms-error">
                  {{ pwErr.current }}
                </div>
              </div>
              <div class="field">
                <label class="agms-label" for="pw-new">New password</label>
                <input
                  id="pw-new"
                  v-model="pw.next"
                  :type="showPw ? 'text' : 'password'"
                  class="agms-input"
                  :class="{ 'is-invalid': pwErr.next }"
                  autocomplete="new-password"
                />
                <div v-if="pwErr.next" class="agms-error">{{ pwErr.next }}</div>
                <div class="strength" :data-score="strength.score">
                  <div class="strength-bar">
                    <span :style="{ width: strength.percent + '%' }"></span>
                  </div>
                  <small>{{
                    pw.next ? strength.label : "Enter a password"
                  }}</small>
                </div>
                <ul class="rules">
                  <li
                    v-for="r in checks"
                    :key="r.key"
                    :class="{ ok: r.passed }"
                  >
                    <i
                      class="bi"
                      :class="r.passed ? 'bi-check-circle-fill' : 'bi-circle'"
                    ></i>
                    {{ r.label }}
                  </li>
                </ul>
              </div>
              <div class="field">
                <label class="agms-label" for="pw-conf"
                  >Confirm new password</label
                >
                <input
                  id="pw-conf"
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
              <div class="agms-hint mb-2">
                <i class="bi bi-info-circle"></i> No password API is connected
                to this app yet, so submitting validates the form but cannot
                change a server-side password. Connect your endpoint in
                <code>stores/auth.js</code>.
              </div>
              <div class="form-actions">
                <button
                  v-guest-lock="'Changing the password'"
                  type="submit"
                  class="agms-btn"
                >
                  <i class="bi bi-key"></i> Update password
                </button>
              </div>
            </form>
          </GlassPanel>

          <!-- SYSTEM -->
          <GlassPanel
            v-else
            key="system"
            title="System Information"
            icon="bi-cpu-fill"
            subtitle="Application, environment and service health"
          >
            <ul class="kv">
              <li>
                <span>Application</span
                ><strong>{{ APP_NAME }} ({{ APP_SHORT }})</strong>
              </li>
              <li>
                <span>Version</span
                ><strong>{{ APP_VERSION }} · {{ APP_RELEASE_DATE }}</strong>
              </li>
              <li>
                <span>Vue</span><strong>{{ vueVersion }}</strong>
              </li>
              <li>
                <span>Browser</span
                ><strong>{{ info.browser }} · {{ info.platform }}</strong>
              </li>
              <li>
                <span>Language / Time zone</span
                ><strong>{{ info.language }} · {{ info.tz }}</strong>
              </li>
              <li>
                <span>Screen</span><strong>{{ info.screen }}</strong>
              </li>
              <li>
                <span>Network</span
                ><strong>{{ online ? "Online" : "Offline" }}</strong>
              </li>
              <li>
                <span>Local storage used</span
                ><strong>{{ info.storage }}</strong>
              </li>
            </ul>

            <div
              class="d-flex align-items-center justify-content-between mt-4 mb-2 flex-wrap gap-2"
            >
              <h6 class="fw-bold m-0">Backend services</h6>
              <button
                type="button"
                class="agms-btn agms-btn-ghost agms-btn-sm"
                :disabled="checking"
                @click="checkServices"
              >
                <i
                  class="bi bi-activity"
                  :class="{ 'agms-spin': checking }"
                ></i>
                {{ checking ? "Checking…" : "Check connectivity" }}
              </button>
            </div>
            <ul class="svc-list">
              <li v-for="svc in API_SERVICES" :key="svc.key">
                <span class="svc-dot" :class="svcClass(svc.key)"></span>
                <div class="svc-main">
                  <strong>{{ svc.name }}</strong
                  ><small>{{ svc.url }}</small>
                </div>
                <span class="svc-state">{{ svcLabel(svc.key) }}</span>
              </li>
            </ul>
            <p class="agms-hint">
              Free-tier hosts may take up to a minute to wake up on the first
              request.
            </p>
          </GlassPanel>
        </transition>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onBeforeUnmount } from "vue";
import { version as vueVersion } from "vue";
import PageHeader from "../components/ui/PageHeader.vue";
import GlassPanel from "../components/ui/GlassPanel.vue";
import ToggleSwitch from "../components/ui/ToggleSwitch.vue";
import EmptyState from "../components/ui/EmptyState.vue";
import { auth, getLoginHistory } from "../stores/auth";
import {
  settings,
  saveSection,
  resetSettings,
  exportSettingsJSON,
  adminFullName,
} from "../stores/settings";
import { guardWrite } from "../composables/useGuest";
import { confirmDialog } from "../stores/confirm";
import { toast } from "../stores/toast";
import { pingService } from "../services/dashboardApi";
import {
  APP_NAME,
  APP_SHORT,
  APP_VERSION,
  APP_RELEASE_DATE,
  API_SERVICES,
} from "../config";
import { localStorageBytes } from "../utils/storage";
import { formatBytes, formatDateTime } from "../utils/format";
import { avatarFor } from "../utils/avatar";
import {
  isEmail,
  isPhone,
  isUsername,
  passwordChecks,
  passwordStrength,
  validateNewPassword,
} from "../utils/validators";

const isGuest = computed(() => auth.isGuest);

const sections = [
  { key: "general", label: "General", icon: "bi-building" },
  { key: "profile", label: "Admin Profile", icon: "bi-person-badge-fill" },
  { key: "account", label: "Account", icon: "bi-person-gear" },
  { key: "notifications", label: "Notifications", icon: "bi-bell-fill" },
  { key: "appearance", label: "Appearance", icon: "bi-palette-fill" },
  { key: "security", label: "Security", icon: "bi-shield-lock-fill" },
  { key: "password", label: "Password", icon: "bi-key-fill" },
  { key: "system", label: "System Info", icon: "bi-cpu-fill" },
];
const active = ref("general");

const days = ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"];
const currencies = ["EGP", "USD", "EUR", "GBP", "SAR", "AED"];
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

// Editable drafts (copies, so unsaved edits never leak into the app) ------
const g = reactive({
  ...settings.general,
  workingDays: [...settings.general.workingDays],
});
const p = reactive({ ...settings.profile });
const a = reactive({ ...settings.account });
const n = reactive({ ...settings.notifications });
const ap = reactive({ ...settings.appearance });
const s = reactive({ ...settings.security });
const gErr = reactive({});
const pErr = reactive({});
const aErr = reactive({});

const clearErrors = (obj) => Object.keys(obj).forEach((k) => delete obj[k]);

function afterSave(ok, label) {
  if (ok) toast.success(label + " saved.");
  else
    toast.error(
      "Couldn't write to browser storage. Is storage blocked or full?"
    );
}

// General --------------------------------------------------------------
function toggleDay(d) {
  const i = g.workingDays.indexOf(d);
  if (i === -1) g.workingDays.push(d);
  else g.workingDays.splice(i, 1);
}

function saveGeneral() {
  if (!guardWrite("Saving settings")) return;
  clearErrors(gErr);
  if (!g.gymName) gErr.gymName = "Gym name is required.";
  if (!isEmail(g.email)) gErr.email = "Enter a valid email address.";
  if (!isPhone(g.phone))
    gErr.phone = "Enter a valid phone number (7–15 digits).";
  if (g.openTime && g.closeTime && g.closeTime <= g.openTime) {
    gErr.closeTime = "Closing time must be after opening time.";
  }
  if (!g.workingDays.length)
    gErr.workingDays = "Select at least one working day.";
  if (Object.keys(gErr).length) {
    toast.error("Please fix the highlighted fields.");
    return;
  }
  afterSave(
    saveSection("general", { ...g, workingDays: [...g.workingDays] }),
    "General settings"
  );
}

// Profile --------------------------------------------------------------
const fileInput = ref(null);
const pAvatar = ref(settings.profile.avatar);
const pFullName = computed(
  () => [p.firstName, p.lastName].filter(Boolean).join(" ") || adminFullName()
);

function onAvatar(event) {
  const file = event.target.files && event.target.files[0];
  event.target.value = "";
  delete pErr.avatar;
  if (!file) return;
  if (!/^image\/(png|jpeg|webp)$/.test(file.type)) {
    pErr.avatar = "Choose a PNG, JPG or WebP image.";
    return;
  }
  if (file.size > 2 * 1024 * 1024) {
    pErr.avatar = "Image must be 2 MB or smaller.";
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const size = 160;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      const side = Math.min(img.width, img.height);
      ctx.drawImage(
        img,
        (img.width - side) / 2,
        (img.height - side) / 2,
        side,
        side,
        0,
        0,
        size,
        size
      );
      pAvatar.value = canvas.toDataURL("image/jpeg", 0.85);
    };
    img.onerror = () => {
      pErr.avatar = "That file couldn't be read as an image.";
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}

function saveProfile() {
  if (!guardWrite("Saving the profile")) return;
  const keep = pErr.avatar;
  clearErrors(pErr);
  if (keep) pErr.avatar = keep;
  if (!p.firstName) pErr.firstName = "First name is required.";
  if (!isEmail(p.email)) pErr.email = "Enter a valid email address.";
  if (p.phone && !isPhone(p.phone)) pErr.phone = "Enter a valid phone number.";
  if (pErr.firstName || pErr.email || pErr.phone) {
    toast.error("Please fix the highlighted fields.");
    return;
  }
  afterSave(saveSection("profile", { ...p, avatar: pAvatar.value }), "Profile");
}

// Account --------------------------------------------------------------
function saveAccount() {
  if (!guardWrite("Saving the account")) return;
  clearErrors(aErr);
  if (!isUsername(a.username))
    aErr.username = "Use 3–32 letters, numbers, . _ or -.";
  if (a.recoveryEmail && !isEmail(a.recoveryEmail))
    aErr.recoveryEmail = "Enter a valid email address.";
  if (Object.keys(aErr).length) {
    toast.error("Please fix the highlighted fields.");
    return;
  }
  afterSave(saveSection("account", { ...a }), "Account");
}

function exportSettings() {
  const blob = new Blob([exportSettingsJSON()], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "agms-settings.json";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  toast.success("Settings exported.");
}

async function resetAll() {
  if (!guardWrite("Resetting settings")) return;
  const ok = await confirmDialog({
    title: "Reset all settings?",
    message:
      "General, profile, notification, appearance and security settings return to their defaults.",
    confirmText: "Reset settings",
  });
  if (!ok) return;
  resetSettings();
  Object.assign(g, settings.general, {
    workingDays: [...settings.general.workingDays],
  });
  Object.assign(p, settings.profile);
  Object.assign(a, settings.account);
  Object.assign(n, settings.notifications);
  Object.assign(ap, settings.appearance);
  Object.assign(s, settings.security);
  pAvatar.value = settings.profile.avatar;
  toast.success("Settings were reset to defaults.");
}

// Notifications / appearance / security -----------------------------------
function saveNotifications() {
  if (!guardWrite("Saving notification preferences")) return;
  afterSave(saveSection("notifications", { ...n }), "Notification preferences");
}
function saveAppearance() {
  if (!guardWrite("Saving appearance")) return;
  afterSave(saveSection("appearance", { ...ap }), "Appearance");
}
function saveSecurity() {
  if (!guardWrite("Saving security settings")) return;
  afterSave(saveSection("security", { ...s }), "Security settings");
}

const history = ref(getLoginHistory());

// Password -------------------------------------------------------------
const pw = reactive({ current: "", next: "", confirm: "" });
const pwErr = reactive({});
const showPw = ref(false);
const checks = computed(() => passwordChecks(pw.next));
const strength = computed(() => passwordStrength(pw.next));

function changePassword() {
  if (!guardWrite("Changing the password")) return;
  clearErrors(pwErr);
  Object.assign(pwErr, validateNewPassword(pw));
  if (Object.keys(pwErr).length) {
    toast.error("Please fix the highlighted fields.");
    return;
  }
  // TODO(api): send { current, next } to the backend and only report success on a 2xx response.
  pw.current = "";
  pw.next = "";
  pw.confirm = "";
  toast.info(
    "The form is valid, but no password API is connected, so nothing was changed on a server.",
    {
      title: "Password not changed",
      duration: 7000,
    }
  );
}

// System ---------------------------------------------------------------
const online = ref(typeof navigator !== "undefined" ? navigator.onLine : true);
const setOnline = () => {
  online.value = navigator.onLine;
};
const info = reactive({
  browser: "—",
  platform: "—",
  language: "—",
  tz: "—",
  screen: "—",
  storage: "—",
});
onMounted(() => {
  const ua = navigator.userAgent;
  const name = /Edg\//.test(ua)
    ? "Edge"
    : /OPR\//.test(ua)
    ? "Opera"
    : /Chrome\//.test(ua)
    ? "Chrome"
    : /Firefox\//.test(ua)
    ? "Firefox"
    : /Safari\//.test(ua)
    ? "Safari"
    : "Unknown";
  info.browser = name;
  info.platform = navigator.platform || "Unknown";
  info.language = navigator.language;
  info.tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  info.screen =
    window.screen.width +
    "×" +
    window.screen.height +
    " @" +
    window.devicePixelRatio +
    "x";
  info.storage = formatBytes(localStorageBytes());
  window.addEventListener("online", setOnline);
  window.addEventListener("offline", setOnline);
});
onBeforeUnmount(() => {
  window.removeEventListener("online", setOnline);
  window.removeEventListener("offline", setOnline);
});

const results = reactive({});
const checking = ref(false);
async function checkServices() {
  checking.value = true;
  API_SERVICES.forEach((svc) => {
    results[svc.key] = { state: "pending" };
  });
  await Promise.all(
    API_SERVICES.map(async (svc) => {
      const r = await pingService(svc.url);
      results[svc.key] = {
        state: r.ok ? "ok" : "error",
        ms: r.ms,
        status: r.status,
      };
    })
  );
  checking.value = false;
}
const svcClass = (key) => (results[key] ? results[key].state : "idle");
const svcLabel = (key) => {
  const r = results[key];
  if (!r) return "Not checked";
  if (r.state === "pending") return "Checking…";
  return r.state === "ok"
    ? "Online · " + r.ms + " ms"
    : r.status
    ? "HTTP " + r.status
    : "Unreachable";
};
</script>

<style scoped>
.settings-page {
  max-width: 1300px;
  margin: 0 auto;
}
.guest-note {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.7rem 1rem;
  margin-bottom: 1rem;
  font-size: 0.88rem;
  color: #ffe2a8;
  border-color: rgba(255, 176, 32, 0.4);
}
.settings-layout {
  display: grid;
  grid-template-columns: 240px minmax(0, 1fr);
  gap: 1.25rem;
  align-items: start;
}
.settings-nav {
  padding: 0.6rem;
  position: sticky;
  top: calc(var(--agms-header-h) + 1rem);
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}
.settings-nav button {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  border: 0;
  background: transparent;
  color: var(--agms-text-dim);
  padding: 0.65rem 0.8rem;
  border-radius: 12px;
  font-weight: 500;
  font-size: 0.9rem;
  text-align: left;
  transition: all 0.2s ease;
}
.settings-nav button:hover {
  background: rgba(255, 255, 255, 0.07);
  color: #fff;
  transform: translateX(3px);
}
.settings-nav button.active {
  background: var(--agms-gradient);
  color: #fff;
  font-weight: 600;
  box-shadow: 0 4px 14px rgba(var(--agms-accent-rgb), 0.4);
}
.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem 1.25rem;
}
.field.span-2 {
  grid-column: span 2;
}
.field.narrow {
  max-width: 360px;
  margin-bottom: 0.5rem;
}
.form-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 1.4rem;
}
.day-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}
.day-chip {
  border: 1px solid var(--agms-border-strong);
  background: var(--agms-surface);
  color: var(--agms-text-dim);
  border-radius: 10px;
  padding: 0.35rem 0.9rem;
  font-weight: 600;
  font-size: 0.82rem;
  transition: all 0.2s ease;
}
.day-chip.on {
  background: var(--agms-gradient);
  border-color: transparent;
  color: #fff;
}
.avatar-row {
  display: flex;
  align-items: center;
  gap: 1.2rem;
  margin-bottom: 1.4rem;
  flex-wrap: wrap;
}
.big-avatar {
  width: 92px;
  height: 92px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid var(--agms-accent-1);
  box-shadow: 0 0 22px rgba(var(--agms-accent-rgb), 0.35);
}
.soft {
  border-color: var(--agms-border);
  opacity: 1;
  margin: 1.6rem 0;
}
.group-title {
  font-size: 0.74rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--agms-accent-1);
  font-weight: 700;
  margin-bottom: 0;
}
.kv {
  list-style: none;
  margin: 0;
  padding: 0;
}
.kv li {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.6rem 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  font-size: 0.9rem;
  flex-wrap: wrap;
}
.kv span {
  color: var(--agms-text-muted);
}
.kv strong {
  text-align: right;
  overflow-wrap: anywhere;
}
.hist-table th {
  color: var(--agms-text-muted);
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}
.hist-table td,
.hist-table th {
  background: transparent;
  color: inherit;
}
.pw-form {
  max-width: 480px;
}
.pw-form .field {
  margin-bottom: 1.1rem;
}
.strength {
  margin-top: 0.55rem;
}
.strength-bar {
  height: 6px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  overflow: hidden;
}
.strength-bar span {
  display: block;
  height: 100%;
  border-radius: 999px;
  transition: width 0.3s ease, background 0.3s ease;
  background: var(--agms-danger);
}
.strength[data-score="2"] .strength-bar span {
  background: var(--agms-warning);
}
.strength[data-score="3"] .strength-bar span {
  background: var(--agms-info);
}
.strength[data-score="4"] .strength-bar span {
  background: var(--agms-success);
}
.strength small {
  color: var(--agms-text-muted);
}
.rules {
  list-style: none;
  margin: 0.6rem 0 0;
  padding: 0;
  font-size: 0.8rem;
  color: var(--agms-text-muted);
}
.rules li {
  padding: 0.12rem 0;
  transition: color 0.2s ease;
}
.rules li.ok {
  color: #6ee7a0;
}
.show-pw {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.85rem;
  color: var(--agms-text-dim);
  margin-bottom: 0.8rem;
}
code {
  color: #ff8aa3;
}
.svc-list {
  list-style: none;
  margin: 0 0 0.5rem;
  padding: 0;
}
.svc-list li {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  padding: 0.65rem 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}
.svc-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}
.svc-main small {
  color: var(--agms-text-muted);
  font-size: 0.72rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.svc-state {
  font-size: 0.8rem;
  color: var(--agms-text-dim);
  white-space: nowrap;
}
.svc-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #6b7280;
  flex: 0 0 auto;
}
.svc-dot.ok {
  background: var(--agms-success);
  box-shadow: 0 0 8px var(--agms-success);
}
.svc-dot.error {
  background: var(--agms-danger);
}
.svc-dot.pending {
  background: var(--agms-warning);
  animation: agms-fade-up 0.8s ease infinite alternate;
}

@media (max-width: 991.98px) {
  .settings-layout {
    grid-template-columns: minmax(0, 1fr);
  }
  .settings-nav {
    position: static;
    flex-direction: row;
    overflow-x: auto;
    gap: 0.3rem;
  }
  .settings-nav button {
    white-space: nowrap;
    flex: 0 0 auto;
  }
}
@media (max-width: 575.98px) {
  .form-grid {
    grid-template-columns: minmax(0, 1fr);
  }
  .field.span-2 {
    grid-column: span 1;
  }
}
</style>
