// Membership and subscription inquiries. Payment activation is NOT handled here.
import { backend } from "./backend";
import { currentActor } from "./actor";
import { isDemoActor, demoReadOnly, demoWait } from "./demoGuard";
import { demoMembership } from "../../data/demoMember";

export const membershipService = {
  async get(userId) {
    const actor = currentActor();
    if (isDemoActor(actor)) {
      await demoWait();
      return demoMembership();
    }
    return backend.getMembership(actor, userId);
  },
  requestPlan: ({ planId, planName }) => {
    const actor = currentActor();
    if (isDemoActor(actor))
      return Promise.reject(demoReadOnly("Sending an inquiry"));
    return backend.requestPlan(actor, { planId, planName });
  },
  // DEV ONLY (admin): stands in for the payment/activation backend.
  recordMembership: (input) => backend.recordMembership(currentActor(), input),
};
