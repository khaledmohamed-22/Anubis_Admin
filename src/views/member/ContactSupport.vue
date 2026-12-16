<template>
  <div class="container-fluid support-page">
    <PageHeader
      title="Contact Support"
      icon="bi-headset"
      subtitle="Send a message to the gym's administrators. They reply in your Messages."
    />
    <div class="row g-3">
      <div class="col-12 col-lg-7">
        <GlassPanel title="New message" icon="bi-envelope-fill">
          <form novalidate @submit.prevent="send">
            <div class="mb-3">
              <label class="agms-label" for="cs-topic">Topic</label>
              <select id="cs-topic" v-model="topic" class="agms-input">
                <option v-for="t in topics" :key="t" :value="t">{{ t }}</option>
              </select>
            </div>
            <div class="mb-3">
              <label class="agms-label" for="cs-msg">Message</label>
              <textarea
                id="cs-msg"
                v-model="message"
                rows="6"
                maxlength="2000"
                class="agms-input"
                :class="{ 'is-invalid': error }"
                placeholder="How can we help?"
              ></textarea>
              <div class="d-flex justify-content-between">
                <div v-if="error" class="agms-error">{{ error }}</div>
                <small class="agms-hint ms-auto"
                  >{{ message.length }}/2000</small
                >
              </div>
            </div>
            <button type="submit" class="agms-btn" :disabled="sending">
              <span
                v-if="sending"
                class="spinner-border spinner-border-sm me-2"
                aria-hidden="true"
              ></span>
              <i v-else class="bi bi-send-fill"></i> Send message
            </button>
          </form>
        </GlassPanel>
      </div>
      <div class="col-12 col-lg-5 d-grid gap-3 align-content-start">
        <GlassPanel title="Other ways to get help" icon="bi-life-preserver">
          <ul class="help">
            <li>
              <i class="bi bi-chat-left-text-fill"></i>
              <router-link to="/member/messages"
                >Open your conversation</router-link
              >
            </li>
            <li>
              <i class="bi bi-clipboard2-check-fill"></i>
              <router-link to="/member/application-status"
                >Check your application status</router-link
              >
            </li>
            <li>
              <i class="bi bi-folder-fill"></i>
              <router-link to="/member/documents"
                >Review your documents</router-link
              >
            </li>
          </ul>
        </GlassPanel>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import PageHeader from "../../components/ui/PageHeader.vue";
import GlassPanel from "../../components/ui/GlassPanel.vue";
import { conversationService } from "../../services/member/conversationService";
import { guardWrite } from "../../composables/useGuest";
import { toast } from "../../stores/toast";

const router = useRouter();
const topics = [
  "My application",
  "My documents",
  "Membership and plans",
  "Payments",
  "Something else",
];
const topic = ref(topics[0]);
const message = ref("");
const error = ref("");
const sending = ref(false);

async function send() {
  if (!guardWrite("Sending a message", { allowMembers: true })) return;
  error.value = "";
  if (message.value.trim().length < 5) {
    error.value = "Please write a little more so we can help.";
    return;
  }
  sending.value = true;
  try {
    await conversationService.send({
      text: `[${topic.value}] ${message.value.trim()}`,
    });
    toast.success("Message sent. Replies appear in your Messages.");
    message.value = "";
    router.push("/member/messages");
  } catch (e) {
    error.value = e.message || "Your message could not be sent.";
  } finally {
    sending.value = false;
  }
}
</script>

<style scoped>
.support-page {
  padding-bottom: 2rem;
}
.help {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 0.7rem;
}
.help i {
  color: var(--agms-accent-1);
  margin-right: 0.5rem;
}
.help a {
  color: var(--agms-text);
  text-decoration: none;
}
.help a:hover {
  color: #ff8aa3;
}
</style>
