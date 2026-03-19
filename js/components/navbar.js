import { getLoggedInUser, isAdmin, isCustomer, logout } from "../services/authService.js";

const NAV_TARGET_SELECTOR = "#main-nav";
const USER_BADGE_SELECTOR = "#nav-user-badge";

const getNavItems = () => {
  const user = getLoggedInUser();

  if (!user) {
    return [
      { label: "Home", href: "#/home" },
      { label: "Products", href: "#/products" },
      { label: "Login", href: "#/login" },
    ];
  }

  if (isAdmin()) {
    return [
      { label: "Dashboard", href: "#/admin/dashboard" },
      { label: "Products", href: "#/admin/products" },
      { label: "Orders", href: "#/admin/orders" },
      { label: "Store Settings", href: "#/admin/settings" },
      { label: "Logout", action: "logout" },
    ];
  }

  if (isCustomer()) {
    return [
      { label: "Home", href: "#/home" },
      { label: "Products", href: "#/products" },
      { label: "Cart", href: "#/cart" },
      { label: "My Orders", href: "#/orders" },
      { label: "Logout", action: "logout" },
    ];
  }

  return [
    { label: "Home", href: "#/home" },
    { label: "Products", href: "#/products" },
    { label: "Login", href: "#/login" },
  ];
};

export const renderNavbar = () => {
  const nav = document.querySelector(NAV_TARGET_SELECTOR);
  const badge = document.querySelector(USER_BADGE_SELECTOR);
  if (!nav || !badge) return;

  const user = getLoggedInUser();
  const items = getNavItems();

  nav.innerHTML = items
    .map((item) => {
      if (item.action === "logout") {
        return '<li><button type="button" data-nav-action="logout" class="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50">Logout</button></li>';
      }

      return `<li><a href="${item.href}" class="text-sm font-medium text-slate-700 hover:text-blue-600">${item.label}</a></li>`;
    })
    .join("");

  if (!user) {
    badge.textContent = "Guest";
    return;
  }

  badge.textContent = `${user.email} (${user.role})`;
};

export const mountNavbar = () => {
  const nav = document.querySelector(NAV_TARGET_SELECTOR);
  if (!nav) return;

  nav.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-nav-action='logout']");
    if (!button) return;

    logout();
    renderNavbar();
    window.location.hash = "#/home";
  });

  window.addEventListener("hashchange", renderNavbar);
  window.addEventListener("auth:changed", renderNavbar);

  renderNavbar();
};
