<template>
  <div class="container-fluid profile-page">
    <PageHeader
      title="My Profile"
      icon="bi-person-vcard-fill"
      subtitle="Your personal details. Only you and gym staff can see them."
    />
    <div class="row g-3">
      <div class="col-12 col-xl-8">
        <GlassPanel title="Personal information" icon="bi-person-fill">
          <MemberProfileForm />
        </GlassPanel>
      </div>
      <div class="col-12 col-xl-4 d-grid gap-3 align-content-start">
        <GlassPanel title="Account" icon="bi-shield-check">
          <dl class="info">
            <dt>Username</dt>
            <dd>{{ auth.session.username }}</dd>
            <dt>Application</dt>
            <dd><StatusBadge :status="auth.session.applicationStatus" /></dd>
            <dt>Membership</dt>
            <dd>
              <StatusBadge
                kind="membership"
                :status="auth.session.membershipStatus"
              />
            </dd>
          </dl>
          <router-link
            to="/member/settings"
            class="agms-btn agms-btn-ghost agms-btn-sm mt-2"
          >
            <i class="bi bi-gear-fill"></i> Account settings
          </router-link>
        </GlassPanel>
      </div>
    </div>
  </div>
</template>

<script setup>
import PageHeader from "../../components/ui/PageHeader.vue";
import GlassPanel from "../../components/ui/GlassPanel.vue";
import StatusBadge from "../../components/member/StatusBadge.vue";
import MemberProfileForm from "../../components/member/MemberProfileForm.vue";
import { auth } from "../../stores/auth";
</script>

<style scoped>
.profile-page {
  padding-bottom: 2rem;
}
.info {
  display: grid;
  grid-template-columns: 100px 1fr;
  gap: 0.6rem 0.75rem;
  margin: 0;
  font-size: 0.9rem;
  align-items: center;
}
.info dt {
  color: var(--agms-text-muted);
  font-weight: 500;
}
.info dd {
  margin: 0;
  overflow-wrap: anywhere;
}
</style>
