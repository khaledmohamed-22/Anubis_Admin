// v-guest-lock — visually and functionally locks an element for Guest Demo Mode.
//   <button v-guest-lock="'Deleting a plan'" @click="remove">Delete</button>
// The click is intercepted in the capture phase (so it also stops form submits
// and router-links). Handlers still call guardWrite() as the authoritative check.
import { auth } from "../stores/auth";
import { toast } from "../stores/toast";

const TITLE = "Disabled in Guest Demo Mode";

function sync(el) {
  const locked = auth.isGuest;
  el.classList.toggle("guest-locked", locked);
  if (locked) {
    if (el.dataset.guestTitle === undefined) {
      el.dataset.guestTitle = el.getAttribute("title") || "";
    }
    el.setAttribute("aria-disabled", "true");
    el.setAttribute("title", TITLE);
  } else if (el.dataset.guestTitle !== undefined) {
    if (el.dataset.guestTitle) el.setAttribute("title", el.dataset.guestTitle);
    else el.removeAttribute("title");
    el.removeAttribute("aria-disabled");
    delete el.dataset.guestTitle;
  }
}

export default {
  mounted(el, binding) {
    el.__guestLabel = typeof binding.value === "string" ? binding.value : "";
    el.__guestHandler = (event) => {
      if (!auth.isGuest) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      toast.warning(
        `${el.__guestLabel || "This action"} is disabled in Guest Demo Mode.`,
        { title: "Read-only mode" }
      );
    };
    el.addEventListener("click", el.__guestHandler, true);
    sync(el);
  },
  updated(el, binding) {
    el.__guestLabel = typeof binding.value === "string" ? binding.value : "";
    sync(el);
  },
  beforeUnmount(el) {
    if (el.__guestHandler)
      el.removeEventListener("click", el.__guestHandler, true);
  },
};
