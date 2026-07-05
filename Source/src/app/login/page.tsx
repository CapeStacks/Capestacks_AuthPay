"use client";

import { useState } from "react";

/**
 * Basic admin login placeholder.
 *
 * TODO: Replace with a real auth provider. For now this stores the shared
 * admin token in a cookie which both the middleware and API routes check.
 */
export default function LoginPage() {
  const [token, setToken] = useState("");

  function login(e: React.FormEvent) {
    e.preventDefault();
    // Cookie is read by middleware (page auth) and requireAuth (API auth).
    document.cookie = `cs_admin_token=${encodeURIComponent(token)}; path=/; max-age=86400`;
    const next = new URLSearchParams(window.location.search).get("next") ?? "/admin/dashboard";
    window.location.href = next;
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#0f1b3d",
      }}
    >
      <form
        onSubmit={login}
        style={{ background: "#fff", padding: 32, borderRadius: 12, width: 320 }}
      >
        <div style={{ fontWeight: 800, letterSpacing: 1, marginBottom: 16 }}>CAPESTACKS ADMIN</div>
        <label>Admin token</label>
        <input
          type="password"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          placeholder="ADMIN_API_TOKEN"
        />
        <button type="submit" style={{ marginTop: 16, width: "100%" }}>
          Sign in
        </button>
        <p style={{ fontSize: 12, color: "#6b7280", marginTop: 12 }}>
          Placeholder auth — replace with a real provider.
        </p>
      </form>
    </main>
  );
}
