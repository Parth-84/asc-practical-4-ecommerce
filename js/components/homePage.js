import { getProducts } from "../services/productService.js";
import { getStoreType } from "../services/storeService.js";
import { renderHeroBanner } from "./banner.js";
import { renderCategoryCard } from "./categoryCard.js";
import { renderProductCard } from "./productCard.js";

const STORE_TYPE_CATEGORIES = {
  fashion: [
    { title: "Men", subtitle: "Shirts, denim, and footwear essentials" },
    { title: "Women", subtitle: "Dresses, tops, and style-first picks" },
    { title: "Kids", subtitle: "Comfortable outfits for growing trends" },
  ],
  electronics: [
    { title: "Mobiles", subtitle: "Latest smartphones and accessories" },
    { title: "Laptops", subtitle: "Work and creator-ready machines" },
    { title: "Audio", subtitle: "Headphones, speakers, and sound gear" },
  ],
  generic: [
    { title: "Best Sellers", subtitle: "Top products customers love" },
    { title: "New In", subtitle: "Freshly added products this week" },
    { title: "Everyday", subtitle: "Reliable picks for daily use" },
  ],
};

const getHomeCategories = () => {
  const storeType = getStoreType() || "generic";
  return STORE_TYPE_CATEGORIES[storeType] || STORE_TYPE_CATEGORIES.generic;
};

export const renderHomePage = () => {
  const products = getProducts();
  const featuredProducts = products.slice(0, 6);
  const newArrivals = products.slice(Math.max(products.length - 4, 0)).reverse();
  const categories = getHomeCategories();

  return `
    <section class="space-y-10">
      ${renderHeroBanner({
        title: "Discover Everyday Essentials and Premium Picks",
        subtitle: "Curated products across fashion, electronics, and lifestyle categories.",
        ctaLabel: "Shop Now",
        ctaHref: "#/products",
      })}

      <section>
        <div class="mb-4 flex items-center justify-between">
          <h2 class="text-2xl font-bold text-slate-900">Categories</h2>
          <a href="#/products" class="text-sm font-semibold text-blue-600 hover:underline">View all</a>
        </div>
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          ${categories.map((category) => renderCategoryCard({ ...category, href: "#/products" })).join("")}
        </div>
      </section>

      <section>
        <div class="mb-4 flex items-center justify-between">
          <h2 class="text-2xl font-bold text-slate-900">Featured Products</h2>
          <p class="text-sm text-slate-500">${featuredProducts.length} highlighted items</p>
        </div>
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          ${
            featuredProducts.length
              ? featuredProducts.map((product) => renderProductCard(product, { showAddToCart: false })).join("")
              : '<div class="rounded-md border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-700">No featured products available yet.</div>'
          }
        </div>
      </section>

      <section>
        <div class="mb-4 flex items-center justify-between">
          <h2 class="text-2xl font-bold text-slate-900">Trending / New Arrivals</h2>
          <p class="text-sm text-slate-500">Recently added products</p>
        </div>
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          ${
            newArrivals.length
              ? newArrivals.map((product) => renderProductCard(product, { showAddToCart: false })).join("")
              : '<div class="rounded-md border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-700">No new arrivals yet.</div>'
          }
        </div>
      </section>

      <footer class="rounded-2xl border border-slate-200 bg-white px-6 py-8 text-sm text-slate-600">
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p class="font-semibold text-slate-900">ShopLite</p>
            <p class="mt-2">Modern ecommerce storefront in Vanilla JavaScript.</p>
          </div>
          <div>
            <p class="font-semibold text-slate-900">Shop</p>
            <p class="mt-2"><a href="#/products" class="hover:text-blue-600">Products</a></p>
            <p class="mt-1"><a href="#/cart" class="hover:text-blue-600">Cart</a></p>
          </div>
          <div>
            <p class="font-semibold text-slate-900">Admin</p>
            <p class="mt-2"><a href="#/admin/dashboard" class="hover:text-blue-600">Dashboard</a></p>
            <p class="mt-1"><a href="#/admin/products" class="hover:text-blue-600">Products</a></p>
            <p class="mt-1"><a href="#/admin/orders" class="hover:text-blue-600">Orders</a></p>
          </div>
          <div>
            <p class="font-semibold text-slate-900">Account</p>
            <p class="mt-2">customer@test.com</p>
            <p class="mt-1">Secure local demo flow</p>
          </div>
        </div>
      </footer>
    </section>
  `;
};
