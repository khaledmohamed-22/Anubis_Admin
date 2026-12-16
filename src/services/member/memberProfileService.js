// Member profile (separate from the administrator profile in Settings).
import { backend } from "./backend";
import { currentActor } from "./actor";
import { isDemoActor, demoReadOnly } from "./demoGuard";
import { DEMO_MEMBER_PROFILE } from "../../data/demoMember";

export const memberProfileService = {
  get: (userId) => {
    const actor = currentActor();
    if (isDemoActor(actor)) return Promise.resolve({ ...DEMO_MEMBER_PROFILE });
    return backend.getProfile(actor, userId);
  },
  update: (userId, values) => {
    const actor = currentActor();
    if (isDemoActor(actor))
      return Promise.reject(demoReadOnly("Saving the profile"));
    return backend.updateProfile(actor, userId, values);
  },
};
