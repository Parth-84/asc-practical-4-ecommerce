import { routes, normalizePath, pathToRegex, getParams } from "./routes.js";
import { getLoggedInUser, isAdmin, isAuthenticated } from "./services/authService.js";

const getCurrentPath = () => normalizePath(window.location.hash || "#/home");

const findRoute = (path) => {
  const matchedRoute = routes.find((route) => pathToRegex(route.path).test(path));
  if (!matchedRoute) return null;
  console.log("Matched route:", matchedRoute.path);
  return {
    route: matchedRoute,
    params: getParams(matchedRoute.path, path),
  };
};

const getRouteAccess = (route, path) => {

  if (path.startsWith("/admin") && route.path !== "/admin/login" && route.path !== "/admin/login/bypass") {
    return "admin";
  }

  if (route.protected) return "admin";
  if (route.protectedCustomer) return "authenticated";
  return "public";
};

const checkAuth = (route, path) => {
  const access = getRouteAccess(route, path);
  const user = getLoggedInUser();

  if (access === "admin") {
    if (!user) {
      return { allowed: false, redirectTo: "#/admin/login" };
    }

    if (!isAdmin()) {
      return { allowed: false, redirectTo: "#/home" };
    }
  }

  if (access === "authenticated" && !isAuthenticated()) {
    return { allowed: false, redirectTo: "#/home" };
  }

  if (route.path === "/admin/login" && user) {
    return { allowed: false, redirectTo: isAdmin() ? "#/admin/dashboard" : "#/home" };
  }

  if (route.path === "/customer/login" && user) {
    return { allowed: false, redirectTo: "#/products" };
  }

  return { allowed: true, redirectTo: null };
};

export const createRouter = ({ outletSelector }) => {
  const outlet = document.querySelector(outletSelector);

  if (!outlet) {
    throw new Error(`Router outlet not found: ${outletSelector}`);
  }

  const renderNotFound = () => {
    outlet.innerHTML = `
      <h1 class="mb-2 text-2xl font-bold">404</h1>
      <p class="text-slate-600">Route not found.</p>
      <a href="#/home" class="mt-4 inline-block text-blue-600 hover:underline">Go to Home</a>
    `;
  };

  const renderRoute = () => {
    const path = getCurrentPath();
    const match = findRoute(path);

    console.log("Current path:", path);
    console.log("Route match:", match);
    if (!match) {
      renderNotFound();
      return;
    }

    const { route } = match;

    const authResult = checkAuth(route, path);
    if (!authResult.allowed && authResult.redirectTo) {
      window.location.hash = authResult.redirectTo;
      return;
    }

    outlet.innerHTML = route.render(match.params);

    if (typeof route.mount === "function") {
      route.mount(match.params);
    }
  };

  const init = () => {
    if (!window.location.hash || window.location.hash === "#/") {
      window.location.hash = "#/home";
      return;
    }

    renderRoute();
  };

  window.addEventListener("hashchange", renderRoute);

  return { init, renderRoute };
};

export { checkAuth };
