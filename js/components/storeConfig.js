import {
  getAvailableStoreTypes,
  getStoreConfig,
  getStoreType,
  hasStoreType,
  setStoreType,
} from "../services/storeService.js";

const renderStoreTypeOptions = (selectedType) =>
  getAvailableStoreTypes()
    .map(
      ({ key, label }) => `
        <option value="${key}" ${selectedType === key ? "selected" : ""}>${label}</option>
      `
    )
    .join("");

export const renderStoreConfigPanel = () => {
  const currentType = getStoreType();
  const currentConfig = getStoreConfig(currentType);
  const needsSetup = !hasStoreType();

  return `
    <section class="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-4">
      <h2 class="text-lg font-semibold">Store Configuration</h2>
      <p class="mt-1 text-sm text-slate-600">
        Select a store type to drive product attributes and labels. Current: <span class="font-medium">${currentConfig.label}</span>
      </p>

      ${
        needsSetup
          ? '<p class="mt-3 rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-700">Store type is not set. Please choose one to configure the dashboard.</p>'
          : ""
      }

      <form id="store-config-form" class="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
        <div class="flex-1">
          <label for="store-type" class="mb-1 block text-sm font-medium text-slate-700">Store Type</label>
          <select
            id="store-type"
            name="storeType"
            class="w-full rounded-md border border-slate-300 bg-white px-3 py-2 focus:border-blue-500 focus:outline-none"
          >
            ${renderStoreTypeOptions(currentType || "")}
          </select>
        </div>
        <button
          type="submit"
          class="rounded-md bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
        >
          Save
        </button>
      </form>

      <p id="store-config-feedback" class="mt-3 hidden text-sm text-emerald-700">Store type saved.</p>
    </section>
  `;
};

export const mountStoreConfigPanel = () => {
  const form = document.querySelector("#store-config-form");
  const feedback = document.querySelector("#store-config-feedback");

  if (!form || !feedback) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const formData = new FormData(form);
    const storeType = String(formData.get("storeType") || "");

    setStoreType(storeType);

    const config = getStoreConfig(storeType);
    feedback.textContent = `Store type set to ${config.label}.`;
    feedback.classList.remove("hidden");

    window.location.hash = "#/admin/dashboard";
  });
};
