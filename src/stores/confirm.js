// Promise-based confirmation dialog (replaces window.confirm).
//   if (!(await confirmDialog({ title: "Delete?", message: "…", variant: "danger" }))) return;
import { reactive } from "vue";

export const confirmState = reactive({
  open: false,
  title: "Are you sure?",
  message: "",
  confirmText: "Confirm",
  cancelText: "Cancel",
  variant: "danger", // danger | primary
  icon: "bi-exclamation-triangle-fill",
  resolver: null,
});

export function confirmDialog(options = {}) {
  if (confirmState.resolver) confirmState.resolver(false); // close a stale dialog
  return new Promise((resolve) => {
    confirmState.title = options.title || "Are you sure?";
    confirmState.message = options.message || "";
    confirmState.confirmText = options.confirmText || "Confirm";
    confirmState.cancelText = options.cancelText || "Cancel";
    confirmState.variant = options.variant || "danger";
    confirmState.icon =
      options.icon ||
      (confirmState.variant === "danger"
        ? "bi-exclamation-triangle-fill"
        : "bi-question-circle-fill");
    confirmState.resolver = resolve;
    confirmState.open = true;
  });
}

export function answerConfirm(value) {
  const resolve = confirmState.resolver;
  confirmState.resolver = null;
  confirmState.open = false;
  if (resolve) resolve(value);
}
