
const API_BASE_URL = "http://127.0.0.1:8000";

const AUTH_CHANGE_EVENT = "libraDesk:auth-changed";

// Read saved authentication token
export function getToken() {
  return localStorage.getItem("libraDeskToken");
}

// Read saved staff information safely
export function getStaff() {
  try {
    const staff = localStorage.getItem("libraDeskStaff");
    return staff ? JSON.parse(staff) : null;
  } catch {
    clearSession();
    return null;
  }
}

// Notify the application whenever authentication changes
function notifyAuthChange() {
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

export function subscribeToAuthChanges(callback) {
  window.addEventListener(AUTH_CHANGE_EVENT, callback);

  return () => {
    window.removeEventListener(AUTH_CHANGE_EVENT, callback);
  };
}

// Save authentication session
export function saveSession(token, staff) {
  localStorage.setItem("libraDeskToken", token);
  localStorage.setItem("libraDeskStaff", JSON.stringify(staff));
  notifyAuthChange();
}

// Clear authentication session
export function clearSession() {
  localStorage.removeItem("libraDeskToken");
  localStorage.removeItem("libraDeskStaff");
  notifyAuthChange();
}

// Centralized API request handler
export async function apiRequest(endpoint, options = {}) {
  const headers = {
    ...options.headers,
  };

  const token = getToken();

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  if (
    options.body &&
    !(options.body instanceof FormData)
  ) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const contentType = response.headers.get("content-type");

  const data = contentType?.includes("application/json")
    ? await response.json()
    : await response.text();

  if (response.status === 401) {
    clearSession();
  }

  if (!response.ok) {
    throw new Error(
      typeof data === "object"
        ? data?.detail || data?.message || "API request failed"
        : data || "API request failed"
    );
  }

  return data;
}

// Staff API
export const staffAPI = {
  getAll: () => apiRequest("/staff/"),

  create: (staffData) =>
    apiRequest("/staff/", {
      method: "POST",
      body: JSON.stringify(staffData),
    }),

  update: (staffId, staffData) =>
    apiRequest(`/staff/${staffId}`, {
      method: "PATCH",
      body: JSON.stringify(staffData),
    }),
};

// Authentication API
export const authAPI = {
  login: async (username, password) => {
    const formData = new URLSearchParams();

    formData.append("username", username);
    formData.append("password", password);

    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.detail || "Invalid username or password"
      );
    }

    if (!data.access_token || !data.staff) {
      throw new Error("Invalid login response from server");
    }

    saveSession(data.access_token, data.staff);

    return data.staff;
  },

  logout: () => {
    clearSession();
  },
};
