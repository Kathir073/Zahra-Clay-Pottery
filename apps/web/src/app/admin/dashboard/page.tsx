"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import {
  AlertTriangle,
  ArrowUpDown,
  BarChart3,
  Box,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import { getApiBaseUrl } from "@/lib/api";
import { CATEGORIES, formatInr } from "@/lib/catalogue";
import { getFirebaseAuth } from "@/lib/firebase";
import { Button } from "@/components/ui/button";

interface AdminProduct {
  id: number;
  sku: string;
  slug: string;
  name_en: string;
  name_ta: string;
  description_en: string;
  description_ta: string;
  category: string;
  material: string;
  dimensions: string;
  price_inr: number;
  compare_at_price_inr: number | null;
  stock_qty: number;
  low_stock_threshold: number;
  stock_status: "in_stock" | "low_stock" | "out_of_stock";
  image_url: string;
  is_active: boolean;
  is_featured: boolean;
  is_new: boolean;
}

interface InventoryMovement {
  id: number;
  product_id: number;
  product_name: string | null;
  product_sku: string | null;
  delta: number;
  stock_before: number;
  stock_after: number;
  reason: string;
  created_at: string | null;
}

interface OverviewMetrics {
  total_products: number;
  active_products: number;
  low_stock_count: number;
  out_of_stock_count: number;
  total_stock_units: number;
  total_inventory_value_inr: number;
}

type TabId = "overview" | "products" | "movements";

const EMPTY_FORM = {
  sku: "",
  name_en: "",
  name_ta: "",
  description_en: "",
  category: "decorative-vases",
  material: "Natural Brown Clay",
  dimensions: "",
  price_inr: "",
  compare_at_price_inr: "",
  stock_qty: "0",
  low_stock_threshold: "5",
  image_url: "/animations/pottery/posters/final.webp",
  is_active: true,
  is_featured: true,
  is_new: true,
};

function stockBadge(status: AdminProduct["stock_status"]) {
  if (status === "out_of_stock") {
    return (
      <span className="inline-flex rounded-sm bg-error/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-error">
        Out of Stock
      </span>
    );
  }
  if (status === "low_stock") {
    return (
      <span className="inline-flex rounded-sm bg-warning/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-warning">
        Low Stock
      </span>
    );
  }
  return (
    <span className="inline-flex rounded-sm bg-success/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-success">
      In Stock
    </span>
  );
}

export default function AdminDashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [mobileOpen, setMobileOpen] = useState(false);

  const [metrics, setMetrics] = useState<OverviewMetrics | null>(null);
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [movements, setMovements] = useState<InventoryMovement[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | AdminProduct["stock_status"]>("all");

  // Product modal state
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<AdminProduct | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  // Stock adjust modal state
  const [stockTarget, setStockTarget] = useState<AdminProduct | null>(null);
  const [stockMode, setStockMode] = useState<"add" | "remove" | "set">("add");
  const [stockQty, setStockQty] = useState("1");
  const [stockReason, setStockReason] = useState("Restock");

  // Delete confirm
  const [deleteTarget, setDeleteTarget] = useState<AdminProduct | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3500);
  };

  const apiFetch = useCallback(
    async (path: string, init: RequestInit = {}) => {
      if (!user) throw new Error("Not authenticated");
      const token = await user.getIdToken();
      const res = await fetch(`${getApiBaseUrl()}${path}`, {
        ...init,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          ...(init.headers || {}),
        },
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json?.error?.message || `Request failed (${res.status})`);
      }
      return json;
    },
    [user]
  );

  const loadAllData = useCallback(async () => {
    if (!user) return;
    setLoadingData(true);
    setErrorMsg(null);
    try {
      const [ov, pr, mv] = await Promise.all([
        apiFetch("/api/v1/admin/overview"),
        apiFetch("/api/v1/admin/products"),
        apiFetch("/api/v1/admin/inventory/movements"),
      ]);
      setMetrics(ov.metrics);
      setProducts(pr.products ?? []);
      setMovements(mv.movements ?? []);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to load inventory data.");
    } finally {
      setLoadingData(false);
    }
  }, [user, apiFetch]);

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) {
      setAuthChecked(true);
      return;
    }

    const unsub = onAuthStateChanged(auth, async (current) => {
      setUser(current);
      if (!current) {
        setIsAdmin(false);
        setAuthChecked(true);
        return;
      }
      try {
        const token = await current.getIdToken();
        const res = await fetch(`${getApiBaseUrl()}/api/v1/admin/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setIsAdmin(res.ok);
      } catch {
        setIsAdmin(false);
      } finally {
        setAuthChecked(true);
      }
    });

    return () => unsub();
  }, []);

  useEffect(() => {
    if (isAdmin) void loadAllData();
  }, [isAdmin, loadAllData]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (statusFilter !== "all" && p.stock_status !== statusFilter) return false;
      if (!q) return true;
      return (
        p.name_en.toLowerCase().includes(q) ||
        p.name_ta.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [products, search, statusFilter]);

  const openCreateModal = () => {
    setEditingProduct(null);
    setForm(EMPTY_FORM);
    setProductModalOpen(true);
  };

  const openEditModal = (product: AdminProduct) => {
    setEditingProduct(product);
    setForm({
      sku: product.sku,
      name_en: product.name_en,
      name_ta: product.name_ta,
      description_en: product.description_en,
      category: product.category,
      material: product.material,
      dimensions: product.dimensions,
      price_inr: String(product.price_inr),
      compare_at_price_inr:
        product.compare_at_price_inr !== null ? String(product.compare_at_price_inr) : "",
      stock_qty: String(product.stock_qty),
      low_stock_threshold: String(product.low_stock_threshold),
      image_url: product.image_url,
      is_active: product.is_active,
      is_featured: product.is_featured,
      is_new: product.is_new,
    });
    setProductModalOpen(true);
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);
    try {
      const payload = {
        ...form,
        price_inr: Number(form.price_inr || 0),
        compare_at_price_inr: form.compare_at_price_inr ? Number(form.compare_at_price_inr) : null,
        stock_qty: Number(form.stock_qty || 0),
        low_stock_threshold: Number(form.low_stock_threshold || 5),
      };

      if (editingProduct) {
        await apiFetch(`/api/v1/admin/products/${editingProduct.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        showToast("Product updated.");
      } else {
        await apiFetch("/api/v1/admin/products", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        showToast("Product added to inventory.");
      }
      setProductModalOpen(false);
      await loadAllData();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Could not save product.");
    } finally {
      setSaving(false);
    }
  };

  const handleAdjustStock = async (e: FormEvent) => {
    e.preventDefault();
    if (!stockTarget) return;
    setSaving(true);
    setErrorMsg(null);
    try {
      await apiFetch(`/api/v1/admin/products/${stockTarget.id}/stock`, {
        method: "POST",
        body: JSON.stringify({
          mode: stockMode,
          quantity: Number(stockQty || 0),
          reason: stockReason,
        }),
      });
      showToast(`Stock updated for ${stockTarget.sku}.`);
      setStockTarget(null);
      await loadAllData();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Could not adjust stock.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    setErrorMsg(null);
    try {
      await apiFetch(`/api/v1/admin/products/${deleteTarget.id}`, { method: "DELETE" });
      showToast(`Deleted ${deleteTarget.sku}.`);
      setDeleteTarget(null);
      await loadAllData();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Could not delete product.");
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    const auth = getFirebaseAuth();
    if (auth) await signOut(auth);
  };

  if (!authChecked) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-ivory text-sm text-muted">
        Verifying owner session…
      </main>
    );
  }

  if (!user || !isAdmin) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-ivory px-4">
        <div className="w-full max-w-md rounded-sm border border-sand bg-porcelain p-8 text-center shadow-soft">
          <ShieldCheck className="mx-auto h-10 w-10 text-clay" strokeWidth={1.5} />
          <h1 className="mt-4 font-serif text-3xl font-medium text-earth">Owner Access Required</h1>
          <p className="mt-2 text-sm text-muted">
            Sign in with the authorized ZAHRA owner account to manage products and inventory.
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <Link href="/login">
              <Button variant="primary" size="lg" className="w-full">
                Go to Sign In
              </Button>
            </Link>
            <Link href="/">
              <Button variant="ghost" size="sm" className="w-full">
                Return to Storefront
              </Button>
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const navItems: { id: TabId; label: string; icon: typeof LayoutDashboard }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "products", label: "Products & Inventory", icon: Package },
    { id: "movements", label: "Stock Movements", icon: History },
  ];

  const sidebar = (
    <div className="flex h-full flex-col bg-espresso text-ivory">
      <div className="flex h-16 items-center justify-between border-b border-ivory/10 px-5">
        <span className="font-serif text-xl tracking-[0.2em]">ZAHRA</span>
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setMobileOpen(false)}
          className="text-ivory/75 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
      <nav className="flex-1 space-y-1 px-3 py-4">
        {navItems.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setActiveTab(id);
              setMobileOpen(false);
            }}
            className={`flex w-full items-center gap-3 rounded-sm px-3 py-2.5 text-left text-xs uppercase tracking-[0.14em] transition-colors ${
              activeTab === id
                ? "bg-clay text-porcelain"
                : "text-ivory/75 hover:bg-ivory/10 hover:text-ivory"
            }`}
          >
            <Icon className="h-4 w-4" strokeWidth={1.6} />
            <span>{label}</span>
          </button>
        ))}
      </nav>
      <div className="border-t border-ivory/10 p-3">
        <p className="truncate px-3 pb-2 text-[11px] text-ivory/60">{user.email}</p>
        <button
          type="button"
          onClick={handleSignOut}
          className="flex w-full items-center gap-3 rounded-sm px-3 py-2 text-xs text-ivory/80 hover:bg-ivory/10"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-ivory">
      <aside className="hidden w-64 shrink-0 lg:block">{sidebar}</aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-espresso/60 lg:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <aside className="h-full w-64" onClick={(e) => e.stopPropagation()}>
            {sidebar}
          </aside>
        </div>
      )}

      <main className="min-w-0 flex-1 p-5 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-sand/70 pb-5">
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
              <h1 className="font-serif text-3xl font-medium text-earth">
                {navItems.find((n) => n.id === activeTab)?.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button variant="primary" size="sm" onClick={openCreateModal} className="gap-1.5">
              <Plus className="h-3.5 w-3.5" />
              <span>Add Product</span>
            </Button>
            <Link
              href="/shop"
              className="hidden text-xs font-medium uppercase tracking-[0.14em] text-clay sm:inline"
            >
              Storefront &rarr;
            </Link>
          </div>
        </div>

        {toast && (
          <div className="mt-4 rounded-sm border border-success/40 bg-success/10 px-4 py-2.5 text-xs font-medium text-success">
            {toast}
          </div>
        )}
        {errorMsg && (
          <div className="mt-4 rounded-sm border border-error/40 bg-error/5 px-4 py-2.5 text-xs text-error">
            {errorMsg}
          </div>
        )}

        {/* OVERVIEW TAB */}
        {activeTab === "overview" && (
          <div className="mt-6 space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-sm border border-sand/70 bg-porcelain p-5 shadow-subtle">
                <div className="flex items-center justify-between text-muted">
                  <span className="text-[11px] font-medium uppercase tracking-[0.16em]">
                    Active Products
                  </span>
                  <Package className="h-4 w-4 text-clay" />
                </div>
                <p className="mt-2 font-serif text-3xl font-medium text-earth">
                  {metrics?.active_products ?? 0}
                </p>
                <p className="mt-1 text-xs text-muted">
                  {metrics?.total_products ?? 0} total SKUs
                </p>
              </div>

              <div className="rounded-sm border border-sand/70 bg-porcelain p-5 shadow-subtle">
                <div className="flex items-center justify-between text-muted">
                  <span className="text-[11px] font-medium uppercase tracking-[0.16em]">
                    Total Stock Units
                  </span>
                  <Box className="h-4 w-4 text-clay" />
                </div>
                <p className="mt-2 font-serif text-3xl font-medium text-earth">
                  {metrics?.total_stock_units ?? 0}
                </p>
                <p className="mt-1 text-xs text-muted">Across all products</p>
              </div>

              <div className="rounded-sm border border-sand/70 bg-porcelain p-5 shadow-subtle">
                <div className="flex items-center justify-between text-muted">
                  <span className="text-[11px] font-medium uppercase tracking-[0.16em]">
                    Low / Out of Stock
                  </span>
                  <AlertTriangle className="h-4 w-4 text-warning" />
                </div>
                <p className="mt-2 font-serif text-3xl font-medium text-earth">
                  {(metrics?.low_stock_count ?? 0) + (metrics?.out_of_stock_count ?? 0)}
                </p>
                <p className="mt-1 text-xs text-muted">
                  {metrics?.low_stock_count ?? 0} low &middot; {metrics?.out_of_stock_count ?? 0}{" "}
                  out
                </p>
              </div>

              <div className="rounded-sm border border-sand/70 bg-porcelain p-5 shadow-subtle">
                <div className="flex items-center justify-between text-muted">
                  <span className="text-[11px] font-medium uppercase tracking-[0.16em]">
                    Inventory Value
                  </span>
                  <BarChart3 className="h-4 w-4 text-clay" />
                </div>
                <p className="mt-2 font-serif text-3xl font-medium text-earth">
                  {formatInr(metrics?.total_inventory_value_inr ?? 0)}
                </p>
                <p className="mt-1 text-xs text-muted">Live retail valuation</p>
              </div>
            </div>

            <div className="rounded-sm border border-sand/70 bg-porcelain p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-xl font-medium text-earth">
                  Recent Stock Movements
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab("movements")}
                  className="text-xs font-medium uppercase tracking-[0.14em] text-clay"
                >
                  View All
                </button>
              </div>
              {movements.length === 0 ? (
                <p className="mt-4 text-sm text-muted">
                  No stock movements yet. Add your first product to begin tracking inventory.
                </p>
              ) : (
                <ul className="mt-4 divide-y divide-sand/50 text-sm">
                  {movements.slice(0, 5).map((m) => (
                    <li key={m.id} className="flex items-center justify-between py-2.5">
                      <div>
                        <p className="font-medium text-earth">
                          {m.product_name} ({m.product_sku})
                        </p>
                        <p className="text-xs text-muted">{m.reason}</p>
                      </div>
                      <span
                        className={`font-semibold ${m.delta >= 0 ? "text-success" : "text-error"}`}
                      >
                        {m.delta >= 0 ? `+${m.delta}` : m.delta} &rarr; {m.stock_after}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {/* PRODUCTS & INVENTORY TAB */}
        {activeTab === "products" && (
          <div className="mt-6 space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative w-full sm:max-w-sm">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search SKU, name, category…"
                  className="w-full rounded-sm border border-sand bg-porcelain py-2 pl-9 pr-3 text-sm text-earth focus:border-clay focus:outline-none"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as "all" | AdminProduct["stock_status"])
                }
                className="rounded-sm border border-sand bg-porcelain px-3 py-2 text-xs font-medium uppercase tracking-[0.12em] text-earth focus:border-clay focus:outline-none"
              >
                <option value="all">All Stock</option>
                <option value="in_stock">In Stock</option>
                <option value="low_stock">Low Stock</option>
                <option value="out_of_stock">Out of Stock</option>
              </select>
            </div>

            <div className="overflow-x-auto rounded-sm border border-sand/70 bg-porcelain">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead className="border-b border-sand/70 bg-limestone/50 text-[10px] font-semibold uppercase tracking-[0.2em] text-earth">
                  <tr>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">SKU</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3">Stock</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand/50">
                  {loadingData ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-10 text-center text-muted">
                        Loading inventory…
                      </td>
                    </tr>
                  ) : filteredProducts.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-10 text-center text-muted">
                        No products yet. Click <strong>Add Product</strong> to create your first
                        SKU.
                      </td>
                    </tr>
                  ) : (
                    filteredProducts.map((p) => (
                      <tr key={p.id} className="hover:bg-ivory/60">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={p.image_url}
                              alt={p.name_en}
                              className="h-10 w-10 rounded-sm bg-limestone object-cover"
                            />
                            <div>
                              <p className="font-medium text-earth">{p.name_en}</p>
                              <p className="text-xs text-muted">{p.category}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-earth">{p.sku}</td>
                        <td className="px-4 py-3 font-medium text-earth">
                          {formatInr(p.price_inr)}
                        </td>
                        <td className="px-4 py-3 font-semibold text-earth">{p.stock_qty}</td>
                        <td className="px-4 py-3">{stockBadge(p.stock_status)}</td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              title="Adjust stock"
                              onClick={() => {
                                setStockTarget(p);
                                setStockMode("add");
                                setStockQty("1");
                                setStockReason("Restock");
                              }}
                              className="rounded-sm border border-sand px-2 py-1 text-[11px] font-medium text-earth hover:border-clay hover:text-clay"
                            >
                              <ArrowUpDown className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              title="Edit product"
                              onClick={() => openEditModal(p)}
                              className="rounded-sm border border-sand px-2 py-1 text-earth hover:border-clay hover:text-clay"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              title="Delete product"
                              onClick={() => setDeleteTarget(p)}
                              className="rounded-sm border border-sand px-2 py-1 text-error hover:border-error"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* STOCK MOVEMENTS TAB */}
        {activeTab === "movements" && (
          <div className="mt-6 overflow-x-auto rounded-sm border border-sand/70 bg-porcelain">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="border-b border-sand/70 bg-limestone/50 text-[10px] font-semibold uppercase tracking-[0.2em] text-earth">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Change</th>
                  <th className="px-4 py-3">Before &rarr; After</th>
                  <th className="px-4 py-3">Reason</th>
                  <th className="px-4 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand/50">
                {movements.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-muted">
                      No stock movement history yet.
                    </td>
                  </tr>
                ) : (
                  movements.map((m) => (
                    <tr key={m.id}>
                      <td className="px-4 py-3 font-medium text-earth">
                        {m.product_name}{" "}
                        <span className="font-mono text-xs text-muted">({m.product_sku})</span>
                      </td>
                      <td
                        className={`px-4 py-3 font-semibold ${m.delta >= 0 ? "text-success" : "text-error"}`}
                      >
                        {m.delta >= 0 ? `+${m.delta}` : m.delta}
                      </td>
                      <td className="px-4 py-3 text-muted">
                        {m.stock_before} &rarr; {m.stock_after}
                      </td>
                      <td className="px-4 py-3 text-earth">{m.reason}</td>
                      <td className="px-4 py-3 text-xs text-muted">
                        {m.created_at ? new Date(m.created_at).toLocaleString() : "—"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {/* CREATE / EDIT PRODUCT MODAL */}
      {productModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/60 p-4 backdrop-blur-[2px]"
          onClick={() => setProductModalOpen(false)}
        >
          <form
            onSubmit={handleSaveProduct}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-sm border border-sand bg-porcelain p-6 shadow-soft"
          >
            <div className="mb-5 flex items-center justify-between border-b border-sand/60 pb-3">
              <h2 className="font-serif text-2xl font-medium text-earth">
                {editingProduct ? "Edit Product" : "Add Product"}
              </h2>
              <button type="button" onClick={() => setProductModalOpen(false)}>
                <X className="h-5 w-5 text-earth" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-[11px] font-medium uppercase tracking-wider text-earth">
                  SKU *
                </label>
                <input
                  required
                  value={form.sku}
                  onChange={(e) => setForm({ ...form, sku: e.target.value })}
                  placeholder="ZHR-VS-001"
                  className="mt-1 w-full rounded-sm border border-sand bg-ivory/60 px-3 py-2 text-sm text-earth"
                />
              </div>
              <div>
                <label className="text-[11px] font-medium uppercase tracking-wider text-earth">
                  Category
                </label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="mt-1 w-full rounded-sm border border-sand bg-ivory/60 px-3 py-2 text-sm text-earth"
                >
                  {CATEGORIES.filter((c) => c.slug !== "all").map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name.en}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="text-[11px] font-medium uppercase tracking-wider text-earth">
                  Product Name (English) *
                </label>
                <input
                  required
                  value={form.name_en}
                  onChange={(e) => setForm({ ...form, name_en: e.target.value })}
                  className="mt-1 w-full rounded-sm border border-sand bg-ivory/60 px-3 py-2 text-sm text-earth"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-[11px] font-medium uppercase tracking-wider text-earth">
                  Product Name (Tamil)
                </label>
                <input
                  value={form.name_ta}
                  onChange={(e) => setForm({ ...form, name_ta: e.target.value })}
                  className="mt-1 w-full rounded-sm border border-sand bg-ivory/60 px-3 py-2 text-sm text-earth"
                />
              </div>
              <div>
                <label className="text-[11px] font-medium uppercase tracking-wider text-earth">
                  Price (INR) *
                </label>
                <input
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.price_inr}
                  onChange={(e) => setForm({ ...form, price_inr: e.target.value })}
                  className="mt-1 w-full rounded-sm border border-sand bg-ivory/60 px-3 py-2 text-sm text-earth"
                />
              </div>
              <div>
                <label className="text-[11px] font-medium uppercase tracking-wider text-earth">
                  Compare-at Price (INR)
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.compare_at_price_inr}
                  onChange={(e) => setForm({ ...form, compare_at_price_inr: e.target.value })}
                  className="mt-1 w-full rounded-sm border border-sand bg-ivory/60 px-3 py-2 text-sm text-earth"
                />
              </div>
              {!editingProduct && (
                <div>
                  <label className="text-[11px] font-medium uppercase tracking-wider text-earth">
                    Initial Stock
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.stock_qty}
                    onChange={(e) => setForm({ ...form, stock_qty: e.target.value })}
                    className="mt-1 w-full rounded-sm border border-sand bg-ivory/60 px-3 py-2 text-sm text-earth"
                  />
                </div>
              )}
              <div>
                <label className="text-[11px] font-medium uppercase tracking-wider text-earth">
                  Low-Stock Alert At
                </label>
                <input
                  type="number"
                  min="0"
                  value={form.low_stock_threshold}
                  onChange={(e) => setForm({ ...form, low_stock_threshold: e.target.value })}
                  className="mt-1 w-full rounded-sm border border-sand bg-ivory/60 px-3 py-2 text-sm text-earth"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-[11px] font-medium uppercase tracking-wider text-earth">
                  Image URL
                </label>
                <input
                  value={form.image_url}
                  onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                  className="mt-1 w-full rounded-sm border border-sand bg-ivory/60 px-3 py-2 text-sm text-earth"
                />
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-5 text-xs text-earth">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                  className="accent-clay"
                />
                Active
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.is_featured}
                  onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                  className="accent-clay"
                />
                Featured
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.is_new}
                  onChange={(e) => setForm({ ...form, is_new: e.target.checked })}
                  className="accent-clay"
                />
                New Arrival
              </label>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <Button variant="ghost" size="sm" onClick={() => setProductModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="md" disabled={saving}>
                {saving ? "Saving…" : editingProduct ? "Save Changes" : "Create Product"}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* ADJUST STOCK MODAL */}
      {stockTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/60 p-4 backdrop-blur-[2px]"
          onClick={() => setStockTarget(null)}
        >
          <form
            onSubmit={handleAdjustStock}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-sm border border-sand bg-porcelain p-6 shadow-soft"
          >
            <h2 className="font-serif text-2xl font-medium text-earth">Adjust Stock</h2>
            <p className="mt-1 text-xs text-muted">
              {stockTarget.name_en} ({stockTarget.sku}) &mdash; Current:{" "}
              <strong>{stockTarget.stock_qty}</strong>
            </p>
            <div className="mt-5 space-y-4">
              <div className="grid grid-cols-3 gap-2">
                {(["add", "remove", "set"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setStockMode(m)}
                    className={`rounded-sm border py-2 text-xs font-medium uppercase tracking-wider ${
                      stockMode === m
                        ? "border-clay bg-clay text-porcelain"
                        : "border-sand text-earth"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
              <input
                type="number"
                min="0"
                required
                value={stockQty}
                onChange={(e) => setStockQty(e.target.value)}
                className="w-full rounded-sm border border-sand bg-ivory/60 px-3 py-2 text-sm text-earth"
              />
              <input
                required
                value={stockReason}
                onChange={(e) => setStockReason(e.target.value)}
                placeholder="Reason (e.g. Restock, Damaged, Order)"
                className="w-full rounded-sm border border-sand bg-ivory/60 px-3 py-2 text-sm text-earth"
              />
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <Button variant="ghost" size="sm" onClick={() => setStockTarget(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="md" disabled={saving}>
                {saving ? "Updating…" : "Update Stock"}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* DELETE CONFIRM MODAL */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/60 p-4 backdrop-blur-[2px]"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-sm border border-sand bg-porcelain p-6 text-center shadow-soft"
          >
            <h2 className="font-serif text-2xl font-medium text-earth">Delete Product?</h2>
            <p className="mt-2 text-sm text-muted">
              Remove <strong>{deleteTarget.name_en}</strong> ({deleteTarget.sku}) and its movement
              history?
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Button variant="ghost" size="sm" onClick={() => setDeleteTarget(null)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                size="md"
                disabled={saving}
                onClick={handleDeleteProduct}
                className="bg-error hover:bg-error/90"
              >
                {saving ? "Deleting…" : "Delete"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
