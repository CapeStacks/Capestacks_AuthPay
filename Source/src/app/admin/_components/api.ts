"use client";

// Small fetch helper for the admin UI. Cookies (cs_admin_token) are sent
// automatically, satisfying the API's requireAuth check.
export async function api(path: string, method = "GET", body?: unknown) {
  const res = await fetch(path, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Request failed (${res.status})`);
  }
  return res.status === 204 ? null : res.json();
}
