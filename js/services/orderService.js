const ORDERS_STORAGE_KEY = "ve_orders";
const ORDER_STATUSES = ["pending", "confirmed", "shipped", "delivered"];

const parseOrders = (raw) => {
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter((item) => item && typeof item === "object");
  } catch {
    return [];
  }
};

const saveOrders = (orders) => {
  localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
};

const generateOrderId = () => {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  return `o_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
};

const normalizeStatus = (status) => {
  const normalized = String(status || "").trim().toLowerCase();
  if (normalized === "placed") return "pending";
  return ORDER_STATUSES.includes(normalized) ? normalized : "pending";
};

const normalizeItems = (items) => {
  if (!Array.isArray(items)) return [];

  return items
    .map((item) => {
      const productId = String(item?.productId || "").trim();
      const variantId = item?.variantId ? String(item.variantId).trim() : null;
      const quantity = Number(item?.quantity || 0);

      if (!productId || !Number.isInteger(quantity) || quantity <= 0) {
        return null;
      }

      return { productId, variantId, quantity };
    })
    .filter(Boolean);
};

const normalizeOrder = (order) => {
  if (!order || typeof order !== "object") return null;

  const id = String(order.id || generateOrderId()).trim();
  if (!id) return null;

  const items = normalizeItems(order.items);
  if (!items.length) return null;

  const totalAmount = Number(order.totalAmount ?? order.total ?? 0);
  const customerEmail = String(order.customerEmail || order.customer?.email || "customer@test.com").trim();
  const createdAt = String(order.createdAt || new Date().toISOString());

  return {
    id,
    items,
    totalAmount: Number.isNaN(totalAmount) ? 0 : totalAmount,
    customerEmail,
    status: normalizeStatus(order.status),
    createdAt,
    customer: order.customer && typeof order.customer === "object" ? order.customer : undefined,
  };
};

const writeOrders = (orders) => {
  saveOrders(
    orders.map((order) => ({
      id: order.id,
      items: order.items,
      totalAmount: order.totalAmount,
      customerEmail: order.customerEmail,
      status: order.status,
      createdAt: order.createdAt,
      customer: order.customer,
    }))
  );
};

export const getOrders = () =>
  parseOrders(localStorage.getItem(ORDERS_STORAGE_KEY)).map(normalizeOrder).filter(Boolean);

export const getOrderById = (id) => {
  const orderId = String(id || "").trim();
  if (!orderId) return null;

  return getOrders().find((order) => order.id === orderId) || null;
};

export const placeOrder = ({ customer, items, totalAmount, total, customerEmail }) => {
  const name = String(customer?.name || "").trim();
  const address = String(customer?.address || "").trim();
  const phone = String(customer?.phone || "").trim();
  const resolvedCustomerEmail = String(customerEmail || customer?.email || "").trim().toLowerCase();

  if (!name) throw new Error("Name is required.");
  if (!address) throw new Error("Address is required.");
  if (!phone) throw new Error("Phone is required.");
  if (!resolvedCustomerEmail) throw new Error("Customer email is required.");

  if (!Array.isArray(items) || !items.length) {
    throw new Error("Cart is empty. Add products before placing order.");
  }

  const sanitizedItems = normalizeItems(items);

  if (!sanitizedItems.length) {
    throw new Error("No valid items to place order.");
  }

  const orders = getOrders();
  const order = {
    id: generateOrderId(),
    customer: { name, address, phone, email: resolvedCustomerEmail },
    items: sanitizedItems,
    totalAmount: Number(totalAmount ?? total ?? 0),
    customerEmail: resolvedCustomerEmail,
    createdAt: new Date().toISOString(),
    status: "pending",
  };

  orders.push(order);
  writeOrders(orders);

  return order;
};

export const updateOrderStatus = ({ orderId, status }) => {
  const id = String(orderId || "").trim();
  if (!id) throw new Error("orderId is required.");

  const normalizedStatus = normalizeStatus(status);
  if (!ORDER_STATUSES.includes(normalizedStatus)) {
    throw new Error("Invalid order status.");
  }

  const orders = getOrders();
  const index = orders.findIndex((order) => order.id === id);
  if (index === -1) throw new Error("Order not found.");

  orders[index] = {
    ...orders[index],
    status: normalizedStatus,
  };

  writeOrders(orders);
  return orders[index];
};

export { ORDER_STATUSES };
