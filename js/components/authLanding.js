export const renderAuthLanding = () => `
  <section class="mx-auto max-w-3xl">
    <h1 class="text-3xl font-bold text-slate-900">Login</h1>
    <p class="mt-2 text-slate-600">Choose how you want to sign in.</p>

    <div class="mt-6 grid gap-4 sm:grid-cols-2">
      <article class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">Customer</p>
        <h2 class="mt-1 text-xl font-semibold text-slate-900">Shop Account</h2>
        <p class="mt-2 text-sm text-slate-600">Browse products, manage cart, and place orders.</p>
        <p class="mt-2 text-xs text-slate-500">Demo: customer@test.com / 12345</p>
        <a href="#/customer/login" class="mt-4 inline-block rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">Customer Login</a>
      </article>

      <article class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">Admin</p>
        <h2 class="mt-1 text-xl font-semibold text-slate-900">Store Admin</h2>
        <p class="mt-2 text-sm text-slate-600">Manage products, orders, and store settings.</p>
        <p class="mt-2 text-xs text-slate-500">Demo: parth@admin.com / 12345</p>
        <a href="#/admin/login" class="mt-4 inline-block rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800">Admin Login</a>
      </article>
    </div>
  </section>
`;
