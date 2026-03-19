const USERS_STORAGE_KEY = "ve_users";
const LOGGED_IN_USER_STORAGE_KEY = "ve_logged_user";

const ROLE_ADMIN = "admin";
const ROLE_CUSTOMER = "customer";

const DEFAULT_USERS = [
  {
    email: "parth@admin.com",
    password: "12345",
    role: ROLE_ADMIN,
  },
  {
    email: "customer@test.com",
    password: "12345",
    role: ROLE_CUSTOMER,
  },
];

const parseJson = (raw, fallback) => {
  if (!raw) return fallback;

  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
};

const notifyAuthChanged = () => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("auth:changed"));
  }
};

const normalizeRole = (role) => {
  const normalized = String(role || "").trim().toLowerCase();
  if (normalized === ROLE_ADMIN) return ROLE_ADMIN;
  if (normalized === ROLE_CUSTOMER) return ROLE_CUSTOMER;
  return null;
};

const normalizeUserRecord = (user) => {
  if (!user || typeof user !== "object") return null;

  const email = String(user.email || "").trim().toLowerCase();
  const password = String(user.password || "");
  const role = normalizeRole(user.role);

  if (!email || !password || !role) return null;
  return { email, password, role };
};

const writeUsers = (users) => {
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
};

export const initializeDefaultUsers = () => {
  const parsed = parseJson(localStorage.getItem(USERS_STORAGE_KEY), []);
  const normalized = Array.isArray(parsed) ? parsed.map(normalizeUserRecord).filter(Boolean) : [];

  if (!normalized.length) {
    writeUsers(DEFAULT_USERS);
    return DEFAULT_USERS;
  }

  const merged = [...normalized];
  const existingKeys = new Set(merged.map((user) => `${user.email}::${user.role}`));

  DEFAULT_USERS.forEach((user) => {
    const key = `${user.email}::${user.role}`;
    if (!existingKeys.has(key)) {
      merged.push(user);
      existingKeys.add(key);
    }
  });

  writeUsers(merged);
  return merged;
};

export const getUsers = () => initializeDefaultUsers();

const setLoggedInUser = (user) => {
  localStorage.setItem(
    LOGGED_IN_USER_STORAGE_KEY,
    JSON.stringify({
      email: user.email,
      role: user.role,
    })
  );
  notifyAuthChanged();
};

export const getLoggedInUser = () => {
  initializeDefaultUsers();

  const parsed = parseJson(localStorage.getItem(LOGGED_IN_USER_STORAGE_KEY), null);
  if (!parsed || typeof parsed !== "object") return null;

  const email = String(parsed.email || "").trim().toLowerCase();
  const role = normalizeRole(parsed.role);
  if (!email || !role) return null;

  const userExists = getUsers().some((user) => user.email === email && user.role === role);
  if (!userExists) {
    localStorage.removeItem(LOGGED_IN_USER_STORAGE_KEY);
    return null;
  }

  return { email, role };
};

export const isAuthenticated = () => Boolean(getLoggedInUser());

export const isAdmin = () => {
  const user = getLoggedInUser();
  return Boolean(user && user.role === ROLE_ADMIN);
};

export const isCustomer = () => {
  const user = getLoggedInUser();
  return Boolean(user && user.role === ROLE_CUSTOMER);
};

const loginByRole = ({ email, password, role }) => {
  const normalizedEmail = String(email || "").trim().toLowerCase();
  const normalizedPassword = String(password || "");
  const normalizedRole = normalizeRole(role);

  if (!normalizedEmail || !normalizedPassword || !normalizedRole) {
    localStorage.removeItem(LOGGED_IN_USER_STORAGE_KEY);
    return false;
  }

  const matched = getUsers().find(
    (user) =>
      user.email === normalizedEmail &&
      user.password === normalizedPassword &&
      user.role === normalizedRole
  );

  if (!matched) {
    localStorage.removeItem(LOGGED_IN_USER_STORAGE_KEY);
    return false;
  }

  setLoggedInUser(matched);
  return true;
};

export const loginAdmin = ({ email, password }) =>
  loginByRole({ email, password, role: ROLE_ADMIN });

export const loginCustomer = ({ email, password }) =>
  loginByRole({ email, password, role: ROLE_CUSTOMER });

export const logout = () => {
  localStorage.removeItem(LOGGED_IN_USER_STORAGE_KEY);
  notifyAuthChanged();
};

export const logoutAdmin = () => logout();
export const logoutCustomer = () => logout();

// Backward compatible names used in older modules.
export const isAdminAuthenticated = () => isAdmin();
export const isCustomerAuthenticated = () => isAuthenticated();

export const getCustomerProfile = () => {
  const user = getLoggedInUser();
  if (!user || user.role !== ROLE_CUSTOMER) return null;

  return {
    email: user.email,
    role: user.role,
    name: "Demo Customer",
  };
};

export { ROLE_ADMIN, ROLE_CUSTOMER };
