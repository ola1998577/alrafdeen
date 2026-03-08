// services/api.js
// simple wrapper around fetch so that every request targets the same base URL
const BASE_URL = process.env.REACT_APP_API_URL || "https://goget-ef.website/wheel/public";

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, options);
  const contentType = res.headers.get("content-type") || "";
  let data;

  if (contentType.includes("application/json")) {
    data = await res.json();
  } else {
    data = await res.text();
  }

  if (!res.ok) {
    // backend errors usually come as {message: ..., errors: {...}}
    throw data;
  }
  return data;
}

function authHeaders() {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// ---------- AUTH ----------
export const registerRequest = (formData) => {
  return request("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(formData),
  });
};

export const loginRequest = (credentials) => {
  return request("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(credentials),
  });
};

export const logoutRequest = () => {
  return request("/api/auth/logout", {
    method: "POST",
    headers: { ...authHeaders() },
  });
};

export const forgotPasswordRequest = (email) => {
  return request("/api/auth/forgot-password", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ email }),
  });
};

// ---------- PROFILE ----------
export const getProfile = () => {
  return request("/api/profile", {
    method: "GET",
    headers: { ...authHeaders() },
  });
};

export const updateProfileRequest = (data) => {
  return request("/api/profile", {
    method: "PUT",
    headers: {
      ...authHeaders(),
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(data),
  });
};

export const changePasswordRequest = (data) => {
  return request("/api/profile/change-password", {
    method: "POST",
    headers: { ...authHeaders(), "Accept": "application/json" },
    body: JSON.stringify(data),
  });
};

export const deleteAccountRequest = () => {
  return request("/api/profile", {
    method: "DELETE",
    headers: { ...authHeaders(), "Accept": "application/json" },
  });
};

// ---------- WHEEL ----------
export const spinWheelRequest = (wheel_section_id) => {
  return request("/api/spin", {
    method: "POST",
    headers: { ...authHeaders(), "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ wheel_section_id }),
  });
};

export const getWheelSections = () => {
  return request("/api/wheel-sections", {
    method: "GET",
  });
};

// ---------- ADMIN ----------
export const adminGetUsers = () => {
  return request("/api/admin/users", {
    method: "GET",
    headers: { ...authHeaders() },
  });
};

export const adminDeleteUser = (id) => {
  return request(`/api/admin/users/${id}`, {
    method: "DELETE",
    headers: { ...authHeaders() },
  });
};

export const adminGetWheelSections = () => {
  return request("/api/admin/wheel-sections", {
    method: "GET",
    headers: { ...authHeaders() },
  });
};

export const adminCreateWheelSection = (data) => {
  return request("/api/admin/wheel-sections", {
    method: "POST",
    headers: { ...authHeaders(), "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(data),
  });
};

export const adminUpdateWheelSection = (id, data) => {
  return request(`/api/admin/wheel-sections/${id}`, {
    method: "PUT",
    headers: { ...authHeaders(), "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(data),
  });
};

export const adminDeleteWheelSection = (id) => {
  return request(`/api/admin/wheel-sections/${id}`, {
    method: "DELETE",
    headers: { ...authHeaders() },
  });
};

export const adminStats = () => {
  return request("/api/admin/stats", {
    method: "GET",
    headers: { ...authHeaders() },
  });
};

export const adminGetUserDetails = (userId) => {
  return request(`/api/admin/users/${userId}`, {
    method: "GET",
    headers: { ...authHeaders() },
  });
};

export const updateSpinStatus = (spinId, status) => {
  return request(`/api/admin/spins/${spinId}/status`, {
    method: "PUT",
    headers: { ...authHeaders(), "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
};
