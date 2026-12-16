// Guest Demo Mode inside the Member Portal. A guest is NOT a member: services
// answer with sample data from data/demoMember.js and refuse every write, so
// no guest request ever reaches the member backend.
import { ServiceError } from "./backend";

export const isDemoActor = (actor) => !!actor && actor.role === "guest";

export function demoReadOnly(action = "This action") {
  return new ServiceError(
    `${action} is disabled in Guest Demo Mode.`,
    "forbidden"
  );
}

// Small delay so loading states are visible and behave like a real request.
export const demoWait = (ms = 250) => new Promise((r) => setTimeout(r, ms));
