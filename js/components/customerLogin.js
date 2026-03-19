import { loginCustomer } from "../services/authService.js";

export const renderCustomerLogin = () => `
  <div class="mx-auto max-w-md">
    <h1 class="mb-2 text-2xl font-bold">Customer Login</h1>
    <p class="mb-6 text-slate-600">Sign in to add items to cart and continue checkout.</p>

    <div class="mb-4 rounded-md border border-blue-200 bg-blue-50 px-3 py-2 text-sm text-blue-700">
      Demo account: customer@test.com / 12345
    </div>

    <form id="customer-login-form" class="space-y-4">
      <div>
        <label for="customer-email" class="mb-1 block text-sm font-medium text-slate-700">Email</label>
        <input
          id="customer-email"
          name="email"
          type="email"
          required
          class="w-full rounded-md border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
          placeholder="customer@test.com"
        />
      </div>

      <div>
        <label for="customer-password" class="mb-1 block text-sm font-medium text-slate-700">Password</label>
        <input
          id="customer-password"
          name="password"
          type="password"
          required
          class="w-full rounded-md border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
          placeholder="12345"
        />
      </div>

      <p id="customer-login-error" class="hidden text-sm text-red-600">Invalid email or password.</p>

      <button
        type="submit"
        class="w-full rounded-md bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
      >
        Login
      </button>
    </form>
  </div>
`;

export const mountCustomerLogin = () => {
  const form = document.querySelector("#customer-login-form");
  const errorText = document.querySelector("#customer-login-error");

  if (!form || !errorText) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const formData = new FormData(form);
    const email = String(formData.get("email") || "");
    const password = String(formData.get("password") || "");

    const isValid = loginCustomer({ email, password });

    if (!isValid) {
      errorText.classList.remove("hidden");
      return;
    }

    errorText.classList.add("hidden");
    window.location.hash = "#/products";
  });
};
