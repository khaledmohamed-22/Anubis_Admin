// The signed-in member's own registration application.
import { backend } from "./backend";
import { currentActor } from "./actor";
import { isDemoActor, demoReadOnly, demoWait } from "./demoGuard";
import { demoMyApplication } from "../../data/demoMember";

export const applicationService = {
  async getMine() {
    const actor = currentActor();
    if (isDemoActor(actor)) {
      await demoWait();
      return demoMyApplication();
    }
    return backend.getMyApplication(actor);
  },
  replaceDocument: ({ requirementKey, upload }) => {
    const actor = currentActor();
    if (isDemoActor(actor))
      return Promise.reject(demoReadOnly("Replacing a document"));
    return backend.replaceDocument(actor, { requirementKey, upload });
  },
  resubmit: (note) => {
    const actor = currentActor();
    if (isDemoActor(actor)) return Promise.reject(demoReadOnly("Resubmitting"));
    return backend.resubmitApplication(actor, { note });
  },
};
