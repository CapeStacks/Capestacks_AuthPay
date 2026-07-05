/**
 * Public "website temporarily unavailable" page.
 *
 * Shown to visitors of a suspended client website (the suspension service
 * points the domain here). Intentionally has no admin chrome.
 */
export const metadata = {
  title: "Temporarily unavailable",
};

export default function SuspendedPage() {
  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #0f1b3d 0%, #2456e5 100%)",
        color: "#fff",
        padding: 24,
        textAlign: "center",
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
      }}
    >
      <div style={{ maxWidth: 520 }}>
        <div style={{ fontWeight: 800, letterSpacing: 2, fontSize: 18, opacity: 0.9 }}>
          CAPESTACKS
        </div>
        <h1 style={{ fontSize: 32, margin: "24px 0 12px" }}>
          This website is temporarily unavailable
        </h1>
        <p style={{ fontSize: 17, lineHeight: 1.6, opacity: 0.92 }}>
          This website is temporarily unavailable due to an outstanding hosting
          invoice. Please contact CapeStacks to restore service.
        </p>
        <p style={{ marginTop: 28, opacity: 0.8 }}>
          📧{" "}
          <a href="mailto:billing@capestacks.co.za" style={{ color: "#fff", textDecoration: "underline" }}>
            billing@capestacks.co.za
          </a>
        </p>
      </div>
    </main>
  );
}
