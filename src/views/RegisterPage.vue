<template>
  <div class="member-page">
    <BackButton />
    <AuthShell
      wide
      title="Join Anubis Gym"
      subtitle="Create your member account in four short steps"
    >
      <!-- Stepper -->
      <ol class="stepper" aria-label="Registration steps">
        <li
          v-for="(s, i) in steps"
          :key="s.key"
          :class="{ current: i === step, done: i < step }"
          :aria-current="i === step ? 'step' : undefined"
        >
          <span class="s-dot"
            ><i v-if="i < step" class="bi bi-check-lg"></i
            ><template v-else>{{ i + 1 }}</template></span
          >
          <span class="s-label">{{ s.label }}</span>
        </li>
      </ol>

      <form class="auth-form" novalidate @submit.prevent="next">
        <div v-if="submitError" class="auth-alert" role="alert">
          <i class="bi bi-exclamation-circle-fill me-2"></i>{{ submitError }}
        </div>

        <transition name="fade" mode="out-in">
          <!-- STEP 1: personal -->
          <div v-if="step === 0" key="s0" class="row g-3">
            <div class="col-12 col-md-6">
              <label class="auth-label" for="fn">First name *</label>
              <input
                id="fn"
                v-model.trim="form.firstName"
                class="auth-input no-icon"
                :class="{ 'is-invalid': errors.firstName }"
                autocomplete="given-name"
              />
              <div v-if="errors.firstName" class="auth-error">
                {{ errors.firstName }}
              </div>
            </div>
            <div class="col-12 col-md-6">
              <label class="auth-label" for="ln">Last name *</label>
              <input
                id="ln"
                v-model.trim="form.lastName"
                class="auth-input no-icon"
                :class="{ 'is-invalid': errors.lastName }"
                autocomplete="family-name"
              />
              <div v-if="errors.lastName" class="auth-error">
                {{ errors.lastName }}
              </div>
            </div>
            <div class="col-12 col-md-6">
              <label class="auth-label" for="em">Email *</label>
              <input
                id="em"
                v-model.trim="form.email"
                type="email"
                class="auth-input no-icon"
                :class="{ 'is-invalid': errors.email }"
                autocomplete="email"
              />
              <div v-if="errors.email" class="auth-error">
                {{ errors.email }}
              </div>
            </div>
            <div class="col-12 col-md-6">
              <label class="auth-label" for="ph">Phone *</label>
              <input
                id="ph"
                v-model.trim="form.phone"
                type="tel"
                class="auth-input no-icon"
                :class="{ 'is-invalid': errors.phone }"
                autocomplete="tel"
                placeholder="+20 100 000 0000"
              />
              <div v-if="errors.phone" class="auth-error">
                {{ errors.phone }}
              </div>
            </div>
            <div class="col-12 col-md-6">
              <label class="auth-label" for="dob">Date of birth *</label>
              <input
                id="dob"
                v-model="form.dateOfBirth"
                type="date"
                :max="today"
                class="auth-input no-icon"
                :class="{ 'is-invalid': errors.dateOfBirth }"
                autocomplete="bday"
              />
              <div v-if="errors.dateOfBirth" class="auth-error">
                {{ errors.dateOfBirth }}
              </div>
            </div>
            <div class="col-12 col-md-6">
              <label class="auth-label" for="gd">Gender (optional)</label>
              <select id="gd" v-model="form.gender" class="auth-input no-icon">
                <option value="">Prefer not to say</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>
          </div>

          <!-- STEP 2: account -->
          <div v-else-if="step === 1" key="s1" class="row g-3">
            <div class="col-12">
              <label class="auth-label" for="un">Username (optional)</label>
              <input
                id="un"
                v-model.trim="form.username"
                class="auth-input no-icon"
                :class="{ 'is-invalid': errors.username }"
                autocomplete="username"
                placeholder="Leave empty to sign in with your email"
              />
              <div v-if="errors.username" class="auth-error">
                {{ errors.username }}
              </div>
            </div>
            <div class="col-12 col-md-6">
              <label class="auth-label" for="pw">Password *</label>
              <div class="auth-field mb-0">
                <input
                  id="pw"
                  v-model="form.password"
                  :type="showPw ? 'text' : 'password'"
                  class="auth-input no-icon has-toggle"
                  :class="{ 'is-invalid': errors.password }"
                  autocomplete="new-password"
                />
                <button
                  type="button"
                  class="auth-toggle"
                  :aria-label="showPw ? 'Hide password' : 'Show password'"
                  @click="showPw = !showPw"
                >
                  <i
                    class="bi"
                    :class="showPw ? 'bi-eye-slash-fill' : 'bi-eye-fill'"
                  ></i>
                </button>
              </div>
              <div v-if="errors.password" class="auth-error">
                {{ errors.password }}
              </div>
            </div>
            <div class="col-12 col-md-6">
              <label class="auth-label" for="pw2">Confirm password *</label>
              <input
                id="pw2"
                v-model="form.confirm"
                :type="showPw ? 'text' : 'password'"
                class="auth-input no-icon"
                :class="{ 'is-invalid': errors.confirm }"
                autocomplete="new-password"
              />
              <div v-if="errors.confirm" class="auth-error">
                {{ errors.confirm }}
              </div>
            </div>

            <div class="col-12">
              <div class="meter" aria-hidden="true">
                <div
                  class="meter-bar"
                  :class="'s' + strength.score"
                  :style="{ width: strength.percent + '%' }"
                ></div>
              </div>
              <div class="small mb-2" :class="'t' + strength.score">
                Password strength: <strong>{{ strength.label }}</strong>
              </div>
              <ul class="rules">
                <li v-for="c in checks" :key="c.key" :class="{ ok: c.passed }">
                  <i
                    class="bi"
                    :class="c.passed ? 'bi-check-circle-fill' : 'bi-circle'"
                  ></i>
                  {{ c.label }}
                </li>
              </ul>
            </div>

            <div class="col-12">
              <label class="terms">
                <input v-model="form.terms" type="checkbox" />
                <span>
                  I accept the
                  <button
                    type="button"
                    class="auth-link"
                    @click="termsOpen = true"
                  >
                    terms and conditions</button
                  >.
                </span>
              </label>
              <div v-if="errors.terms" class="auth-error">
                {{ errors.terms }}
              </div>
            </div>
          </div>

          <!-- STEP 3: documents -->
          <div v-else-if="step === 2" key="s2">
            <p class="small text-white-50">
              Upload the documents below. Accepted: PDF, JPG, PNG or WebP up to
              {{ rules.maxMB }} MB. Required documents must be added before you
              can continue.
            </p>
            <div class="d-grid gap-3">
              <DocumentUploader
                v-for="r in requirements"
                :key="r.key"
                v-model="uploads[r.key]"
                :requirement="r"
                :disabled="submitting"
              />
            </div>
            <div v-if="errors.documents" class="auth-error mt-2">
              {{ errors.documents }}
            </div>
          </div>

          <!-- STEP 4: review -->
          <div v-else key="s3" class="review">
            <section class="r-block">
              <header>
                <h6>Personal information</h6>
                <button type="button" class="auth-link" @click="step = 0">
                  Edit
                </button>
              </header>
              <dl>
                <dt>Name</dt>
                <dd>{{ form.firstName }} {{ form.lastName }}</dd>
                <dt>Email</dt>
                <dd>{{ form.email }}</dd>
                <dt>Phone</dt>
                <dd>{{ form.phone }}</dd>
                <dt>Date of birth</dt>
                <dd>{{ form.dateOfBirth }}</dd>
                <dt>Gender</dt>
                <dd>{{ form.gender || "Not specified" }}</dd>
              </dl>
            </section>
            <section class="r-block">
              <header>
                <h6>Account</h6>
                <button type="button" class="auth-link" @click="step = 1">
                  Edit
                </button>
              </header>
              <dl>
                <dt>Sign-in</dt>
                <dd>{{ form.username || form.email }}</dd>
                <dt>Password</dt>
                <dd>••••••••</dd>
                <dt>Terms</dt>
                <dd>Accepted</dd>
              </dl>
            </section>
            <section class="r-block">
              <header>
                <h6>Documents</h6>
                <button type="button" class="auth-link" @click="step = 2">
                  Edit
                </button>
              </header>
              <ul class="docs">
                <li v-for="r in requirements" :key="r.key">
                  <i
                    class="bi"
                    :class="
                      uploads[r.key]
                        ? 'bi-file-earmark-check-fill text-success'
                        : 'bi-dash-circle text-white-50'
                    "
                  ></i>
                  <span>{{ r.label }}</span>
                  <span class="text-white-50 small ms-auto text-truncate">
                    {{
                      uploads[r.key]
                        ? uploads[r.key].name +
                          " · " +
                          formatBytes(uploads[r.key].size)
                        : "Not provided"
                    }}
                  </span>
                </li>
              </ul>
            </section>
            <p class="small text-white-50 mb-0">
              After you submit, your application is created with the status
              <strong>Pending review</strong>. An administrator must approve it
              before it is accepted.
            </p>
          </div>
        </transition>

        <div class="d-flex justify-content-between gap-2 mt-4 flex-wrap">
          <button
            v-if="step > 0"
            type="button"
            class="auth-btn-ghost"
            :disabled="submitting || checking"
            @click="back"
          >
            <i class="bi bi-arrow-left"></i> Back
          </button>
          <router-link
            v-else
            to="/member/login"
            class="auth-btn-ghost text-decoration-none"
          >
            I already have an account
          </router-link>
          <button
            type="submit"
            class="auth-btn"
            :disabled="submitting || checking"
          >
            <span
              v-if="submitting || checking"
              class="spinner-border spinner-border-sm me-2"
              aria-hidden="true"
            ></span>
            {{
              step === steps.length - 1
                ? submitting
                  ? "Submitting..."
                  : "Submit application"
                : "Continue"
            }}
            <i
              v-if="step < steps.length - 1 && !checking"
              class="bi bi-arrow-right ms-1"
            ></i>
          </button>
        </div>

        <p v-if="usingMockBackend" class="dev-note">
          <i class="bi bi-flask-fill"></i>
          Development backend: this application is saved in this browser only,
          and uploaded files are kept in memory for this session.
        </p>
        <div class="text-center mt-3">
          <router-link to="/" class="auth-link">Back to website</router-link>
        </div>
      </form>

      <!-- Terms -->
      <transition name="modal-fx">
        <div
          v-if="termsOpen"
          class="agms-modal-backdrop"
          @mousedown.self="termsOpen = false"
        >
          <div
            class="agms-modal terms-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Terms and conditions"
          >
            <div class="d-flex justify-content-between align-items-center mb-3">
              <h5 class="m-0 fw-bold">Terms and conditions</h5>
              <button
                type="button"
                class="btn-close btn-close-white"
                aria-label="Close"
                @click="termsOpen = false"
              ></button>
            </div>
            <p class="agms-hint">
              Sample text. The gym should replace it with its own terms before
              launch.
            </p>
            <ol class="small">
              <li>
                You confirm that the information and documents you provide are
                accurate.
              </li>
              <li>
                Your application is reviewed by gym staff and may be approved or
                rejected.
              </li>
              <li>
                Your personal information is used only to manage your
                membership.
              </li>
              <li>You follow the gym's safety rules and staff instructions.</li>
            </ol>
            <button
              type="button"
              class="auth-btn w-100 mt-2"
              @click="acceptTerms"
            >
              I understand and accept
            </button>
          </div>
        </div>
      </transition>
    </AuthShell>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onBeforeUnmount } from "vue";
import { useRouter } from "vue-router";
import AuthShell from "../components/auth/AuthShell.vue";
import DocumentUploader from "../components/member/DocumentUploader.vue";
import { memberAuthService } from "../services/member/memberAuthService";
import { documentService } from "../services/member/documentService";
import { usingMockBackend } from "../services/member/backend";
import { startMemberSessionFromSnapshot } from "../stores/auth";
import { toast } from "../stores/toast";
import { REGISTRATION_RULES } from "../config";
import {
  isEmail,
  isPhone,
  isUsername,
  passwordChecks,
  passwordStrength,
} from "../utils/validators";
import { formatBytes } from "../utils/format";
import BackButton from "../components/BackButton.vue";

const router = useRouter();
const steps = [
  { key: "personal", label: "Personal" },
  { key: "account", label: "Account" },
  { key: "documents", label: "Documents" },
  { key: "review", label: "Review" },
];
const requirements = documentService.requirements();
const rules = documentService.rules();

const step = ref(0);
const showPw = ref(false);
const termsOpen = ref(false);
const checking = ref(false);
const submitting = ref(false);
const submitError = ref("");
const errors = reactive({});
const today = new Date().toISOString().slice(0, 10);

const form = reactive({
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  dateOfBirth: "",
  gender: "",
  username: "",
  password: "",
  confirm: "",
  terms: false,
});
const uploads = reactive(
  Object.fromEntries(requirements.map((r) => [r.key, null]))
);

const checks = computed(() => passwordChecks(form.password));
const strength = computed(() => passwordStrength(form.password));

function clearErrors() {
  Object.keys(errors).forEach((k) => delete errors[k]);
}

function ageOf(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  const now = new Date();
  let age = now.getFullYear() - d.getFullYear();
  const m = now.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age -= 1;
  return age;
}

function validate(i) {
  clearErrors();
  if (i === 0) {
    if (!form.firstName) errors.firstName = "Enter your first name.";
    if (!form.lastName) errors.lastName = "Enter your last name.";
    if (!isEmail(form.email)) errors.email = "Enter a valid email address.";
    if (!isPhone(form.phone)) errors.phone = "Enter a valid phone number.";
    const age = ageOf(form.dateOfBirth);
    if (!form.dateOfBirth || age === null) {
      errors.dateOfBirth = "Enter your date of birth.";
    } else if (age < REGISTRATION_RULES.minAge) {
      errors.dateOfBirth = `Members must be at least ${REGISTRATION_RULES.minAge} years old.`;
    } else if (age > REGISTRATION_RULES.maxAge) {
      errors.dateOfBirth = "Check the date of birth.";
    }
  }
  if (i === 1) {
    if (form.username && !isUsername(form.username)) {
      errors.username =
        "3-32 characters: letters, numbers, dot, dash or underscore.";
    }
    if (checks.value.some((c) => !c.passed))
      errors.password = "Your password doesn't meet all requirements.";
    if (!form.confirm) errors.confirm = "Confirm your password.";
    else if (form.confirm !== form.password)
      errors.confirm = "Passwords do not match.";
    if (!form.terms) errors.terms = "You must accept the terms to continue.";
  }
  if (i === 2) {
    const missing = requirements.filter((r) => r.required && !uploads[r.key]);
    if (missing.length) {
      errors.documents = `Please upload: ${missing
        .map((m) => m.label)
        .join(", ")}.`;
    }
  }
  return Object.keys(errors).length === 0;
}

async function next() {
  submitError.value = "";
  if (!validate(step.value)) return;

  if (step.value === 0 || step.value === 1) {
    checking.value = true;
    try {
      const taken = await memberAuthService.checkAvailability({
        email: step.value === 0 ? form.email : "",
        username: step.value === 1 ? form.username : "",
      });
      if (taken.email) {
        errors.email = "An account with this email already exists.";
        return;
      }
      if (taken.username) {
        errors.username = "This username is already taken.";
        return;
      }
    } catch (e) {
      submitError.value =
        e.message || "Could not check availability. Try again.";
      return;
    } finally {
      checking.value = false;
    }
  }

  if (step.value < steps.length - 1) {
    step.value += 1;
    return;
  }
  await submit();
}

function back() {
  submitError.value = "";
  clearErrors();
  if (step.value > 0) step.value -= 1;
}

function acceptTerms() {
  form.terms = true;
  delete errors.terms;
  termsOpen.value = false;
}

async function submit() {
  submitting.value = true;
  try {
    const snapshot = await memberAuthService.register({
      profile: {
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        phone: form.phone,
        dateOfBirth: form.dateOfBirth,
        gender: form.gender,
      },
      username: form.username,
      password: form.password,
      uploads: requirements.map((r) => uploads[r.key]).filter(Boolean),
    });
    // Only reached when the service confirmed the application was created.
    form.password = "";
    form.confirm = "";
    submitted = true;
    startMemberSessionFromSnapshot(snapshot);
    await router.push("/member/application-status");
    toast.success("Your application was submitted and is pending review.", {
      title: "Application received",
    });
  } catch (e) {
    submitError.value = e.message || "Your application could not be submitted.";
    if (e.code === "email_taken") {
      step.value = 0;
      errors.email = e.message;
    } else if (e.code === "username_taken") {
      step.value = 1;
      errors.username = e.message;
    } else if (e.code === "missing_documents" || e.code === "upload_expired") {
      step.value = 2;
    }
  } finally {
    submitting.value = false;
  }
}

// Uploads that were never submitted are discarded when leaving the page.
let submitted = false;
onBeforeUnmount(() => {
  if (submitted) return;
  Object.values(uploads).forEach((u) => u && documentService.discard(u.id));
});
</script>

<style scoped>
.stepper {
  list-style: none;
  display: flex;
  justify-content: space-between;
  padding: 0;
  margin: 0 0 1.75rem;
}
.stepper li {
  flex: 1;
  text-align: center;
  position: relative;
  color: #8b929b;
  font-size: 0.8rem;
}
.stepper li::before {
  content: "";
  position: absolute;
  top: 16px;
  left: -50%;
  width: 100%;
  height: 2px;
  background: rgba(255, 255, 255, 0.15);
}
.stepper li:first-child::before {
  display: none;
}
.stepper li.done::before,
.stepper li.current::before {
  background: linear-gradient(90deg, #ff4b2b, #ff416c);
}
.s-dot {
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: #1b1b20;
  border: 2px solid rgba(255, 255, 255, 0.25);
  font-weight: 700;
  margin-bottom: 0.3rem;
  transition: all 0.3s ease;
}
.stepper li.done .s-dot {
  background: linear-gradient(135deg, #ff4b2b, #ff416c);
  border-color: transparent;
  color: #fff;
}
.stepper li.current .s-dot {
  border-color: #ff416c;
  color: #fff;
  box-shadow: 0 0 0 4px rgba(255, 65, 108, 0.22);
}
.stepper li.current,
.stepper li.done {
  color: #fff;
  font-weight: 600;
}
.s-label {
  display: block;
}
.meter {
  height: 6px;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.1);
  overflow: hidden;
  margin-bottom: 0.4rem;
}
.meter-bar {
  height: 100%;
  border-radius: 6px;
  transition: width 0.3s ease, background 0.3s ease;
}
.meter-bar.s0,
.meter-bar.s1 {
  background: var(--agms-danger);
}
.meter-bar.s2 {
  background: var(--agms-warning);
}
.meter-bar.s3 {
  background: var(--agms-info);
}
.meter-bar.s4 {
  background: var(--agms-success);
}
.t0,
.t1 {
  color: #ff8a96;
}
.t2 {
  color: #ffd27a;
}
.t3 {
  color: #8fd8fb;
}
.t4 {
  color: #7fe3a8;
}
.rules {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 0.2rem 1rem;
  font-size: 0.82rem;
  color: #9aa3ad;
}
.rules li.ok {
  color: #7fe3a8;
}
.terms {
  display: flex;
  gap: 0.6rem;
  align-items: flex-start;
  font-size: 0.88rem;
  color: #d0d4da;
}
.terms input {
  accent-color: #ff416c;
  margin-top: 0.2rem;
  width: 16px;
  height: 16px;
}
.review .r-block {
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 14px;
  padding: 0.9rem 1rem;
  margin-bottom: 0.8rem;
}
.r-block header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.4rem;
}
.r-block h6 {
  margin: 0;
  font-weight: 700;
}
.r-block dl {
  display: grid;
  grid-template-columns: 120px 1fr;
  gap: 0.25rem 0.75rem;
  margin: 0;
  font-size: 0.88rem;
}
.r-block dt {
  color: #9aa3ad;
  font-weight: 500;
}
.r-block dd {
  margin: 0;
  overflow-wrap: anywhere;
}
.docs {
  list-style: none;
  padding: 0;
  margin: 0;
}
.docs li {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.3rem 0;
  font-size: 0.88rem;
  min-width: 0;
}
.dev-note {
  margin: 1.25rem 0 0;
  text-align: center;
  font-size: 0.74rem;
  color: #8b929b;
}
.terms-modal {
  max-width: 460px;
  padding: 1.5rem;
  text-align: left;
}
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(8px);
}
@media (max-width: 480px) {
  .s-label {
    font-size: 0.68rem;
  }
  .r-block dl {
    grid-template-columns: 95px 1fr;
  }
}
.member-page {
  position: relative;
}
.member-page > :deep(*:not(.back-btn)) {
  box-sizing: border-box;
  padding-top: calc(76px + env(safe-area-inset-top, 0px)) !important;
}
</style>
