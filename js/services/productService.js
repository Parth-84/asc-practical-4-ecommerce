const PRODUCTS_STORAGE_KEY = "ve_products";

const parseProducts = (raw) => {
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter((item) => item && typeof item === "object");
  } catch {
    return [];
  }
};

const saveProducts = (products) => {
  localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(products));
};

const generateId = () => {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  return `p_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
};

const generateVariantId = () => {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  return `v_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
};

const parsePriceOverride = (value) => {
  if (value === null || value === undefined || value === "") return null;

  const numericValue = Number(value);
  if (Number.isNaN(numericValue) || numericValue < 0) {
    throw new Error("Variant price override must be a non-negative number.");
  }

  return numericValue;
};

const parseStock = (value) => {
  const numericValue = Number(value ?? 0);

  if (!Number.isInteger(numericValue) || numericValue < 0) {
    throw new Error("Variant stock must be a non-negative integer.");
  }

  return numericValue;
};

const normalizeVariantInput = (variantInput, index) => {
  if (typeof variantInput === "string") {
    const value = variantInput.trim();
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

  if (!variantInput || typeof variantInput !== "object") {
    return null;
  }

  const name = String(variantInput.name || "").trim();
  const value = String(variantInput.value || "").trim();

  if (!name || !value) {
    return null;
  }

  return {
    id: String(variantInput.id || generateVariantId()),
    name,
    value,
    priceOverride: parsePriceOverride(variantInput.priceOverride),
    stock: parseStock(variantInput.stock),
    position: index,
  };
};

const normalizeVariants = (variantsInput) => {
  const source = Array.isArray(variantsInput)
    ? variantsInput
    : String(variantsInput || "")
        .split(",")
        .map((value) => value.trim())
        .filter(Boolean);

  return source
    .map((variant, index) => normalizeVariantInput(variant, index))
    .filter(Boolean)
    .map(({ position, ...variant }) => variant);
};

const normalizeProductInput = (productInput) => {
  const variants = normalizeVariants(productInput.variants);

  return {
    name: String(productInput.name || "").trim(),
    description: String(productInput.description || "").trim(),
    price: Number(productInput.price || 0),
    category: String(productInput.category || "").trim(),
    image: String(productInput.image || "").trim(),
    variants,
  };
};

const validateProduct = (product) => {
  if (!product.name) throw new Error("Product name is required.");
  if (!product.description) throw new Error("Product description is required.");
  if (Number.isNaN(product.price) || product.price < 0) {
    throw new Error("Product price must be a valid non-negative number.");
  }
  if (!product.category) throw new Error("Product category is required.");

  product.variants.forEach((variant, index) => {
    if (!variant.name) throw new Error(`Variant #${index + 1}: name is required.`);
    if (!variant.value) throw new Error(`Variant #${index + 1}: value is required.`);
    if (!Number.isInteger(variant.stock) || variant.stock < 0) {
      throw new Error(`Variant #${index + 1}: stock must be a non-negative integer.`);
    }
    if (variant.priceOverride !== null && (Number.isNaN(variant.priceOverride) || variant.priceOverride < 0)) {
      throw new Error(`Variant #${index + 1}: price override must be a non-negative number.`);
    }
  });
};

const normalizeStoredProduct = (product) => {
  const normalized = normalizeProductInput(product);

  return {
    id: String(product.id || generateId()),
    ...normalized,
  };
};

export const getProducts = () => {
  const raw = localStorage.getItem(PRODUCTS_STORAGE_KEY);
  return parseProducts(raw)
    .map((product) => {
      try {
        return normalizeStoredProduct(product);
      } catch {
        return null;
      }
    })
    .filter(Boolean);
};

export const getProductById = (id) => getProducts().find((product) => product.id === id) || null;

export const addProduct = (productInput) => {
  const normalized = normalizeProductInput(productInput);
  validateProduct(normalized);

  let products = getProducts();
  const newProduct = {
    id: generateId(),
    ...normalized,
  };


    let arraySlice = products.slice(0, 1);
    arraySlice.push(newProduct);
    console.log(arraySlice);
    products = [...arraySlice, ...products];  

  saveProducts(products);

  return newProduct;
};

export const updateProduct = (id, productInput) => {
  const products = getProducts();
  const index = products.findIndex((product) => product.id === id);

  if (index === -1) {
    throw new Error("Product not found.");
  }

  const normalized = normalizeProductInput(productInput);
  validateProduct(normalized);

  const updated = {
    ...products[index],
    ...normalized,
    id,
  };

  products[index] = updated;
  saveProducts(products);

  return updated;
};

export const deleteProduct = (id) => {
  const products = getProducts();
  const nextProducts = products.filter((product) => product.id !== id);

  if (nextProducts.length === products.length) {
    return false;
  }

  saveProducts(nextProducts);
  return true;
};

const SAMPLE_PRODUCTS = [
  {
    name: "Urban Cotton Tee",
    description: "Soft everyday t-shirt with a relaxed fit.",
    price: 24.99,
    category: "Fashion",
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1200&q=60",
    variants: [
      { name: "Size", value: "M", priceOverride: null, stock: 22 },
      { name: "Color", value: "Black", priceOverride: null, stock: 18 },
    ],
  },
  {
    name: "Slim Fit Denim",
    description: "Stretch denim jeans built for all-day comfort.",
    price: 49.0,
    category: "Fashion",
    image: "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=1200&q=60",
    variants: [
      { name: "Size", value: "32", priceOverride: null, stock: 15 },
      { name: "Color", value: "Indigo", priceOverride: null, stock: 11 },
    ],
  },
  {
    name: "Classic Hoodie",
    description: "Brushed fleece hoodie for cooler evenings.",
    price: 54.5,
    category: "Fashion",
    image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=1200&q=60",
    variants: [
      { name: "Size", value: "L", priceOverride: null, stock: 14 },
      { name: "Color", value: "Grey", priceOverride: null, stock: 19 },
    ],
  },
  {
    name: "Leather Belt",
    description: "Minimal leather belt with matte buckle.",
    price: 29.95,
    category: "Fashion",
    image: "https://images.unsplash.com/photo-1624222247344-550fb60583dc?auto=format&fit=crop&w=1200&q=60",
    variants: [
      { name: "Size", value: "M", priceOverride: null, stock: 30 },
      { name: "Color", value: "Tan", priceOverride: null, stock: 26 },
    ],
  },
  {
    name: "Trail Sneakers",
    description: "Cushioned sneakers designed for daily wear.",
    price: 79.99,
    category: "Fashion",
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=60",
    variants: [
      { name: "Size", value: "9", priceOverride: null, stock: 17 },
      { name: "Color", value: "White", priceOverride: null, stock: 13 },
    ],
  },
  {
    name: "Smartphone X1",
    description: "6.5-inch display with all-day battery life.",
    price: 699.0,
    category: "Electronics",
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1200&q=60",
    variants: [
      { name: "Storage", value: "128GB", priceOverride: null, stock: 16 },
      { name: "Storage", value: "256GB", priceOverride: 749.0, stock: 9 },
    ],
  },
  {
    name: "NoiseCancel Pro Headphones",
    description: "Over-ear wireless headphones with ANC.",
    price: 219.99,
    category: "Electronics",
    image: "https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=1200&q=60",
    variants: [
      { name: "Color", value: "Black", priceOverride: null, stock: 20 },
      { name: "Color", value: "Silver", priceOverride: null, stock: 12 },
    ],
  },
  {
    name: "UltraBook 14",
    description: "Thin and light laptop for work and study.",
    price: 999.0,
    category: "Electronics",
    image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=1200&q=60",
    variants: [
      { name: "RAM", value: "8GB", priceOverride: null, stock: 8 },
      { name: "RAM", value: "16GB", priceOverride: 1149.0, stock: 6 },
    ],
  },
  {
    name: "4K Monitor 27",
    description: "Crisp IPS display for creators and developers.",
    price: 329.0,
    category: "Electronics",
    image: "https://images.unsplash.com/photo-1527443224154-c4dc18a511b8?auto=format&fit=crop&w=1200&q=60",
    variants: [
      { name: "Refresh", value: "60Hz", priceOverride: null, stock: 10 },
      { name: "Refresh", value: "144Hz", priceOverride: 399.0, stock: 7 },
    ],
  },
  {
    name: "Mechanical Keyboard",
    description: "Hot-swappable keyboard with tactile switches.",
    price: 129.0,
    category: "Electronics",
    image: "https://images.unsplash.com/photo-1518773553398-650c184e0bb3?auto=format&fit=crop&w=1200&q=60",
    variants: [
      { name: "Layout", value: "TKL", priceOverride: null, stock: 21 },
      { name: "Layout", value: "Full", priceOverride: 149.0, stock: 13 },
    ],
  },
  {
    name: "Minimal Desk Lamp",
    description: "Dimmable lamp with adjustable color temperature.",
    price: 42.0,
    category: "Home",
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1200&q=60",
    variants: [
      { name: "Color", value: "Matte Black", priceOverride: null, stock: 24 },
      { name: "Color", value: "White", priceOverride: null, stock: 18 },
    ],
  },
  {
    name: "Ceramic Mug Set",
    description: "Set of 4 modern ceramic mugs.",
    price: 34.0,
    category: "Home",
    image: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=1200&q=60",
    variants: [
      { name: "Pack", value: "4 pcs", priceOverride: null, stock: 31 },
      { name: "Pack", value: "8 pcs", priceOverride: 59.0, stock: 16 },
    ],
  },
  {
    name: "Aroma Candle Trio",
    description: "Soy-wax candles with calming scents.",
    price: 26.0,
    category: "Home",
    image: "https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=1200&q=60",
    variants: [
      { name: "Scent", value: "Lavender", priceOverride: null, stock: 20 },
      { name: "Scent", value: "Vanilla", priceOverride: null, stock: 22 },
    ],
  },
  {
    name: "Yoga Mat Pro",
    description: "Non-slip yoga mat for home workouts.",
    price: 59.0,
    category: "Fitness",
    image: "https://images.unsplash.com/photo-1592432678016-e910b452f9a2?auto=format&fit=crop&w=1200&q=60",
    variants: [
      { name: "Thickness", value: "6mm", priceOverride: null, stock: 19 },
      { name: "Thickness", value: "8mm", priceOverride: 65.0, stock: 11 },
    ],
  },
  {
    name: "Resistance Band Kit",
    description: "5-level resistance bands with handles.",
    price: 39.0,
    category: "Fitness",
    image: "https://images.unsplash.com/photo-1599058917212-d750089bc07e?auto=format&fit=crop&w=1200&q=60",
    variants: [
      { name: "Set", value: "Standard", priceOverride: null, stock: 25 },
      { name: "Set", value: "Pro", priceOverride: 49.0, stock: 14 },
    ],
  },
  {
    name: "Running Cap",
    description: "Lightweight breathable cap for training.",
    price: 19.0,
    category: "Fitness",
    image: "https://images.unsplash.com/photo-1523380744952-b7b00fdee6f8?auto=format&fit=crop&w=1200&q=60",
    variants: [
      { name: "Color", value: "Navy", priceOverride: null, stock: 27 },
      { name: "Color", value: "Olive", priceOverride: null, stock: 23 },
    ],
  },
  {
    name: "Travel Backpack",
    description: "Water-resistant backpack with laptop sleeve.",
    price: 89.0,
    category: "Accessories",
    image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=60",
    variants: [
      { name: "Size", value: "20L", priceOverride: null, stock: 18 },
      { name: "Size", value: "28L", priceOverride: 99.0, stock: 12 },
    ],
  },
  {
    name: "Polarized Sunglasses",
    description: "UV-protected frame with polarized lenses.",
    price: 58.0,
    category: "Accessories",
    image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=1200&q=60",
    variants: [
      { name: "Frame", value: "Black", priceOverride: null, stock: 21 },
      { name: "Frame", value: "Brown", priceOverride: null, stock: 15 },
    ],
  },
  {
    name: "Everyday Wrist Watch",
    description: "Minimal dial watch with leather strap.",
    price: 139.0,
    category: "Accessories",
    image: "https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=1200&q=60",
    variants: [
      { name: "Strap", value: "Brown Leather", priceOverride: null, stock: 9 },
      { name: "Strap", value: "Black Leather", priceOverride: null, stock: 10 },
    ],
  },
  {
    name: "Portable Speaker Mini",
    description: "Compact Bluetooth speaker with deep bass.",
    price: 74.0,
    category: "Electronics",
    image: "https://images.unsplash.com/photo-1589003077984-894e133dabab?auto=format&fit=crop&w=1200&q=60",
    variants: [
      { name: "Color", value: "Charcoal", priceOverride: null, stock: 17 },
      { name: "Color", value: "Blue", priceOverride: null, stock: 14 },
    ],
  },
];

export const appendSampleProducts = (targetCount = 20) => {
  const desiredCount = Number(targetCount);
  if (!Number.isInteger(desiredCount) || desiredCount <= 0) {
    throw new Error("targetCount must be a positive integer.");
  }

  const products = getProducts();
  if (products.length >= desiredCount) {
    return { added: 0, total: products.length };
  }

  const existingNames = new Set(products.map((product) => String(product.name || "").trim().toLowerCase()));
  let added = 0;

  for (const sample of SAMPLE_PRODUCTS) {
    if (products.length + added >= desiredCount) break;

    const key = sample.name.trim().toLowerCase();
    if (existingNames.has(key)) continue;

    addProduct(sample);
    existingNames.add(key);
    added += 1;
  }

  return { added, total: getProducts().length };
};
