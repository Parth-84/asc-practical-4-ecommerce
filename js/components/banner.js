const escapeHtml = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

export const renderHeroBanner = ({ title, subtitle, ctaLabel, ctaHref }) => `
  <section class="relative overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-800 px-6 py-12 text-white sm:px-10">
    <div class="absolute -left-16 -top-14 h-44 w-44 rounded-full bg-amber-400/20 blur-2xl"></div>
    <div class="absolute -bottom-20 right-0 h-52 w-52 rounded-full bg-blue-400/20 blur-2xl"></div>

    <div class="relative z-10 max-w-2xl">
      <p class="text-xs font-semibold uppercase tracking-[0.2em] text-slate-200">ShopLite Collection</p>
      <h1 class="mt-3 text-3xl font-bold leading-tight sm:text-5xl">${escapeHtml(title)}</h1>
      <p class="mt-4 text-sm text-slate-200 sm:text-base">${escapeHtml(subtitle)}</p>
      <a href="${escapeHtml(ctaHref)}" class="mt-6 inline-flex items-center rounded-md bg-amber-400 px-5 py-2.5 text-sm font-semibold text-slate-900 transition hover:bg-amber-300">
        ${escapeHtml(ctaLabel)}
      </a>
    </div>
  </section>
`;
