import { mountNavbar } from "./components/navbar.js";
import { createRouter } from "./router.js";
import { initializeDefaultUsers } from "./services/authService.js";
import { appendSampleProducts } from "./services/productService.js";

const router = createRouter({ outletSelector: "#app-content" });

document.addEventListener("DOMContentLoaded", () => {
  initializeDefaultUsers();
  appendSampleProducts(20);
  mountNavbar();
  router.init();
});
