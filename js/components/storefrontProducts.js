import { addToCart } from "../services/cartService.js";
import { renderProductCard } from "./productCard.js";
import { getProducts } from "../services/productService.js";

const escapeHtml = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

const getCategoryOptions = (products) => {
  const categories = Array.from(
    new Set(
      products
        .map((product) => String(product.category || "").trim())
        .filter(Boolean)
    )
  ).sort((a, b) => a.localeCompare(b));

  return [{ key: "all", label: "All Categories" }, ...categories.map((entry) => ({ key: entry, label: entry }))];
};

export const renderStorefrontProducts = () => {
  const products = getProducts();
  const categoryOptions = getCategoryOptions(products);

  return `
    <section>
      <div class="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 class="text-2xl font-bold">Products</h1>
          <p class="text-slate-600">Browse products, filter by category, and view details.</p>
        </div>
        <div class="flex items-center gap-2">
          <label for="products-category-filter" class="text-sm font-medium text-slate-600">Category</label>
          <select id="products-category-filter" class="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm">
            ${categoryOptions
              .map((option) => `<option value="${escapeHtml(option.key)}">${escapeHtml(option.label)}</option>`)
              .join("")}
          </select>
        </div>
      </div>

      <p id="products-feedback" class="mb-3 hidden text-sm"></p>

      <p id="products-empty-filter" class="mb-3 hidden rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-700">
        No products match this category.
      </p>

      <div id="store-products-grid" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        ${
          products.length
            ? products.map((product) => renderProductCard(product)).join("")
            : '<div class="rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-700">No products available yet. Admin can add products from Admin > Products.</div>'
        }
      </div>
    </section>
  `;
};

export const mountStorefrontProducts = ({ isCustomerAuthenticated }) => {
  const grid = document.querySelector("#store-products-grid");
  const feedback = document.querySelector("#products-feedback");
  const filter = document.querySelector("#products-category-filter");
  const emptyFilterNotice = document.querySelector("#products-empty-filter");

  if (!grid || !feedback || !filter || !emptyFilterNotice) return;

  const renderGrid = (category) => {
    const products = getProducts();
    const filtered =
      category === "all"
        ? products
        : products.filter((product) => String(product.category || "").trim() === category);

    if (!filtered.length) {
      grid.innerHTML = "";
      emptyFilterNotice.classList.remove("hidden");
      return;
    }

    emptyFilterNotice.classList.add("hidden");
    grid.innerHTML = filtered.map((product) => renderProductCard(product)).join("");
  };

  const setFeedback = (message, type = "success") => {
    feedback.textContent = message;
    feedback.classList.remove("hidden", "text-red-600", "text-emerald-700");
    feedback.classList.add(type === "error" ? "text-red-600" : "text-emerald-700");
  };

  grid.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-add-to-cart]");
    if (!button) return;

    if (!isCustomerAuthenticated()) {
      window.location.hash = "#/customer/login";
      return;
    }

    const productId = button.dataset.addToCart;
    if (!productId) return;

    const product = getProducts().find((entry) => entry.id === productId);
    if (!product) {
      setFeedback("Product unavailable.", "error");
      return;
    }

    const variant = Array.isArray(product.variants) && product.variants.length ? product.variants[0] : null;

    addToCart({
      productId: product.id,
      variantId: variant ? variant.id : null,
      quantity: 1,
    });

    setFeedback("Item added to cart.");
  });

  filter.addEventListener("change", () => {
    renderGrid(filter.value);
  });

  renderGrid(filter.value);
};
