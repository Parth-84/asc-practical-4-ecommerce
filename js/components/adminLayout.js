const TABS = [
  { key: "dashboard", label: "Dashboard", href: "#/admin/dashboard" },
  { key: "products", label: "Products", href: "#/admin/products" },
  { key: "orders", label: "Orders", href: "#/admin/orders" },
  { key: "settings", label: "Settings", href: "#/admin/settings" },
];

export const renderAdminTabs = (activeTab = "dashboard") => {
  const tabsMarkup = TABS.map((tab) => {
    const isActive = tab.key === activeTab;

    return `
      <a
        href="${tab.href}"
        class="rounded-md px-3 py-2 text-sm font-medium transition ${
          isActive ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"
        }"
      >
        ${tab.label}
      </a>
    `;
  }).join("");

  return `
    <section class="mb-5 rounded-lg border border-slate-200 bg-white p-3">
      <div class="flex flex-wrap items-center gap-2">
        <span class="mr-1 text-sm font-semibold text-slate-700">Admin</span>
        ${tabsMarkup}
      </div>
    </section>
  `;
};
