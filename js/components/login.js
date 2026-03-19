import { loginAdmin } from "../services/authService.js";

export const renderAdminLogin = () => `
  <div class="mx-auto max-w-md">
    <h1 class="mb-2 text-2xl font-bold">Admin Login</h1>
    <p class="mb-6 text-slate-600">Sign in with your admin credentials.</p>

    <form id="admin-login-form" class="space-y-4">
      <div>
        <label for="admin-email" class="mb-1 block text-sm font-medium text-slate-700">Email</label>
        <input
          id="admin-email"
          name="email"
          type="email"
          required
          class="w-full rounded-md border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
          placeholder="parth@admin.com"
        />
      </div>

      <div>
        <label for="admin-password" class="mb-1 block text-sm font-medium text-slate-700">Password</label>
        <input
          id="admin-password"
          name="password"
          type="password"
          required
          class="w-full rounded-md border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
          placeholder="12345"
        />
      </div>

      <p id="admin-login-error" class="hidden text-sm text-red-600">Invalid email or password.</p>

      <button
        type="submit"
        class="w-full rounded-md bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
      >
        Login
      </button>
    </form>
  </div>
`;


export const renderAdminLoginByPass = () => { return `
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
`;}

export const mountBypassAdminLogin = () => {
    const button = document.querySelector("#bypass-login-btn");
    console.log(button);
    if (!button) {
        console.error("Bypass login button not found");
        return;
    }
    button.addEventListener("click", () => {
        loginAdmin({ email: "parth@admin.com", password: "12345" });
        window.location.hash = "#/admin/dashboard";
    });

};

export const mountAdminLogin = () => {
  const form = document.querySelector("#admin-login-form");
  const errorText = document.querySelector("#admin-login-error");

  if (!form || !errorText) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const formData = new FormData(form);
    const email = String(formData.get("email") || "");
    const password = String(formData.get("password") || "");

     const isValid = loginAdmin({ email, password });


    if (!isValid) {
      errorText.classList.remove("hidden");
      return;
    }

    errorText.classList.add("hidden");
    window.location.hash = "#/admin/dashboard";
  });
};
