import {
  addProduct,
  deleteProduct,
  getProducts,
  getProductById,
  updateProduct,
} from "../services/productService.js";

const escapeHtml = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

const generateVariantId = () => {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  return `v_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
};

const totalProducts = getProducts();



const normalizeExistingVariant = (variant, index) => {
  if (typeof variant === "string") {
    const value = variant.trim();
    if (!value) return null;

    return {
      id: generateVariantId(),
      name: "Option",
      value,
      priceOverride: null,
      stock: 0,
      position: index,
    };
  }

  if (!variant || typeof variant !== "object") return null;

  const name = String(variant.name || "").trim();
  const value = String(variant.value || "").trim();

  if (!name || !value) return null;

  return {
    id: String(variant.id || generateVariantId()),
    name,
    value,
    priceOverride:
      variant.priceOverride === null || variant.priceOverride === undefined || variant.priceOverride === ""
        ? null
        : Number(variant.priceOverride),
    stock: Number.isInteger(Number(variant.stock)) ? Number(variant.stock) : 0,
    position: index,
  };
};

const getVariantSummary = (variants) => {
  if (!Array.isArray(variants) || !variants.length) {
    return "-";
  }

  return variants
    .map((variant) => {
      const label = `${variant.name}: ${variant.value}`;
      const priceText =
        variant.priceOverride === null || variant.priceOverride === undefined
          ? ""
          : `, +$${Number(variant.priceOverride).toFixed(2)}`;
      return `${label} (stock: ${variant.stock}${priceText})`;
    })
    .join(" | ");
};

const getRowMarkup = (product) => `
  <tr class="border-b border-slate-100">
    <td class="px-3 py-2 text-sm text-slate-800">${escapeHtml(product.name)}</td>
    <td class="px-3 py-2 text-sm text-slate-700">${escapeHtml(product.category)}</td>
    <td class="px-3 py-2 text-sm text-slate-700">$${Number(product.price).toFixed(2)}</td>
    <td class="px-3 py-2 text-xs text-slate-700">${escapeHtml(getVariantSummary(product.variants))}</td>
    <td class="px-3 py-2 text-sm">
      <div class="flex items-center gap-2">
        <button
          type="button"
          data-action="edit"
          data-id="${product.id}"
          class="rounded border border-slate-300 px-2 py-1 text-xs font-medium hover:bg-slate-50"
        >
          Edit
        </button>
        <button
          type="button"
          data-action="delete"
          data-id="${product.id}"
          class="rounded border border-red-200 px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
        >
          Delete
        </button>
      </div>
    </td>
  </tr>
`;

const buildFormValues = (product) => ({
  id: product?.id || "",
  name: product?.name || "",
  description: product?.description || "",
  price: product?.price ?? "",
  category: product?.category || "",
  image: product?.image || "",
});

const setFormValues = (form, product) => {
  const values = buildFormValues(product);

  form.elements.id.value = values.id;
  form.elements.name.value = values.name;
  form.elements.description.value = values.description;
  form.elements.price.value = values.price;
  form.elements.category.value = values.category;
  form.elements.image.value = values.image;
};

const readFormProductInput = (form, variants) => {
  const formData = new FormData(form);

  return {
    id: String(formData.get("id") || ""),
    name: String(formData.get("name") || ""),
    description: String(formData.get("description") || ""),
    price: String(formData.get("price") || ""),
    category: String(formData.get("category") || ""),
    image: String(formData.get("image") || ""),
    variants,
  };
};

const renderDraftVariantRows = (variants) => {
  if (!variants.length) {
    return `
      <tr>
        <td colspan="5" class="px-3 py-3 text-xs text-slate-500">No variants added yet.</td>
      </tr>
    `;
  }

  return variants
    .map(
      (variant) => `
        <tr class="border-b border-slate-100">
          <td class="px-3 py-2 text-xs text-slate-700">${escapeHtml(variant.name)}</td>
          <td class="px-3 py-2 text-xs text-slate-700">${escapeHtml(variant.value)}</td>
          <td class="px-3 py-2 text-xs text-slate-700">${
            variant.priceOverride === null ? "-" : `$${Number(variant.priceOverride).toFixed(2)}`
          }</td>
          <td class="px-3 py-2 text-xs text-slate-700">${variant.stock}</td>
          <td class="px-3 py-2 text-xs text-slate-700">
            <button
              type="button"
              data-variant-remove="${variant.id}"
              class="rounded border border-red-200 px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
            >
              Remove
            </button>
          </td>
        </tr>
      `
    )
    .join("");
};
const getPaginatedProducts = (page, pageSize) => {
    const products = getProducts();
    const startIndex = (page - 1) * pageSize;
    return products.slice(startIndex, startIndex + pageSize);
}

const renderProductsTableRows = (products) => {
  if (!products.length) {
    return `
      <tr>
        <td colspan="5" class="px-3 py-6 text-center text-sm text-slate-500">
          No products yet. Add your first product from the form.
        </td>
      </tr>
    `;
  }

  return products.map((product) => getRowMarkup(product)).join("");
    // return getPaginatedProducts(1,5).map((product) => getRowMarkup(product)).join("");
};


const renderPagination = (totalProducts, currentPage, pageSize) => {
    const totalPages = Math.ceil(totalProducts / pageSize);

    if(totalPages<=1) {
        return null;
    }

    if(currentPage > totalPages) {
        return "";
    } else if (currentPage <= totalPages) {
        let pagesButtons = "";
        for(let i=0; i<totalPages; i++) {
            pagesButtons += `<button type="button" class="pagebtn btn p-2">${i+1}</button>`;
        }
        return pagesButtons;
    }

    return "";
}


export const renderAdminProductsPage = () => {
//   const products = getProducts();
  const products = getPaginatedProducts(1, 5);


  return `
    <section>
      <div class="mb-4 flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold">Admin Products</h1>
          <p class="text-slate-600">Add, edit, delete, and review products.</p>
        </div>
        <a href="#/admin/dashboard" class="text-sm font-medium text-blue-600 hover:underline">Back to Dashboard</a>
      </div>

      <div class="grid gap-6 lg:grid-cols-[1.1fr_1.5fr]">
        <form id="product-form" class="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <input type="hidden" name="id" value="" />
          <h2 id="product-form-title" class="mb-4 text-lg font-semibold">Add Product</h2>

          <div class="space-y-3">
            <div>
              <label class="mb-1 block text-sm font-medium text-slate-700" for="product-name">Name</label>
              <input id="product-name" name="name" required class="w-full rounded-md border border-slate-300 px-3 py-2" />
            </div>

            <div>
              <label class="mb-1 block text-sm font-medium text-slate-700" for="product-description">Description</label>
              <textarea id="product-description" name="description" required rows="3" class="w-full rounded-md border border-slate-300 px-3 py-2"></textarea>
            </div>

            <div class="grid gap-3 sm:grid-cols-2">
              <div>
                <label class="mb-1 block text-sm font-medium text-slate-700" for="product-price">Price</label>
                <input id="product-price" name="price" type="number" min="0" step="0.01" required class="w-full rounded-md border border-slate-300 px-3 py-2" />
              </div>
              <div>
                <label class="mb-1 block text-sm font-medium text-slate-700" for="product-category">Category</label>
                <input id="product-category" name="category" required class="w-full rounded-md border border-slate-300 px-3 py-2" />
              </div>
            </div>

            <div>
              <label class="mb-1 block text-sm font-medium text-slate-700" for="product-image">Image URL</label>
              <input id="product-image" name="image" class="w-full rounded-md border border-slate-300 px-3 py-2" />
            </div>

            <div>
              <label class="mb-1 block text-sm font-medium text-slate-700">Variants</label>
              <div class="rounded-md border border-slate-200 p-3">
                <div class="grid gap-2 sm:grid-cols-2">
                  <div>
                    <label class="mb-1 block text-xs font-medium text-slate-600" for="variant-name">Type</label>
                    <input id="variant-name" placeholder="Size / Color / Storage / RAM" class="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label class="mb-1 block text-xs font-medium text-slate-600" for="variant-value">Value</label>
                    <input id="variant-value" placeholder="M / Red / 256GB / 16GB" class="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label class="mb-1 block text-xs font-medium text-slate-600" for="variant-price-override">Price Override</label>
                    <input id="variant-price-override" type="number" min="0" step="0.01" placeholder="Optional" class="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label class="mb-1 block text-xs font-medium text-slate-600" for="variant-stock">Stock</label>
                    <input id="variant-stock" type="number" min="0" step="1" value="0" class="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
                  </div>
                </div>

                <div class="mt-2 flex items-center gap-2">
                  <button type="button" id="add-variant-btn" class="rounded-md border border-slate-300 px-3 py-2 text-xs font-medium hover:bg-slate-50">Add Variant</button>
                  <p class="text-xs text-slate-500">Examples: Size M, Color Red, Storage 256GB, RAM 16GB</p>
                </div>

                <p id="variant-feedback" class="mt-2 hidden text-xs"></p>

                <div class="mt-3 overflow-x-auto rounded-md border border-slate-200">
                  <table class="min-w-full">
                    <thead class="bg-slate-50">
                      <tr>
                        <th class="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Type</th>
                        <th class="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Value</th>
                        <th class="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Price Override</th>
                        <th class="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Stock</th>
                        <th class="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Action</th>
                      </tr>
                    </thead>
                    <tbody id="variant-draft-body">
                      ${renderDraftVariantRows([])}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          <p id="product-form-feedback" class="mt-3 hidden text-sm"></p>

          <div class="mt-4 flex items-center gap-2">
            <button type="submit" class="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">Save Product</button>
            <button type="button" id="product-form-reset" class="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50">Clear</button>
          </div>
        </form>

        <section class="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
          <div class="border-b border-slate-200 px-4 py-3">
            <h2 id="products-count-title" class="text-lg font-semibold">All Products (${products.length})</h2>
          </div>
          <div class="overflow-x-auto">
            <table class="min-w-full">
              <thead class="bg-slate-50">
                <tr>
                  <th class="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Name</th>
                  <th class="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Category</th>
                  <th class="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Price</th>
                  <th class="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Variants</th>
                  <th class="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Actions</th>
                </tr>
              </thead>
              <tbody id="products-table-body">
                ${renderProductsTableRows(products)}
              </tbody>
            </table>
            <div class="pagination p-4">
                ${renderPagination(totalProducts.length, 1,5)}
            </div>
          </div>
        </section>
      </div>
    </section>
  `;
};

export const mountAdminProductsPage = () => {
  const form = document.querySelector("#product-form");
  const formTitle = document.querySelector("#product-form-title");
  const feedback = document.querySelector("#product-form-feedback");
  const resetButton = document.querySelector("#product-form-reset");
  const tableBody = document.querySelector("#products-table-body");
  const variantNameInput = document.querySelector("#variant-name");
  const variantValueInput = document.querySelector("#variant-value");
  const variantPriceOverrideInput = document.querySelector("#variant-price-override");
  const variantStockInput = document.querySelector("#variant-stock");
  const addVariantButton = document.querySelector("#add-variant-btn");
  const variantDraftBody = document.querySelector("#variant-draft-body");
  const variantFeedback = document.querySelector("#variant-feedback");
  const pageButtons = document.querySelectorAll(".pagebtn");

  if (
    !form ||
    !formTitle ||
    !feedback ||
    !resetButton ||
    !tableBody ||
    !variantNameInput ||
    !variantValueInput ||
    !variantPriceOverrideInput ||
    !variantStockInput ||
    !addVariantButton ||
    !variantDraftBody ||
    !variantFeedback
  ) {
    return;
  }

  let draftVariants = [];

  const refreshTable = (page=1) => {
    const products = getPaginatedProducts(page, 5);
    tableBody.innerHTML = renderProductsTableRows(products);

    const countHeading = document.querySelector("#products-count-title");
    if (countHeading) {
      countHeading.textContent = `All Products (${products.length})`;
    }
  };

  const setFeedback = (message, type = "success") => {
    feedback.textContent = message;
    feedback.classList.remove("hidden", "text-red-600", "text-emerald-700");
    feedback.classList.add(type === "error" ? "text-red-600" : "text-emerald-700");
  };

  const setVariantFeedback = (message, type = "success") => {
    variantFeedback.textContent = message;
    variantFeedback.classList.remove("hidden", "text-red-600", "text-emerald-700", "text-slate-500");
    variantFeedback.classList.add(type === "error" ? "text-red-600" : "text-emerald-700");
  };

  const clearVariantFeedback = () => {
    variantFeedback.classList.add("hidden");
  };

  const renderVariantDraft = () => {
    variantDraftBody.innerHTML = renderDraftVariantRows(draftVariants);
  };

  const resetVariantInputs = () => {
    variantNameInput.value = "";
    variantValueInput.value = "";
    variantPriceOverrideInput.value = "";
    variantStockInput.value = "0";
  };

  const resetFormState = () => {
    setFormValues(form, null);
    formTitle.textContent = "Add Product";
    draftVariants = [];
    renderVariantDraft();
    resetVariantInputs();
    clearVariantFeedback();
  };

      pageButtons.forEach((button) => {
        button.addEventListener("click", (event) => {
            const page = event.target.textContent;
            refreshTable(page);
                pageButtons.forEach((btn) => btn.classList.remove("bg-blue-600", "text-white"));
            event.target.classList.add("bg-blue-600", "text-white");
            
        });
    });
  
  addVariantButton.addEventListener("click", () => {
    const name = variantNameInput.value.trim();
    const value = variantValueInput.value.trim();
    const rawPriceOverride = variantPriceOverrideInput.value.trim();
    const rawStock = variantStockInput.value.trim();

    if (!name || !value) {
      setVariantFeedback("Variant type and value are required.", "error");
      return;
    }

    const stock = Number(rawStock || 0);
    if (!Number.isInteger(stock) || stock < 0) {
      setVariantFeedback("Variant stock must be a non-negative integer.", "error");
      return;
    }

    let priceOverride = null;
    if (rawPriceOverride) {
      const parsed = Number(rawPriceOverride);
      if (Number.isNaN(parsed) || parsed < 0) {
        setVariantFeedback("Variant price override must be a non-negative number.", "error");
        return;
      }
      priceOverride = parsed;
    }

    draftVariants.push({
      id: generateVariantId(),
      name,
      value,
      priceOverride,
      stock,
    });

    renderVariantDraft();
    resetVariantInputs();
    setVariantFeedback("Variant added.");
  });

  variantDraftBody.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-variant-remove]");
    if (!button) return;

    const variantId = button.dataset.variantRemove;
    if (!variantId) return;

    draftVariants = draftVariants.filter((variant) => variant.id !== variantId);
    renderVariantDraft();
    setVariantFeedback("Variant removed.");
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const input = readFormProductInput(form, draftVariants);

    try {
      if (input.id) {
        updateProduct(input.id, input);
        setFeedback("Product updated successfully.");
      } else {
        addProduct(input);
        setFeedback("Product added successfully.");
      }

      resetFormState();
      refreshTable();
    } catch (error) {
      setFeedback(error.message || "Unable to save product.", "error");
    }
  });

  tableBody.addEventListener("click", (event) => {
    const actionButton = event.target.closest("button[data-action]");
    if (!actionButton) return;

    const { action, id } = actionButton.dataset;
    if (!id) return;

    if (action === "edit") {
      const product = getProductById(id);
      if (!product) {
        setFeedback("Selected product no longer exists.", "error");
        refreshTable();
        return;
      }

      setFormValues(form, product);
      draftVariants = (Array.isArray(product.variants) ? product.variants : [])
        .map((variant, index) => normalizeExistingVariant(variant, index))
        .filter(Boolean)
        .map(({ position, ...variant }) => variant);
      renderVariantDraft();
      clearVariantFeedback();
      formTitle.textContent = "Edit Product";
      setFeedback("Edit mode enabled.");
      return;
    }

    if (action === "delete") {
      const shouldDelete = window.confirm("Delete this product?");
      if (!shouldDelete) return;

      const deleted = deleteProduct(id);
      if (deleted) {
        setFeedback("Product deleted successfully.");
        resetFormState();
        refreshTable();
      } else {
        setFeedback("Product not found.", "error");
      }
    }
  });

  resetButton.addEventListener("click", () => {
    resetFormState();
    feedback.classList.add("hidden");
  });

  renderVariantDraft();
};
