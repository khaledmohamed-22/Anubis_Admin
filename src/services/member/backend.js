// Single switch between the development mock and a real API.
// Only the service modules in this folder import it.
import { MEMBER_BACKEND } from "../../config";
import * as mock from "./mockBackend";

function notImplemented() {
  throw new Error(
    'Member API backend is not implemented. Implement services/member/apiBackend.js with the same interface as mockBackend.js, then set MEMBER_BACKEND.mode to "api" in config.js.'
  );
}

const unavailable = new Proxy(
  {},
  {
    get() {
      return notImplemented;
    },
  }
);

export const backend = MEMBER_BACKEND.mode === "mock" ? mock : unavailable;
export const usingMockBackend = MEMBER_BACKEND.mode === "mock";
export { ServiceError } from "./mockBackend";
