const API_BASE = import.meta.env.VITE_API_URL || "/api";

const headers = (token) => ({
  "Content-Type": "application/json",
  ...(token ? { Authorization: `Bearer ${token}` } : {})
});

const toJson = async (res) => {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.msg || "Request failed");
  }
  return data;
};

const buildQuery = (params = {}) => {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value == null || value === "" || value === "All") return;
    searchParams.append(key, value);
  });
  return searchParams.toString();
};

export const fetchProducts = async (params = {}) => {
  const query = buildQuery(params);
  const res = await fetch(`${API_BASE}/products${query ? `?${query}` : ""}`);
  return toJson(res);
};

export const fetchProductMeta = async () => {
  const res = await fetch(`${API_BASE}/products/meta`);
  return toJson(res);
};

export const fetchProduct = async (id) => {
  const res = await fetch(`${API_BASE}/products/${id}`);
  return toJson(res);
};

export const createProduct = async (token, body) => {
  const res = await fetch(`${API_BASE}/products`, {
    method: "POST",
    headers: headers(token),
    body: JSON.stringify(body)
  });
  return toJson(res);
};

export const updateProduct = async (token, id, body) => {
  const res = await fetch(`${API_BASE}/products/${id}`, {
    method: "PUT",
    headers: headers(token),
    body: JSON.stringify(body)
  });
  return toJson(res);
};

export const deleteProduct = async (token, id) => {
  const res = await fetch(`${API_BASE}/products/${id}`, {
    method: "DELETE",
    headers: headers(token)
  });
  return toJson(res);
};

export const loginUser = async (body) => {
  const res = await fetch(`${API_BASE}/users/login`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify(body)
  });
  return toJson(res);
};

export const registerUser = async (body) => {
  const res = await fetch(`${API_BASE}/users/register`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify(body)
  });
  return toJson(res);
};

export const fetchProfile = async (token) => {
  const res = await fetch(`${API_BASE}/users/profile`, {
    headers: headers(token)
  });
  return toJson(res);
};

export const fetchWishlist = async (token) => {
  const res = await fetch(`${API_BASE}/users/wishlist`, {
    headers: headers(token)
  });
  return toJson(res);
};

export const toggleWishlistItem = async (token, productId) => {
  const res = await fetch(`${API_BASE}/users/wishlist/${productId}`, {
    method: "POST",
    headers: headers(token)
  });
  return toJson(res);
};

export const createCheckout = async (token, body) => {
  const res = await fetch(`${API_BASE}/orders/checkout`, {
    method: "POST",
    headers: headers(token),
    body: JSON.stringify(body)
  });
  return toJson(res);
};

export const confirmOrderPayment = async (token, orderId, body) => {
  const res = await fetch(`${API_BASE}/orders/${orderId}/confirm`, {
    method: "POST",
    headers: headers(token),
    body: JSON.stringify(body)
  });
  return toJson(res);
};

export const fetchMyOrders = async (token) => {
  const res = await fetch(`${API_BASE}/orders/mine`, {
    headers: headers(token)
  });
  return toJson(res);
};

export const fetchAdminOverview = async (token) => {
  const res = await fetch(`${API_BASE}/orders/admin/overview`, {
    headers: headers(token)
  });
  return toJson(res);
};

export const fetchAllOrders = async (token) => {
  const res = await fetch(`${API_BASE}/orders/admin/all`, {
    headers: headers(token)
  });
  return toJson(res);
};

export const updateOrderStatus = async (token, orderId, orderStatus) => {
  const res = await fetch(`${API_BASE}/orders/${orderId}/status`, {
    method: "PATCH",
    headers: headers(token),
    body: JSON.stringify({ orderStatus })
  });
  return toJson(res);
};

export const createAdminUser = async (token, body) => {
  const res = await fetch(`${API_BASE}/users/admin/create`, {
    method: "POST",
    headers: headers(token),
    body: JSON.stringify(body)
  });
  return toJson(res);
};

export const API_BASE_URL = API_BASE;
