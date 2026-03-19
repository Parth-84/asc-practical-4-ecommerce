import { clearCart, getCartItems } from "../services/cartService.js";
import { getCustomerProfile } from "../services/authService.js";
import { placeOrder } from "../services/orderService.js";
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

const getUnitPrice = (product, variant) => {
  if (!product) return 0;
  if (!variant || variant.priceOverride === null || variant.priceOverride === undefined) {
    return Number(product.price || 0);
  }

  return Number(variant.priceOverride);
};

const getCheckoutItems = () =>
  getCartItems()
    .map((item) => {
      const product = getProductById(item.productId);
      if (!product) return null;

      const variant = Array.isArray(product.variants)
        ? product.variants.find((entry) => entry.id === item.variantId) || null
        : null;

      const unitPrice = getUnitPrice(product, variant);

      return {
        productId: item.productId,
        variantId: item.variantId,
        quantity: item.quantity,
        name: product.name,
        variantLabel: getVariantLabel(variant),
        unitPrice,
        lineTotal: unitPrice * Number(item.quantity || 0),
      };
    })
    .filter(Boolean);

const getTotal = (items) => items.reduce((sum, item) => sum + Number(item.lineTotal || 0), 0);

const renderSummaryRows = (items) => {
  if (!items.length) {
    return `
      <tr>
        <td colspan="4" class="px-3 py-6 text-center text-sm text-slate-500">Your cart is empty. Add products before checkout.</td>
      </tr>
    `;
  }

  return items
    .map(
      (item) => `
      <tr class="border-b border-slate-100">
        <td class="px-3 py-2 text-sm text-slate-800">${escapeHtml(item.name)}</td>
        <td class="px-3 py-2 text-sm text-slate-600">${escapeHtml(item.variantLabel)}</td>
        <td class="px-3 py-2 text-sm text-slate-700">${Number(item.quantity)}</td>
        <td class="px-3 py-2 text-sm text-slate-700">$${Number(item.lineTotal).toFixed(2)}</td>
      </tr>
    `
    )
    .join("");
};

export const renderCheckoutPage = () => {
  const items = getCheckoutItems();
  const total = getTotal(items);

  return `
    <section class="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
      <form id="checkout-form" class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h1 class="text-2xl font-bold text-slate-900">Checkout</h1>
        <p class="mt-1 text-sm text-slate-600">Enter shipping information to place your order.</p>

        <div class="mt-5 space-y-3">
          <div>
            <label for="checkout-name" class="mb-1 block text-sm font-medium text-slate-700">Name</label>
            <input id="checkout-name" name="name" required class="w-full rounded-md border border-slate-300 px-3 py-2" />
          </div>
          <div>
            <label for="checkout-address" class="mb-1 block text-sm font-medium text-slate-700">Address</label>
            <textarea id="checkout-address" name="address" required rows="3" class="w-full rounded-md border border-slate-300 px-3 py-2"></textarea>
          </div>
          <div>
            <label for="checkout-phone" class="mb-1 block text-sm font-medium text-slate-700">Phone</label>
            <input id="checkout-phone" name="phone" required class="w-full rounded-md border border-slate-300 px-3 py-2" />
          </div>
        </div>

        <p id="checkout-feedback" class="mt-3 hidden text-sm"></p>

        <div class="mt-5 flex items-center gap-2">
          <button type="submit" id="place-order-btn" class="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">Place Order</button>
          <a href="#/cart" class="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50">Back to Cart</a>
        </div>
      </form>

      <section class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div class="border-b border-slate-200 px-4 py-3">
          <h2 class="text-lg font-semibold text-slate-900">Order Summary</h2>
        </div>

        <div class="overflow-x-auto">
          <table class="min-w-full">
            <thead class="bg-slate-50">
              <tr>
                <th class="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Product</th>
                <th class="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Variant</th>
                <th class="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Qty</th>
                <th class="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Line Total</th>
              </tr>
            </thead>
            <tbody id="checkout-summary-body">
              ${renderSummaryRows(items)}
            </tbody>
          </table>
        </div>

        <div class="border-t border-slate-200 px-4 py-3">
          <p id="checkout-total" class="text-lg font-semibold text-slate-900">Total: $${total.toFixed(2)}</p>
        </div>
      </section>
    </section>
  `;
};

export const mountCheckoutPage = () => {
  const form = document.querySelector("#checkout-form");
  const feedback = document.querySelector("#checkout-feedback");
  const placeOrderButton = document.querySelector("#place-order-btn");

  if (!form || !feedback || !placeOrderButton) return;

  const setFeedback = (message, type = "success") => {
    feedback.textContent = message;
    feedback.classList.remove("hidden", "text-red-600", "text-emerald-700");
    feedback.classList.add(type === "error" ? "text-red-600" : "text-emerald-700");
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const items = getCheckoutItems();
    if (!items.length) {
      setFeedback("Cart is empty. Add products before placing order.", "error");
      return;
    }

    const formData = new FormData(form);
    const customerProfile = getCustomerProfile();
    const customer = {
      name: String(formData.get("name") || ""),
      address: String(formData.get("address") || ""),
      phone: String(formData.get("phone") || ""),
      email: String(customerProfile?.email || "customer@test.com"),
    };

    try {
      placeOrder({
        customer,
        items: items.map((item) => ({
          productId: item.productId,
          variantId: item.variantId,
          quantity: item.quantity,
        })),
        totalAmount: getTotal(items),
        customerEmail: customer.email,
      });

      clearCart();
      setFeedback("Order placed successfully.");
      placeOrderButton.disabled = true;
      placeOrderButton.classList.add("opacity-60", "cursor-not-allowed");

      setTimeout(() => {
        window.location.hash = "#/products";
      }, 900);
    } catch (error) {
      setFeedback(error.message || "Unable to place order.", "error");
    }
  });
};
