import { mountStoreConfigPanel, renderStoreConfigPanel } from "./storeConfig.js";

export const renderAdminSettingsPage = () => `
  <section>
    <div class="mb-4 flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-slate-900">Store Settings</h1>
        <p class="text-slate-600">Configure store type and core business setup.</p>
      </div>
      <a href="#/admin/dashboard" class="text-sm font-semibold text-blue-600 hover:underline">Back to Dashboard</a>
    </div>

    ${renderStoreConfigPanel()}
  </section>
`;

export const mountAdminSettingsPage = () => {
  mountStoreConfigPanel();
};
