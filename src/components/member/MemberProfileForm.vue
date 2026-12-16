<template>
  <form class="profile-form" novalidate @submit.prevent="save">
    <div class="d-flex align-items-center gap-3 mb-4 flex-wrap">
      <img :src="avatarSrc" alt="Profile picture" class="avatar" />
      <div>
        <div class="d-flex gap-2 flex-wrap">
          <button
            type="button"
            class="agms-btn agms-btn-ghost agms-btn-sm"
            :disabled="saving"
            @click="$refs.file.click()"
          >
            <i class="bi bi-camera-fill"></i> Change photo
          </button>
          <button
            v-if="form.avatar"
            type="button"
            class="agms-btn agms-btn-ghost agms-btn-sm"
            :disabled="saving"
            @click="form.avatar = ''"
          >
            Remove
          </button>
        </div>
        <small class="agms-hint d-block mt-1"
          >JPG, PNG or WebP. It is resized to a small square.</small
        >
        <div v-if="errors.avatar" class="agms-error">{{ errors.avatar }}</div>
      </div>
      <input
        ref="file"
        type="file"
        class="d-none"
        accept="image/jpeg,image/png,image/webp"
        @change="pickAvatar"
      />
    </div>

    <div class="row g-3">
      <div class="col-12 col-md-6">
        <label class="agms-label" for="mp-fn">First name</label>
        <input
          id="mp-fn"
          v-model.trim="form.firstName"
          class="agms-input"
          :class="{ 'is-invalid': errors.firstName }"
          autocomplete="given-name"
        />
        <div v-if="errors.firstName" class="agms-error">
          {{ errors.firstName }}
        </div>
      </div>
      <div class="col-12 col-md-6">
        <label class="agms-label" for="mp-ln">Last name</label>
        <input
          id="mp-ln"
          v-model.trim="form.lastName"
          class="agms-input"
          :class="{ 'is-invalid': errors.lastName }"
          autocomplete="family-name"
        />
        <div v-if="errors.lastName" class="agms-error">
          {{ errors.lastName }}
        </div>
      </div>
      <div class="col-12 col-md-6">
        <label class="agms-label" for="mp-em">Email</label>
        <input
          id="mp-em"
          v-model.trim="form.email"
          type="email"
          class="agms-input"
          :class="{ 'is-invalid': errors.email }"
          autocomplete="email"
        />
        <div v-if="errors.email" class="agms-error">{{ errors.email }}</div>
      </div>
      <div class="col-12 col-md-6">
        <label class="agms-label" for="mp-ph">Phone</label>
        <input
          id="mp-ph"
          v-model.trim="form.phone"
          type="tel"
          class="agms-input"
          :class="{ 'is-invalid': errors.phone }"
          autocomplete="tel"
        />
        <div v-if="errors.phone" class="agms-error">{{ errors.phone }}</div>
      </div>
      <div class="col-12 col-md-6">
        <label class="agms-label" for="mp-dob">Date of birth</label>
        <input
          id="mp-dob"
          v-model="form.dateOfBirth"
          type="date"
          class="agms-input"
          :max="today"
        />
      </div>
      <div class="col-12 col-md-6">
        <label class="agms-label" for="mp-gd">Gender</label>
        <select id="mp-gd" v-model="form.gender" class="agms-input">
          <option value="">Prefer not to say</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
        </select>
      </div>
      <div class="col-12">
        <label class="agms-label" for="mp-bio">About me (optional)</label>
        <textarea
          id="mp-bio"
          v-model="form.bio"
          rows="3"
          maxlength="300"
          class="agms-input"
        ></textarea>
        <small class="agms-hint">{{ form.bio.length }}/300</small>
      </div>
    </div>

    <div class="d-flex gap-2 mt-4 flex-wrap">
      <button type="submit" class="agms-btn" :disabled="saving || !dirty">
        <span
          v-if="saving"
          class="spinner-border spinner-border-sm me-2"
          aria-hidden="true"
        ></span>
        Save changes
      </button>
      <button
        type="button"
        class="agms-btn agms-btn-ghost"
        :disabled="saving || !dirty"
        @click="reset"
      >
        Discard
      </button>
    </div>
  </form>
</template>

<script setup>
import { ref, reactive, computed, watch } from "vue";
import { auth } from "../../stores/auth";
import { memberProfileService } from "../../services/member/memberProfileService";
import { guardWrite } from "../../composables/useGuest";
import { toast } from "../../stores/toast";
import { isEmail, isPhone } from "../../utils/validators";
import { resizeImageToDataURL } from "../../utils/image";
import { avatarFor } from "../../utils/avatar";

const today = new Date().toISOString().slice(0, 10);
const saving = ref(false);
const errors = reactive({});
const form = reactive({
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  dateOfBirth: "",
  gender: "",
  bio: "",
  avatar: "",
});

function fromSession() {
  const p = auth.session.profile || {};
  Object.keys(form).forEach((k) => {
    form[k] = p[k] || "";
  });
}
fromSession();
watch(
  () => auth.session && auth.session.profile,
  () => {
    if (!dirty.value) fromSession();
  }
);

const dirty = computed(() => {
  const p = (auth.session && auth.session.profile) || {};
  return Object.keys(form).some((k) => (form[k] || "") !== (p[k] || ""));
});
const avatarSrc = computed(
  () =>
    form.avatar ||
    avatarFor(`${form.firstName} ${form.lastName}`.trim() || "Member")
);

function reset() {
  fromSession();
  Object.keys(errors).forEach((k) => delete errors[k]);
}

async function pickAvatar(event) {
  const file = event.target.files && event.target.files[0];
  event.target.value = "";
  delete errors.avatar;
  if (!file) return;
  try {
    form.avatar = await resizeImageToDataURL(file);
  } catch (e) {
    errors.avatar = e.message;
  }
}

async function save() {
  if (!guardWrite("Saving your profile", { allowMembers: true })) return;
  Object.keys(errors).forEach((k) => delete errors[k]);
  if (!form.firstName) errors.firstName = "Enter your first name.";
  if (!form.lastName) errors.lastName = "Enter your last name.";
  if (!isEmail(form.email)) errors.email = "Enter a valid email address.";
  if (!isPhone(form.phone)) errors.phone = "Enter a valid phone number.";
  if (Object.keys(errors).length) return;

  saving.value = true;
  try {
    await memberProfileService.update(auth.session.userId, { ...form });
    toast.success("Your profile was updated.");
  } catch (e) {
    if (e.code === "email_taken") errors.email = e.message;
    toast.error(e.message || "Your profile could not be saved.");
  } finally {
    saving.value = false;
  }
}
</script>

<style scoped>
.avatar {
  width: 84px;
  height: 84px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid var(--agms-accent-1);
}
</style>
