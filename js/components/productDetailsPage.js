import { addToCart } from "../services/cartService.js";
import { getProductById } from "../services/productService.js";

const escapeHtml = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

const imageFallback =
  "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=60";

const getVariantDisplayLabel = (variant) => {
  const priceText =
    variant.priceOverride === null || variant.priceOverride === undefined
      ? ""
      : ` (+$${Number(variant.priceOverride).toFixed(2)})`;

  return `${variant.name}: ${variant.value} | stock: ${variant.stock}${priceText}`;
};

const getDisplayPrice = (productPrice, variant) => {
  if (!variant || variant.priceOverride === null || variant.priceOverride === undefined) {
    return Number(productPrice);
  }

  return Number(variant.priceOverride);
};

const renderVariantSelector = (product) => {
  if (!Array.isArray(product.variants) || !product.variants.length) {
    return '<p class="mt-2 text-sm text-slate-500">No variants available for this product.</p>';
  }

  const optionsMarkup = product.variants
    .map(
      (variant) =>
        `<option value="${escapeHtml(variant.id)}">${escapeHtml(getVariantDisplayLabel(variant))}</option>`
    )
    .join("");

  return `
    <label for="product-variant-select" class="mb-1 block text-sm font-medium text-slate-700">Select Variant</label>
    <select id="product-variant-select" class="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm">
      <option value="">Choose a variant</option>
      ${optionsMarkup}
    </select>
  `;
};

export const renderProductDetailsPage = ({ id }) => {
  const product = getProductById(id);

  if (!product) {
    return `
      <section class="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-amber-700">
        Product not found. <a href="#/products" class="font-semibold underline">Back to products</a>
      </section>
    `;
  }

  const hasVariants = Array.isArray(product.variants) && product.variants.length > 0;
  const defaultVariant = null;
  const defaultPrice = getDisplayPrice(product.price, defaultVariant);

  return `
    <section class="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
      <div class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <img src="${escapeHtml(product.image || imageFallback)}" alt="${escapeHtml(product.name)}" class="h-72 w-full object-cover" />
      </div>

      <article class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <a href="#/products" class="text-sm font-medium text-blue-600 hover:underline">Back to products</a>
        <h1 class="mt-2 text-3xl font-bold text-slate-900">${escapeHtml(product.name)}</h1>
        <p class="mt-3 text-slate-600">${escapeHtml(product.description)}</p>
        <p class="mt-3 text-sm text-slate-500">Category: ${escapeHtml(product.category)}</p>
        <p id="product-detail-price" class="mt-4 text-2xl font-semibold text-slate-900">$${defaultPrice.toFixed(2)}</p>

        <h2 class="mt-5 text-sm font-semibold uppercase tracking-wide text-slate-500">Variants</h2>
        <div class="mt-2">
          ${renderVariantSelector(product)}
          <p id="product-detail-variant-meta" class="mt-2 text-xs text-slate-500">
            ${hasVariants ? "Select a variant to see final price and stock." : "Base product pricing applies."}
          </p>
        </div>

        <div class="mt-4">
          <label for="product-detail-quantity" class="mb-1 block text-sm font-medium text-slate-700">Quantity</label>
          <input
            id="product-detail-quantity"
            type="number"
            min="1"
            value="1"
            class="w-28 rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <button id="product-detail-add-cart" data-product-id="${product.id}" class="mt-6 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">Add to Cart</button>
        <p id="product-detail-feedback" class="mt-2 hidden text-sm"></p>
      </article>
    </section>
  `;
};

export const mountProductDetailsPage = ({ id, isCustomerAuthenticated }) => {
  const addButton = document.querySelector("#product-detail-add-cart");
  const feedback = document.querySelector("#product-detail-feedback");
  const priceElement = document.querySelector("#product-detail-price");
  const variantMeta = document.querySelector("#product-detail-variant-meta");
  const variantSelect = document.querySelector("#product-variant-select");
  const quantityInput = document.querySelector("#product-detail-quantity");

  if (!addButton || !feedback || !priceElement || !variantMeta || !quantityInput) return;

  const product = getProductById(id);
  if (!product) return;

  const productVariants = Array.isArray(product.variants) ? product.variants : [];

  const setFeedback = (message, type = "success") => {
    feedback.textContent = message;
    feedback.classList.remove("hidden", "text-red-600", "text-emerald-700");
    feedback.classList.add(type === "error" ? "text-red-600" : "text-emerald-700");
  };

  const getSelectedVariant = () => {
    if (!variantSelect || !productVariants.length) return null;
    const selectedId = String(variantSelect.value || "").trim();
    if (!selectedId) return null;

    return productVariants.find((variant) => variant.id === selectedId) || null;
  };

  const updateVariantUI = () => {
    const selectedVariant = getSelectedVariant();
    const displayPrice = getDisplayPrice(product.price, selectedVariant);

    priceElement.textContent = `$${Number(displayPrice).toFixed(2)}`;

    if (!productVariants.length) {
      variantMeta.textContent = "Base product pricing applies.";
      return;
    }

    if (selectedVariant) {
      variantMeta.textContent = getVariantDisplayLabel(selectedVariant);
    } else {
      variantMeta.textContent = "Select a variant to see final price and stock.";
    }
  };

  if (variantSelect) {
    variantSelect.addEventListener("change", updateVariantUI);
  }

  quantityInput.addEventListener("change", () => {
    const quantity = Number(quantityInput.value || 1);
    if (!Number.isInteger(quantity) || quantity < 1) {
      quantityInput.value = "1";
    }
  });

  updateVariantUI();

  addButton.addEventListener("click", () => {
     if (!isCustomerAuthenticated()) {
       window.location.hash = "#/customer/login";
       return;
     }
 
     const variant = getSelectedVariant();
    const quantity = Number(quantityInput.value || 1);

    if (productVariants.length && !variant) {
      setFeedback("Please select a variant before adding to cart.", "error");
      return;
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      setFeedback("Please enter a valid quantity.", "error");
      return;
    }

    if (variant && quantity > Number(variant.stock || 0)) {
      setFeedback(`Only ${variant.stock} item(s) available for this variant.`, "error");
      return;
    }

    addToCart({
      productId: product.id,
      variantId: variant ? variant.id : null,
      quantity,
    });

    setFeedback("Item added to cart.");
  });
};
