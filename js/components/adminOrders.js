import { ORDER_STATUSES, getOrders, updateOrderStatus } from "../services/orderService.js";
import { getProductById } from "../services/productService.js";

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
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleString();
};

const getOrderItemsDetail = (order) => {
  const rows = order.items
    .map((item) => {
      const product = getProductById(item.productId);
      const productName = product ? product.name : "Unknown Product";

      let variantLabel = "-";
      if (product && item.variantId && Array.isArray(product.variants)) {
        const variant = product.variants.find((entry) => entry.id === item.variantId);
        if (variant) {
          variantLabel = `${variant.name}: ${variant.value}`;
        }
      }

      return `
        <tr class="border-b border-slate-100">
          <td class="px-3 py-2 text-sm text-slate-700">${escapeHtml(productName)}</td>
          <td class="px-3 py-2 text-sm text-slate-600">${escapeHtml(variantLabel)}</td>
          <td class="px-3 py-2 text-sm text-slate-700">${item.quantity}</td>
        </tr>
      `;
    })
    .join("");

  return `
    <div class="mt-3 rounded-md border border-slate-200 bg-slate-50 p-3">
      <p class="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Order Items</p>
      <div class="overflow-x-auto">
        <table class="min-w-full">
          <thead class="bg-white">
            <tr>
              <th class="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Product</th>
              <th class="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Variant</th>
              <th class="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Qty</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </div>
  `;
};

const renderOrderRows = (orders) => {
  if (!orders.length) {
    return `
      <tr>
        <td colspan="6" class="px-3 py-6 text-center text-sm text-slate-500">No orders placed yet.</td>
      </tr>
    `;
  }

  return orders
    .map((order) => {
      const statusOptions = ORDER_STATUSES.map(
        (status) =>
          `<option value="${status}" ${order.status === status ? "selected" : ""}>${STATUS_LABELS[status]}</option>`
      ).join("");

      return `
        <tr class="border-b border-slate-100 align-top">
          <td class="px-3 py-2 text-sm text-slate-700">${escapeHtml(order.id)}</td>
          <td class="px-3 py-2 text-sm text-slate-700">${escapeHtml(order.customerEmail || "-")}</td>
          <td class="px-3 py-2 text-sm text-slate-700">$${Number(order.totalAmount || 0).toFixed(2)}</td>
          <td class="px-3 py-2 text-sm text-slate-700">
            <select data-order-status-id="${order.id}" class="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs">
              ${statusOptions}
            </select>
          </td>
          <td class="px-3 py-2 text-sm text-slate-600">${formatDate(order.createdAt)}</td>
          <td class="px-3 py-2 text-sm text-slate-700">
            <button type="button" data-view-order-id="${order.id}" class="rounded border border-slate-300 px-2 py-1 text-xs font-medium hover:bg-slate-50">View</button>
          </td>
        </tr>
      `;
    })
    .join("");
};

const findOrderById = (orders, id) => orders.find((order) => order.id === id) || null;

export const renderAdminOrdersPage = () => {
  const orders = getOrders();

  return `
    <section>
      <div class="mb-4 flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold">Admin Orders</h1>
          <p class="text-slate-600">Track customer orders and update fulfillment status.</p>
        </div>
        <a href="#/admin/dashboard" class="text-sm font-medium text-blue-600 hover:underline">Back to Dashboard</a>
      </div>

      <p id="admin-orders-feedback" class="mb-3 hidden text-sm"></p>

      <section class="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <div class="overflow-x-auto">
          <table class="min-w-full">
            <thead class="bg-slate-50">
              <tr>
                <th class="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Order ID</th>
                <th class="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Customer</th>
                <th class="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Total</th>
                <th class="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Status</th>
                <th class="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Date</th>
                <th class="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Details</th>
              </tr>
            </thead>
            <tbody id="admin-orders-body">
              ${renderOrderRows(orders)}
            </tbody>
          </table>
        </div>
      </section>

      <section id="admin-order-details" class="mt-4 hidden rounded-lg border border-slate-200 bg-white p-4 shadow-sm"></section>
    </section>
  `;
};

export const mountAdminOrdersPage = () => {
  const body = document.querySelector("#admin-orders-body");
  const feedback = document.querySelector("#admin-orders-feedback");
  const details = document.querySelector("#admin-order-details");

  if (!body || !feedback || !details) return;

  const setFeedback = (message, type = "success") => {
    feedback.textContent = message;
    feedback.classList.remove("hidden", "text-red-600", "text-emerald-700");
    feedback.classList.add(type === "error" ? "text-red-600" : "text-emerald-700");
  };

  const refresh = () => {
    body.innerHTML = renderOrderRows(getOrders());
  };

  body.addEventListener("change", (event) => {
    const select = event.target.closest("select[data-order-status-id]");
    if (!select) return;

    const orderId = select.dataset.orderStatusId;
    const status = select.value;

    try {
      updateOrderStatus({ orderId, status });
      setFeedback("Order status updated.");
      refresh();
    } catch (error) {
      setFeedback(error.message || "Unable to update status.", "error");
    }
  });

  body.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-view-order-id]");
    if (!button) return;

    const orderId = button.dataset.viewOrderId;
    if (!orderId) return;

    const order = findOrderById(getOrders(), orderId);
    if (!order) {
      setFeedback("Order not found.", "error");
      return;
    }

    details.classList.remove("hidden");
    details.innerHTML = `
      <div class="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 class="text-lg font-semibold text-slate-900">Order Details</h2>
          <p class="text-sm text-slate-600">${escapeHtml(order.id)}</p>
        </div>
        <span class="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">${escapeHtml(
          STATUS_LABELS[order.status] || order.status
        )}</span>
      </div>

      <div class="mt-3 grid gap-2 text-sm text-slate-700 sm:grid-cols-2">
        <p><span class="font-medium">Customer:</span> ${escapeHtml(order.customerEmail || "-")}</p>
        <p><span class="font-medium">Total:</span> $${Number(order.totalAmount || 0).toFixed(2)}</p>
        <p><span class="font-medium">Date:</span> ${formatDate(order.createdAt)}</p>
        <p><span class="font-medium">Items:</span> ${order.items.length}</p>
      </div>

      ${getOrderItemsDetail(order)}
    `;
  });
};
