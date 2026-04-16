const ADMIN_TOKEN_KEY = "adminToken";

export function getAdminToken() {
  return localStorage.getItem(ADMIN_TOKEN_KEY);
}

export function setAdminToken(token) {
  localStorage.setItem(ADMIN_TOKEN_KEY, token);
}

export function clearAdminToken() {
  localStorage.removeItem(ADMIN_TOKEN_KEY);
}

async function parseJsonSafe(res) {
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    return { ok: false, error: { code: "BAD_JSON", message: text || "Invalid JSON" } };
  }
}

function toMessage(payload) {
  if (payload?.ok === false && payload?.error?.message) return payload.error.message;
  return "Request failed";
}

export async function adminLogin(email, password) {
  const res = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  });
  const payload = await parseJsonSafe(res);
  if (!res.ok) throw new Error(toMessage(payload));

  const role = payload?.data?.user?.role;
  if (role !== "admin") throw new Error("This account is not an admin");

  const token = payload?.data?.token;
  if (!token) throw new Error("Missing token");
  setAdminToken(token);
  return payload.data.user;
}

export async function adminApi(path, options = {}) {
  const token = getAdminToken();
  const res = await fetch(path, {
    ...options,
    headers: {
      ...(options.headers || {}),
      Authorization: `Bearer ${token}`
    }
  });

  const payload = await parseJsonSafe(res);
  if (res.status === 401 || res.status === 403) {
    clearAdminToken();
  }
  if (!res.ok) throw new Error(toMessage(payload));
  return payload.data;
}

