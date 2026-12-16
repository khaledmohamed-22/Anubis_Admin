// Member authentication and registration.
import { backend } from "./backend";
import { currentActor } from "./actor";

export const memberAuthService = {
  login: ({ identifier, password }) => backend.login({ identifier, password }),

  // Used to keep the stored session in step with the server (sync in the mock).
  peek: (userId) => backend.peekSnapshot(userId),

  refresh: () => backend.getSnapshot(currentActor()),

  checkAvailability: ({ email, username }) =>
    backend.isIdentifierTaken({ email, username }),

  register: (payload) => backend.submitRegistration(payload),

  changePassword: ({ current, next }) =>
    backend.changePassword(currentActor(), { current, next }),

  // Password reset needs an email service, which the dev backend does not have.
  async requestPasswordReset() {
    return { supported: false };
  },
};
