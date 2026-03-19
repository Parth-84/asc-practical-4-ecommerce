const STORE_TYPE_STORAGE_KEY = "ve_store_type";

const STORE_TYPES = {
  FASHION: "fashion",
  ELECTRONICS: "electronics",
  GENERIC: "generic",
};

const STORE_CONFIGS = {
  [STORE_TYPES.FASHION]: {
    key: STORE_TYPES.FASHION,
    label: "Fashion/Apparel",
    productAttributes: ["size", "color", "material", "fit", "brand"],
    uiLabels: {
      catalogTitle: "Style Catalog",
      productCardCta: "Choose Size",
    },
  },
  [STORE_TYPES.ELECTRONICS]: {
    key: STORE_TYPES.ELECTRONICS,
    label: "Electronics",
    productAttributes: ["brand", "model", "storage", "warranty", "power"],
    uiLabels: {
      catalogTitle: "Tech Catalog",
      productCardCta: "View Specs",
    },
  },
  [STORE_TYPES.GENERIC]: {
    key: STORE_TYPES.GENERIC,
    label: "Generic",
    productAttributes: ["name", "price", "sku", "category"],
    uiLabels: {
      catalogTitle: "Product Catalog",
      productCardCta: "View Details",
    },
  },
};

const isValidStoreType = (storeType) =>
  Object.prototype.hasOwnProperty.call(STORE_CONFIGS, storeType);

export const getAvailableStoreTypes = () =>
  Object.values(STORE_CONFIGS).map(({ key, label }) => ({ key, label }));

export const getStoreType = () => {
  const stored = localStorage.getItem(STORE_TYPE_STORAGE_KEY);
  if (!stored || !isValidStoreType(stored)) return null;
  return stored;
};

export const hasStoreType = () => Boolean(getStoreType());

export const setStoreType = (storeType) => {
  if (!isValidStoreType(storeType)) {
    throw new Error(`Unsupported store type: ${storeType}`);
  }

  localStorage.setItem(STORE_TYPE_STORAGE_KEY, storeType);
  return storeType;
};

export const clearStoreType = () => {
  localStorage.removeItem(STORE_TYPE_STORAGE_KEY);
};

export const getStoreConfig = (storeType = getStoreType()) => {
  if (!storeType || !isValidStoreType(storeType)) {
    return STORE_CONFIGS[STORE_TYPES.GENERIC];
  }

  return STORE_CONFIGS[storeType];
};

export { STORE_TYPES };
