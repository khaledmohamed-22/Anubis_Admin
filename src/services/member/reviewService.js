// Administrator application review. Guests only ever see labelled sample data,
// never real members' personal details or documents.
import { backend } from "./backend";
import { currentActor } from "./actor";
import { demoApplications } from "../../data/demoApplications";

export const reviewService = {
  async list() {
    const actor = currentActor();
    if (actor && actor.role === "guest") return demoApplications();
    return backend.listApplications(actor);
  },
  review: (input) => backend.reviewApplication(currentActor(), input),
  setDocumentStatus: (input) =>
    backend.setDocumentStatus(currentActor(), input),
  preview: ({ applicationId, documentId }) =>
    backend.getDocumentPreview(currentActor(), { applicationId, documentId }),
  pendingCount: () => backend.pendingApplicationCount(),
  counts: () => backend.applicationCounts(),
};
