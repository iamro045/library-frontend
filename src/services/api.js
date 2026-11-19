
const API_BASE_URL = "http://127.0.0.1:8000";

// Get the saved JWT token
export function getToken() {
  return localStorage.getItem("libraDeskToken");
}

// Save JWT token after login
export function saveToken(token) {
  localStorage.setItem("libraDeskToken", token);
}

// Remove JWT token during logout
export function clearToken() {
  localStorage.removeItem("libraDeskToken");
}

// Centralized API request handler
export async function apiRequest(endpoint, options = {}) {
  const token = getToken();

  const headers = {
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  if (
    options.body &&
    !(options.body instanceof FormData)
  ) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(
    `${API_BASE_URL}${endpoint}`,
    {
      ...options,
      headers,
    }
  );

  const contentType = response.headers.get("content-type");

  const data = contentType?.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    throw new Error(
      typeof data === "object"
        ? data.detail || data.message || "API request failed"
        : data || "API request failed"
    );
  }

  return data;
}

// Staff API functions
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


export const authAPI = {
  login: async (username, password) => {
    const formData = new URLSearchParams();

    formData.append("username", username);
    formData.append("password", password);

    const response = await fetch(
      `${API_BASE_URL}/auth/login`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: formData,
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.detail || "Invalid username or password"
      );
    }

    saveToken(data.access_token);

    localStorage.setItem(
      "libraDeskStaff",
      JSON.stringify(data.staff)
    );

    return data.staff;
  },

  logout: () => {
    clearToken();
    localStorage.removeItem("libraDeskStaff");
  },
};
