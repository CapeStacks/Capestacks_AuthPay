import Link from "next/link";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="cs-shell">
      <aside className="cs-sidebar">
        <div className="brand">CAPESTACKS</div>
        <nav>
          <Link href="/admin/dashboard">Dashboard</Link>
          <Link href="/admin/clients">Clients</Link>
          <Link href="/admin/websites">Websites</Link>
          <Link href="/admin/invoices">Invoices</Link>
          <Link href="/admin/settings">Settings</Link>
        </nav>
      </aside>
      <main className="cs-main">{children}</main>
    </div>
  );
}
