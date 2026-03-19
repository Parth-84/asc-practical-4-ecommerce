import { renderAdminSettingsPage, mountAdminSettingsPage } from "./components/adminSettings.js";
import { renderAuthLanding } from "./components/authLanding.js";
import { renderAdminTabs } from "./components/adminLayout.js";
import { mountAdminLogin, mountBypassAdminLogin, renderAdminLogin, renderAdminLoginByPass } from "./components/login.js";
import { mountAdminOrdersPage, renderAdminOrdersPage } from "./components/adminOrders.js";
import { mountAdminProductsPage, renderAdminProductsPage } from "./components/adminProducts.js";
import { mountCartPage, renderCartPage } from "./components/cartPage.js";
import { mountCheckoutPage, renderCheckoutPage } from "./components/checkoutPage.js";
import { renderCustomerOrdersPage } from "./components/customerOrders.js";
import { mountCustomerLogin, renderCustomerLogin } from "./components/customerLogin.js";
import { renderHomePage } from "./components/homePage.js";
import { mountProductDetailsPage, renderProductDetailsPage } from "./components/productDetailsPage.js";
import { mountStorefrontProducts, renderStorefrontProducts } from "./components/storefrontProducts.js";
import { mountStoreConfigPanel, renderStoreConfigPanel } from "./components/storeConfig.js";
import { isCustomerAuthenticated, logoutAdmin, logoutCustomer } from "./services/authService.js";

const baseRoutes = [
  {
    path: "/home",
    render: () => renderHomePage(),
  },
  {
    path: "/products",
    render: () => renderStorefrontProducts(),
    mount: () => mountStorefrontProducts({ isCustomerAuthenticated }),
  },
  {
    path: "/product/:id",
    render: ({ id }) => renderProductDetailsPage({ id }),
    mount: ({ id }) => mountProductDetailsPage({ id, isCustomerAuthenticated }),
  },
  {
    path: "/login",
    render: () => renderAuthLanding(),
  },
  {
    path: "/customer/login",
    render: () => renderCustomerLogin(),
    mount: () => mountCustomerLogin(),
  },
  {
    path: "/admin/login/bypass",
    protected: false,
    render: () =>  `
        <div class="mx-auto max-w-md">
            <h1 class="mb-2 text-2xl font-bold">Admin Login Bypass</h1>
            <p class="mb-6 text-slate-600">Bypass admin login for testing purposes.</p>

            <button
            id="bypass-login-btn"
            class="w-full rounded-md bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
            >
            Bypass Login
            </button>
        </div>
        `,
    mount: () => mountBypassAdminLogin(),
  },
  {
    path: "/admin/login",
    protected: false,
    render: () => renderAdminLogin(),
    mount: () => mountAdminLogin(),
  },
  {
    path: "/admin/dashboard",
    protected: true,
    render: () => `
      ${renderAdminTabs("dashboard")}
      <h1 class="mb-2 text-2xl font-bold">Admin Dashboard</h1>
      <p class="text-slate-600">Configure store type and manage products for your business locally.</p>
      <div class="mt-4 grid gap-3 sm:grid-cols-2">
        <a href="#/admin/products" class="rounded-lg border border-slate-200 bg-white px-4 py-3 hover:bg-slate-50">
          <p class="text-sm font-semibold text-slate-900">Product Management</p>
          <p class="mt-1 text-sm text-slate-600">Add, update, and remove products with variants.</p>
        </a>
        <a href="#/admin/orders" class="rounded-lg border border-slate-200 bg-white px-4 py-3 hover:bg-slate-50">
          <p class="text-sm font-semibold text-slate-900">Order Management</p>
          <p class="mt-1 text-sm text-slate-600">Review orders and update status workflow.</p>
        </a>
        <a href="#/products" class="rounded-lg border border-slate-200 bg-white px-4 py-3 hover:bg-slate-50">
          <p class="text-sm font-semibold text-slate-900">Store Preview</p>
          <p class="mt-1 text-sm text-slate-600">See how products appear to customers.</p>
        </a>
      </div>
      ${renderStoreConfigPanel()}
      <div class="mt-4 flex flex-wrap gap-2">
        <button id="admin-logout" class="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50">Admin Logout</button>
        <button id="customer-logout" class="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50">Customer Logout</button>
      </div>
    `,
    mount: () => {
      mountStoreConfigPanel();

      const logoutButton = document.querySelector("#admin-logout");
      if (logoutButton) {
        logoutButton.addEventListener("click", () => {
          logoutAdmin();
          window.location.hash = "#/admin/login";
        });
      }

      const customerLogoutButton = document.querySelector("#customer-logout");
      if (customerLogoutButton) {
        customerLogoutButton.addEventListener("click", () => {
          logoutCustomer();
          window.location.hash = "#/customer/login";
        });
      }
    },
  },
  {
    path: "/admin/products",
    protected: true,
    render: () => `
      ${renderAdminTabs("products")}
      ${renderAdminProductsPage()}
    `,
    mount: () => mountAdminProductsPage(),
  },
  {
    path: "/admin/orders",
    protected: true,
    render: () => `
      ${renderAdminTabs("orders")}
      ${renderAdminOrdersPage()}
    `,
    mount: () => mountAdminOrdersPage(),
  },
  {
    path: "/orders",
    protectedCustomer: true,
    render: () => renderCustomerOrdersPage(),
  },
  {
    path: "/admin/settings",
    protected: true,
    render: () => `
      ${renderAdminTabs("settings")}
      ${renderAdminSettingsPage()}
    `,
    mount: () => mountAdminSettingsPage(),
  },
  {
    path: "/cart",
    protectedCustomer: true,
    render: () => renderCartPage(),
    mount: () => mountCartPage(),
  },
  {
    path: "/checkout",
    protectedCustomer: true,
    render: () => renderCheckoutPage(),
    mount: () => mountCheckoutPage(),
  },
];

const normalizePath = (path) => {
  if (!path || path === "#" || path === "#/") return "/home";
  if (path.startsWith("#/")) return path.slice(1);
  if (path.startsWith("#")) return `/${path.slice(1)}`;
  return path;
};

const pathToRegex = (path) =>
  new RegExp(`^${path.replace(/\//g, "\\/").replace(/:\w+/g, "([^/]+)")}$`);

const getParams = (routePath, matchedPath) => {
  const values = matchedPath.match(pathToRegex(routePath));
  if (!values) return {};

  const keys = Array.from(routePath.matchAll(/:(\w+)/g)).map((result) => result[1]);
  const params = values.slice(1);

  return keys.reduce((acc, key, index) => {
    acc[key] = params[index];
    return acc;
  }, {});
};

export const routes = baseRoutes;
export { normalizePath, pathToRegex, getParams };
