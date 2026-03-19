const escapeHtml = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

export const renderCategoryCard = ({ title, subtitle, href = "#/products" }) => `
  <article class="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
    <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">Category</p>
    <h3 class="mt-1 text-lg font-semibold text-slate-900">${escapeHtml(title)}</h3>
    <p class="mt-2 text-sm text-slate-600">${escapeHtml(subtitle)}</p>
    <a href="${escapeHtml(href)}" class="mt-4 inline-block text-sm font-semibold text-blue-600 hover:underline">Explore</a>
  </article>
`;
