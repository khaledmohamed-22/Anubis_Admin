<template>
  <div v-if="labels.length" class="sample-banner" role="status">
    <i class="bi bi-flask-fill"></i>
    <span>
      <strong>Sample data:</strong> the server for {{ labels.join(", ") }} could
      not be reached, so example content is shown. Nothing here is saved.
    </span>
    <button type="button" class="sample-retry" @click="retry">
      <i class="bi bi-arrow-clockwise"></i> Retry
    </button>
  </div>
</template>

<script setup>
import { sampleLabels as labels } from "../../stores/sampleData";

// Pages load their data when opened, so reloading the page retries every request.
const retry = () => window.location.reload();
</script>

<style scoped>
.sample-banner {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  flex-wrap: wrap;
  padding: 0.45rem 1.25rem;
  font-size: 0.85rem;
  color: #ffe2a8;
  background: rgba(255, 176, 32, 0.12);
  border-bottom: 1px solid rgba(255, 176, 32, 0.3);
}
.sample-retry {
  margin-left: auto;
  border: 1px solid rgba(255, 176, 32, 0.5);
  background: transparent;
  color: #ffd27a;
  border-radius: 999px;
  padding: 0.15rem 0.7rem;
  font-size: 0.8rem;
}
.sample-retry:hover {
  background: rgba(255, 176, 32, 0.18);
}
</style>
