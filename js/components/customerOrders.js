import { getLoggedInUser } from "../services/authService.js";
import { getOrders } from "../services/orderService.js";

const STATUS_LABELS = {
  pending: "Pending",
  confirmed: "Confirmed",
  shipped: "Shipped",
  delivered: "Delivered",
};

const escapeHtml = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

const formatDate = (value) => {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "-";
  return parsed.toLocaleString();
};

const renderRows = (orders) => {
  if (!orders.length) {
    return `
      <tr>
        <td colspan="4" class="px-3 py-6 text-center text-sm text-slate-500">No orders yet.</td>
      </tr>
    `;
  }

  return orders
    .map(
      (order) => `
        <tr class="border-b border-slate-100">
          <td class="px-3 py-2 text-sm text-slate-700">${escapeHtml(order.id)}</td>
          <td class="px-3 py-2 text-sm text-slate-700">${formatDate(order.createdAt)}</td>
          <td class="px-3 py-2 text-sm text-slate-700">$${Number(order.totalAmount || 0).toFixed(2)}</td>
          <td class="px-3 py-2 text-sm text-slate-700">${escapeHtml(STATUS_LABELS[order.status] || order.status)}</td>
        </tr>
      `
    )
    .join("");
};

export const renderCustomerOrdersPage = () => {
  const user = getLoggedInUser();
  const email = user?.email || "";
  const orders = getOrders().filter((order) => String(order.customerEmail || "").toLowerCase() === email);

  return `
    <section>
      <div class="mb-4 flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-slate-900">My Orders</h1>
          <p class="text-slate-600">Track your recent order history.</p>
        </div>
        <a href="#/products" class="text-sm font-semibold text-blue-600 hover:underline">Continue Shopping</a>
      </div>

      <section class="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <div class="overflow-x-auto">
          <table class="min-w-full">
            <thead class="bg-slate-50">
              <tr>
                <th class="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Order ID</th>
                <th class="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Date</th>
                <th class="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Total</th>
                <th class="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Status</th>
              </tr>
            </thead>
            <tbody>
              ${renderRows(orders)}
            </tbody>
          </table>
        </div>
      </section>
    </section>
  `;
};
