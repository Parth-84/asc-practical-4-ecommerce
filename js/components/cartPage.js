import { clearCart, getCartItems, removeCartItem, updateCartQuantity } from "../services/cartService.js";
import { getProductById } from "../services/productService.js";

const escapeHtml = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

const getVariantLabel = (variant) => {
  if (!variant) return "-";
  return `${variant.name}: ${variant.value}`;
};

const getEffectivePrice = (product, variant) => {
  if (!product) return 0;
  if (!variant || variant.priceOverride === null || variant.priceOverride === undefined) {
    return Number(product.price || 0);
  }

  return Number(variant.priceOverride);
};

const getCartViewItems = () =>
  getCartItems()
    .map((item) => {
      const product = getProductById(item.productId);
      if (!product) return null;

      const variant = Array.isArray(product.variants)
        ? product.variants.find((entry) => entry.id === item.variantId) || null
        : null;

      const unitPrice = getEffectivePrice(product, variant);

      return {
        productId: item.productId,
        variantId: item.variantId,
        quantity: Number(item.quantity || 0),
        name: product.name,
        variantLabel: getVariantLabel(variant),
        unitPrice,
        lineTotal: unitPrice * Number(item.quantity || 0),
      };
    })
    .filter(Boolean);

const getTotal = (items) => items.reduce((sum, item) => sum + Number(item.lineTotal || 0), 0);

const renderRows = (items) => {
  if (!items.length) {
    return `
      <tr>
        <td colspan="5" class="px-3 py-6 text-center text-sm text-slate-500">Cart is empty.</td>
      </tr>
    `;
  }

  return items
    .map(
      (item) => `
      <tr class="border-b border-slate-100">
        <td class="px-3 py-2 text-sm text-slate-800">${escapeHtml(item.name)}</td>
        <td class="px-3 py-2 text-sm text-slate-600">${escapeHtml(item.variantLabel)}</td>
        <td class="px-3 py-2 text-sm text-slate-700">$${Number(item.unitPrice).toFixed(2)}</td>
        <td class="px-3 py-2 text-sm text-slate-700">
          <div class="inline-flex items-center gap-1 rounded-md border border-slate-300 px-1 py-1">
            <button type="button" data-qty-action="decrease" data-product-id="${item.productId}" data-variant-id="${item.variantId || ""}" class="rounded px-2 py-1 text-xs hover:bg-slate-100">-</button>
            <span class="min-w-7 text-center text-xs font-semibold">${Number(item.quantity)}</span>
            <button type="button" data-qty-action="increase" data-product-id="${item.productId}" data-variant-id="${item.variantId || ""}" class="rounded px-2 py-1 text-xs hover:bg-slate-100">+</button>
          </div>
        </td>
        <td class="px-3 py-2 text-sm">
          <button type="button" data-remove-product-id="${item.productId}" data-remove-variant-id="${item.variantId || ""}" class="rounded border border-red-200 px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-50">Remove</button>
        </td>
      </tr>
    `
    )
    .join("");
};

export const renderCartPage = () => {
  const items = getCartViewItems();

  return `
    <section>
      <div class="mb-4 flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold">Cart</h1>
          <p class="text-slate-600">Review your selected items.</p>
        </div>
        <a href="#/products" class="text-sm font-medium text-blue-600 hover:underline">Continue Shopping</a>
      </div>

      <div class="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <div class="overflow-x-auto">
          <table class="min-w-full">
            <thead class="bg-slate-50">
              <tr>
                <th class="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Product</th>
                <th class="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Variant</th>
                <th class="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Price</th>
                <th class="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Qty</th>
                <th class="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Action</th>
              </tr>
            </thead>
            <tbody id="cart-table-body">
              ${renderRows(items)}
            </tbody>
          </table>
        </div>
      </div>

      <div class="mt-4 flex items-center justify-between">
        <p id="cart-total" class="text-lg font-semibold text-slate-900">Total: $${getTotal(items).toFixed(2)}</p>
        <div class="flex items-center gap-2">
          <button type="button" id="clear-cart-btn" class="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50">Clear Cart</button>
          <button type="button" id="checkout-btn" class="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">Checkout</button>
        </div>
      </div>

      <p id="cart-feedback" class="mt-3 hidden text-sm"></p>
    </section>
  `;
};

export const mountCartPage = () => {
  const tableBody = document.querySelector("#cart-table-body");
  const total = document.querySelector("#cart-total");
  const clearButton = document.querySelector("#clear-cart-btn");
  const checkoutButton = document.querySelector("#checkout-btn");
  const feedback = document.querySelector("#cart-feedback");

  if (!tableBody || !total || !clearButton || !checkoutButton || !feedback) return;

  const refresh = () => {
    const items = getCartViewItems();
    tableBody.innerHTML = renderRows(items);
    total.textContent = `Total: $${getTotal(items).toFixed(2)}`;
  };

  const setFeedback = (message, type = "success") => {
    feedback.textContent = message;
    feedback.classList.remove("hidden", "text-red-600", "text-emerald-700");
    feedback.classList.add(type === "error" ? "text-red-600" : "text-emerald-700");
  };

  tableBody.addEventListener("click", (event) => {
    const removeButton = event.target.closest("button[data-remove-product-id]");
    if (removeButton) {
      const productId = removeButton.dataset.removeProductId;
      const variantId = removeButton.dataset.removeVariantId || null;
      if (!productId) return;

      removeCartItem({ productId, variantId });
      refresh();
      setFeedback("Item removed.");
      return;
    }

    const qtyButton = event.target.closest("button[data-qty-action]");
    if (!qtyButton) return;

    const action = qtyButton.dataset.qtyAction;
    const productId = qtyButton.dataset.productId;
    const variantId = qtyButton.dataset.variantId || null;
    if (!action || !productId) return;

    const current = getCartItems().find(
      (item) => item.productId === productId && (item.variantId || null) === (variantId || null)
    );

    if (!current) return;

    const nextQuantity = action === "increase" ? current.quantity + 1 : current.quantity - 1;
    updateCartQuantity({ productId, variantId, quantity: nextQuantity });
    refresh();
    setFeedback(action === "increase" ? "Quantity updated." : "Quantity reduced.");
  });

  clearButton.addEventListener("click", () => {
    clearCart();
    refresh();
    setFeedback("Cart cleared.");
  });

  checkoutButton.addEventListener("click", () => {
    const items = getCartViewItems();
    if (!items.length) {
      setFeedback("Cart is empty. Add products before checkout.", "error");
      return;
    }

    window.location.hash = "#/checkout";
  });
};
