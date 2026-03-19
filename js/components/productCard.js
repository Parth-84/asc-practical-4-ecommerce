const imageFallback =
  "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=1200&q=60";

const escapeHtml = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

const getVariantSummary = (product) => {
  if (!Array.isArray(product.variants) || !product.variants.length) {
    return "No variants";
  }

  return product.variants
    .slice(0, 2)
    .map((variant) => `${variant.name}: ${variant.value}`)
    .join(" • ");
};

export const renderProductCard = (product, options = {}) => {
  const { showAddToCart = true } = options;

  return `
    <article class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
      <img src="${escapeHtml(product.image || imageFallback)}" alt="${escapeHtml(product.name)}" class="h-44 w-full object-cover" />
      <div class="p-4">
        <p class="text-xs font-medium uppercase tracking-wide text-slate-500">${escapeHtml(product.category)}</p>
        <h3 class="mt-1 text-lg font-semibold text-slate-900">${escapeHtml(product.name)}</h3>
        <p class="mt-1 text-sm text-slate-600">${escapeHtml(product.description)}</p>
        <p class="mt-2 text-xs text-slate-500">${escapeHtml(getVariantSummary(product))}</p>
        <p class="mt-3 text-base font-semibold text-slate-900">$${Number(product.price).toFixed(2)}</p>

        <div class="mt-4 flex items-center gap-2">
          <a href="#/product/${product.id}" class="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">View Details</a>
          ${
            showAddToCart
              ? `<button
                  type="button"
                  data-add-to-cart="${product.id}"
                  class="rounded-md bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700"
                >
                  Add to Cart
                </button>`
              : ""
          }
        </div>
      </div>
    </article>
  `;
};
