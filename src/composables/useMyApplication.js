// The signed-in member's application, kept fresh when the backend changes
// (for example an administrator approves it while the page is open).
import { ref, watch, onMounted } from "vue";
import { applicationService } from "../services/member/applicationService";
import { backendRevision } from "../stores/backendSync";

export function useMyApplication() {
  const application = ref(null);
  const loading = ref(true);
  const error = ref("");

  async function load({ quiet = false } = {}) {
    if (!quiet) loading.value = true;
    error.value = "";
    try {
      application.value = await applicationService.getMine();
    } catch (e) {
      error.value = e.message || "Your application could not be loaded.";
    } finally {
      loading.value = false;
    }
  }

  onMounted(load);
  watch(backendRevision, () => load({ quiet: true }));
  return { application, loading, error, load };
}
