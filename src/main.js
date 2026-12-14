import { createApp } from "vue";
import App from "./App.vue";
import router from "./router";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import "./assets/theme.css";
import guestLock from "./directives/guestLock";

// Explicitly define the app instance to satisfy the "app is not defined" lint rule.
const app = createApp(App);

// v-guest-lock: locks write actions while Guest Demo Mode is active.
app.directive("guest-lock", guestLock);

app.use(router);

app.mount("#app");
