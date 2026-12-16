// Pure access rules for the router guard (no router instance import, so views
// can use resolvePostLogin without a circular import).
import { homeFor } from "../stores/auth";
import { memberCanOpen } from "../navigation/memberNav";

const AUTH_PAGES = ["Login", "MemberLogin", "Register"];

// Route guard. Direct URL access is checked here, not only in the sidebar.
// This protects the UI; the backend must enforce the same rules on every call.
export function checkAccess(to, session, from) {
  const role = session ? session.role : "";

  if (to.meta.public) {
    if (session && AUTH_PAGES.includes(to.name)) {
      return { path: homeFor(session) };
    }
    return true;
  }

  if (!session) {
    // Back from a login page lands on a protected page the user left earlier:
    // send them to the public website instead of looping back to login.
    if (from && AUTH_PAGES.includes(from.name)) {
      return { name: "PublicHome", replace: true };
    }
    const memberOnly =
      Array.isArray(to.meta.roles) &&
      to.meta.roles.includes("member") &&
      !to.meta.roles.includes("admin");
    return {
      name: memberOnly ? "MemberLogin" : "Login",
      query: { redirect: to.fullPath },
    };
  }

  if (to.meta.roles && !to.meta.roles.includes(role)) {
    return { name: "Forbidden", query: { from: to.fullPath }, replace: true };
  }

  if (
    role === "member" &&
    !memberCanOpen(to.meta.access, session.applicationStatus)
  ) {
    return {
      path: "/member/application-status",
      query: { blocked: to.meta.title },
      replace: true,
    };
  }
  return true;
}

// Where to go after a successful sign-in: the page the user wanted if their
// role may open it, otherwise the home page of their role.
export function resolvePostLogin(router, redirect, session) {
  const home = homeFor(session);
  if (
    typeof redirect !== "string" ||
    !redirect.startsWith("/") ||
    redirect.startsWith("//")
  ) {
    return home;
  }
  const target = router.resolve(redirect);
  const allowed =
    target.matched.length > 0 &&
    target.name !== "NotFound" &&
    !target.meta.public &&
    checkAccess(target, session) === true;
  return allowed ? redirect : home;
}
