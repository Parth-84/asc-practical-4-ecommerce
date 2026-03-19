const CART_STORAGE_KEY = "ve_cart";

const parseItems = (raw) => {
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter((item) => item && typeof item === "object");
  } catch {
    return [];
  }
};

const saveItems = (items) => {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
};

const normalizeItem = (item) => {
  if (!item || typeof item !== "object") return null;

  const productId = String(item.productId || "").trim();
  if (!productId) return null;

  const variantId = item.variantId ? String(item.variantId).trim() : null;
  const quantity = Number(item.quantity || 0);
  if (!Number.isInteger(quantity) || quantity <= 0) return null;

  return { productId, variantId, quantity };
};

const findItemIndex = (items, productId, variantId = null) =>
  items.findIndex((item) => item.productId === productId && (item.variantId || null) === (variantId || null));

export const getCartItems = () =>
  parseItems(localStorage.getItem(CART_STORAGE_KEY)).map(normalizeItem).filter(Boolean);

export const addToCart = ({ productId, variantId = null, quantity = 1 }) => {
  const normalizedProductId = String(productId || "").trim();
  if (!normalizedProductId) {
    throw new Error("productId is required to add to cart.");
  }

  const qty = Number(quantity || 1);
  if (!Number.isInteger(qty) || qty <= 0) {
    throw new Error("Quantity must be a positive integer.");
  }

  const normalizedVariantId = variantId ? String(variantId).trim() : null;
  const items = getCartItems();
  const existingIndex = findItemIndex(items, normalizedProductId, normalizedVariantId);

  if (existingIndex > -1) {
    items[existingIndex].quantity += qty;
    saveItems(items);
    return items[existingIndex];
  }

  const newItem = {
    productId: normalizedProductId,
    variantId: normalizedVariantId,
    quantity: qty,
  };

  items.push(newItem);
  saveItems(items);
  return newItem;
};

export const updateCartQuantity = ({ productId, variantId = null, quantity }) => {
  const normalizedProductId = String(productId || "").trim();
  if (!normalizedProductId) {
    throw new Error("productId is required to update cart quantity.");
  }

  const normalizedVariantId = variantId ? String(variantId).trim() : null;
  const qty = Number(quantity);
  if (!Number.isInteger(qty)) {
    throw new Error("Quantity must be an integer.");
  }

  const items = getCartItems();
  const index = findItemIndex(items, normalizedProductId, normalizedVariantId);
  if (index === -1) return null;

  if (qty <= 0) {
    items.splice(index, 1);
    saveItems(items);
    return null;
  }

  items[index].quantity = qty;
  saveItems(items);
  return items[index];
};

export const removeCartItem = ({ productId, variantId = null }) => {
  const normalizedProductId = String(productId || "").trim();
  if (!normalizedProductId) return false;

  const normalizedVariantId = variantId ? String(variantId).trim() : null;
  const items = getCartItems();
  const next = items.filter(
    (item) => !(item.productId === normalizedProductId && (item.variantId || null) === (normalizedVariantId || null))
  );

  const removed = next.length !== items.length;
  saveItems(next);
  return removed;
};

export const clearCart = () => {
  localStorage.removeItem(CART_STORAGE_KEY);
};

export const getCartCount = () => getCartItems().reduce((sum, item) => sum + Number(item.quantity || 0), 0);
