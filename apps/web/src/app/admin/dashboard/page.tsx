"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  Box,
  CreditCard,
  FileText,
  FolderTree,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  RotateCcw,
  Settings,
  Shield,
  ShoppingCart,
  Star,
  Tag,
  Truck,
  Users,
  X,
} from "lucide-react";

const NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "products", label: "Products", icon: Package },
  { id: "categories", label: "Categories", icon: FolderTree },
  { id: "collections", label: "Collections", icon: Layers },
  { id: "inventory", label: "Inventory", icon: Box },
  { id: "orders", label: "Orders", icon: ShoppingCart },
  { id: "customers", label: "Customers", icon: Users },
  { id: "payments", label: "Payments", icon: CreditCard },
  { id: "refunds", label: "Refunds", icon: RotateCcw },
  { id: "wholesale", label: "Wholesale", icon: FileText },
  { id: "leads", label: "Leads", icon: MessageSquare },
  { id: "coupons", label: "Coupons", icon: Tag },
  { id: "reviews", label: "Reviews", icon: Star },
  { id: "shipping", label: "Shipping", icon: Truck },
  { id: "media", label: "Media Library", icon: ImageIcon },
  { id: "assets-3d", label: "3D Assets", icon: Box },
  { id: "content", label: "Website Content", icon: FileText },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "settings", label: "Business Settings", icon: Settings },
  { id: "security", label: "Security Settings", icon: Shield },
];

const METRIC_CARDS = [
  { label: "Total Revenue", value: "₹0", note: "No live orders yet" },
  { label: "Total Orders", value: "0", note: "Awaiting checkout module" },
  { label: "Active Products", value: "0", note: "Connect DB product table" },
  { label: "Pending Leads", value: "0", note: "No enquiries recorded" },
];

export default function AdminDashboardPage() {
  const [activeId, setActiveId] = useState("overview");
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeItem = NAV_ITEMS.find((item) => item.id === activeId) ?? NAV_ITEMS[0]!;

  const sidebarContent = (
    <div className="flex h-full flex-col bg-espresso text-ivory">
      <div className="flex h-16 items-center justify-between border-b border-ivory/10 px-5">
        <span className="font-serif text-xl tracking-[0.2em]">ZAHRA</span>
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setMobileOpen(false)}
          className="text-ivory/75 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="space-y-0.5">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = id === activeId;
            return (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => {
                    setActiveId(id);
                    setMobileOpen(false);
                  }}
                  className={`flex w-full items-center gap-3 rounded-sm px-3 py-2 text-left text-xs tracking-wide transition-colors ${
                    active
                      ? "bg-clay text-porcelain"
                      : "text-ivory/75 hover:bg-ivory/10 hover:text-ivory"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" strokeWidth={1.6} />
                  <span>{label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-ivory/10 p-3">
        <Link
          href="/admin/login"
          className="flex items-center gap-3 rounded-sm px-3 py-2 text-xs text-ivory/75 hover:bg-ivory/10 hover:text-ivory"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </Link>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-ivory">
      {/* Desktop sidebar */}
      <aside className="hidden w-60 shrink-0 lg:block">{sidebarContent}</aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-espresso/60 lg:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <aside className="h-full w-64" onClick={(e) => e.stopPropagation()}>
            {sidebarContent}
          </aside>
        </div>
      )}

      <main className="flex-1 p-5 sm:p-8">
        <div className="flex items-center justify-between border-b border-sand/70 pb-5">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setMobileOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-sm border border-sand text-earth lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-clay">
                Single-Owner Admin Console
              </p>
              <h1 className="font-serif text-3xl font-medium text-earth">{activeItem.label}</h1>
            </div>
          </div>

          <Link href="/" className="text-xs font-medium uppercase tracking-[0.16em] text-clay">
            View Storefront &rarr;
          </Link>
        </div>

        <div className="mt-6 rounded-sm border border-gold/50 bg-porcelain px-4 py-3 text-xs text-earth">
          Protected backend APIs require a verified Firebase ID token matching{" "}
          <code className="font-mono">ADMIN_FIREBASE_UID</code>. No staff or role management exists
          by design.
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {METRIC_CARDS.map((card) => (
            <div
              key={card.label}
              className="rounded-sm border border-sand/70 bg-porcelain p-5 shadow-subtle"
            >
              <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
                {card.label}
              </p>
              <p className="mt-2 font-serif text-3xl font-medium text-earth">{card.value}</p>
              <p className="mt-1 text-xs text-muted">{card.note}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 rounded-sm border border-sand/70 bg-porcelain p-8 text-center">
          <h2 className="font-serif text-2xl font-medium text-earth">
            {activeItem.label} Module Ready
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted">
            Once Firebase credentials and commerce database tables are connected, this section will
            display real live records managed exclusively by the business owner.
          </p>
        </div>
      </main>
    </div>
  );
}
