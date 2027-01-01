"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import {
  ArrowUpDown,
  BarChart3,
  Box,
  CreditCard,
  FolderTree,
  Home,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Pencil,
  Plus,
  Receipt,
  RotateCcw,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { getApiBaseUrl } from "@/lib/api";
import { CATEGORIES, formatInr } from "@/lib/catalogue";
import { getFirebaseAuth } from "@/lib/firebase";
import { Button } from "@/components/ui/button";
import { RevenueChart } from "@/components/admin/revenue-chart";
import {
  BannersModule,
  CategoriesModule,
  CouponsModule,
  CustomersModule,
  OrdersModule,
  PaymentsModule,
  ReturnsModule,
  SettingsModule,
} from "@/components/admin/commerce-modules";

interface AdminProduct {
  id: number;
  sku: string;
  slug: string;
  name_en: string;
  name_ta: string;
  description_en: string;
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

type TabId =
  | "dashboard"
  | "pos"
  | "products"
  | "categories"
  | "inventory"
  | "orders"
  | "customers"
  | "coupons"
  | "banners"
  | "payments"
  | "returns"
  | "analytics"
  | "settings";

const SIDEBAR_ITEMS: { id: TabId; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "pos", label: "Counter Billing (POS)", icon: Receipt },
  { id: "products", label: "Products", icon: Package },
  { id: "categories", label: "Categories", icon: FolderTree },
  { id: "inventory", label: "Inventory", icon: Box },
  { id: "orders", label: "Orders", icon: ShoppingBag },
  { id: "customers", label: "Customers", icon: Users },
  { id: "coupons", label: "Coupons", icon: Tag },
  { id: "banners", label: "Banners & Popups", icon: ImageIcon },
  { id: "payments", label: "Payments", icon: CreditCard },
  { id: "returns", label: "Returns", icon: RotateCcw },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "settings", label: "Settings", icon: Settings },
];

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
  const [activeTab, setActiveTab] = useState<TabId>("dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);

  const [metrics, setMetrics] = useState<OverviewMetrics | null>(null);
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [movements, setMovements] = useState<InventoryMovement[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | AdminProduct["stock_status"]>("all");

  // POS cart state
  const [posItems, setPosItems] = useState<{ product: AdminProduct; qty: number }[]>([]);

  // Modals
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<AdminProduct | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [stockTarget, setStockTarget] = useState<AdminProduct | null>(null);
  const [stockMode, setStockMode] = useState<"add" | "remove" | "set">("add");
  const [stockQty, setStockQty] = useState("1");
  const [stockReason, setStockReason] = useState("Restock");
  const [deleteTarget, setDeleteTarget] = useState<AdminProduct | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3500);
  };

  const getAuthHeaders = useCallback(async (): Promise<Record<string, string>> => {
    if (!user) return { "Content-Type": "application/json" };
    const token = await user.getIdToken();
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  }, [user]);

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
      if (!res.ok) throw new Error(json?.error?.message || `Request failed (${res.status})`);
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
      setErrorMsg(err instanceof Error ? err.message : "Failed to load admin data.");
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

  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of products) map.set(p.category, (map.get(p.category) ?? 0) + 1);
    return map;
  }, [products]);

  const posTotal = useMemo(
    () => posItems.reduce((sum, i) => sum + i.product.price_inr * i.qty, 0),
    [posItems]
  );

  const generateSku = (category: string) => {
    const prefix = (category || "ITEM")
      .replace(/[^a-zA-Z]/g, "")
      .slice(0, 4)
      .toUpperCase()
      .padEnd(4, "X");
    const existing = new Set(products.map((p) => p.sku.toUpperCase()));
    let candidate = "";
    for (let i = 0; i < 10; i++) {
      const rand = Math.floor(1000 + Math.random() * 9000);
      candidate = `ZAH-${prefix}-${rand}`;
      if (!existing.has(candidate)) break;
    }
    return candidate;
  };

  const handleImageFileChange = (file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 900;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressed = canvas.toDataURL("image/webp", 0.82);
        setForm((prev) => ({ ...prev, image_url: compressed }));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const openCreateModal = () => {
    setEditingProduct(null);
    setForm({
      ...EMPTY_FORM,
      sku: generateSku(EMPTY_FORM.category),
    });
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
        showToast("Product added.");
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
            Sign in with the authorized ZAHRA owner account to open the Admin Console.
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

  const sidebar = (
    <div className="flex h-full flex-col bg-espresso text-ivory">
      <div className="flex h-16 items-center justify-between border-b border-ivory/10 px-5">
        <div>
          <p className="font-serif text-xl tracking-[0.2em]">ZAHRA</p>
          <p className="text-[10px] uppercase tracking-[0.2em] text-ivory/55">Admin Console</p>
        </div>
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setMobileOpen(false)}
          className="text-ivory/75 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-3">
        {SIDEBAR_ITEMS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setActiveTab(id);
              setMobileOpen(false);
            }}
            className={`flex w-full items-center gap-3 rounded-sm px-3 py-2 text-left text-xs font-medium tracking-wide transition-colors ${
              activeTab === id
                ? "bg-clay text-porcelain"
                : "text-ivory/75 hover:bg-ivory/10 hover:text-ivory"
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" strokeWidth={1.6} />
            <span>{label}</span>
          </button>
        ))}
      </nav>
      <div className="space-y-1 border-t border-ivory/10 p-3">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-sm px-3 py-2 text-xs text-gold hover:bg-ivory/10"
        >
          <Home className="h-4 w-4" />
          <span>Store Home</span>
        </Link>
        <button
          type="button"
          onClick={handleSignOut}
          className="flex w-full items-center gap-3 rounded-sm px-3 py-2 text-xs text-ivory/75 hover:bg-ivory/10"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  const renderProductTable = (showStockFocus = false) => (
    <div className="space-y-4">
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
        <div className="flex items-center gap-2">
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
          <Button variant="primary" size="sm" onClick={openCreateModal} className="gap-1.5">
            <Plus className="h-3.5 w-3.5" />
            <span>Add Product</span>
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-sm border border-sand/70 bg-porcelain">
        <table className="w-full min-w-[700px] text-left text-sm">
          <thead className="border-b border-sand/70 bg-limestone/50 text-[10px] font-semibold uppercase tracking-[0.2em] text-earth">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">{showStockFocus ? "Current Stock" : "Stock"}</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sand/50">
            {loadingData ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-muted">
                  Loading products…
                </td>
              </tr>
            ) : filteredProducts.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-muted">
                  No products yet. Click <strong>Add Product</strong> to create your first SKU.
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
                  <td className="px-4 py-3 font-medium text-earth">{formatInr(p.price_inr)}</td>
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
                        className="rounded-sm border border-sand px-2 py-1 text-earth hover:border-clay hover:text-clay"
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
  );

  const renderPlaceholderModule = (title: string, description: string) => (
    <div className="rounded-sm border border-sand/70 bg-porcelain p-10 text-center">
      <h2 className="font-serif text-2xl font-medium text-earth">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted">{description}</p>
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

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="flex h-16 items-center justify-between border-b border-sand/70 bg-porcelain px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setMobileOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-sm border border-sand text-earth lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-earth">
              <span className="h-2 w-2 rounded-full bg-success" />
              Live
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <Link href="/" className="font-medium text-clay hover:text-earth">
              View store &rarr;
            </Link>
            <span className="hidden text-muted sm:inline">{user.email}</span>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-8">
          <div className="mb-6">
            <h1 className="font-serif text-3xl font-medium text-earth">
              {SIDEBAR_ITEMS.find((i) => i.id === activeTab)?.label}
            </h1>
            <p className="mt-1 text-xs text-muted">Store performance and operations at a glance</p>
          </div>

          {toast && (
            <div className="mb-4 rounded-sm border border-success/40 bg-success/10 px-4 py-2.5 text-xs font-medium text-success">
              {toast}
            </div>
          )}
          {errorMsg && (
            <div className="mb-4 rounded-sm border border-error/40 bg-error/5 px-4 py-2.5 text-xs text-error">
              {errorMsg}
            </div>
          )}

          {/* DASHBOARD OVERVIEW */}
          {activeTab === "dashboard" && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
                {[
                  { label: "Total sales", value: "₹0", accent: "text-earth" },
                  { label: "Orders", value: "0", accent: "text-earth" },
                  {
                    label: "Products",
                    value: String(metrics?.total_products ?? 0),
                    accent: "text-earth",
                  },
                  { label: "Customers", value: "0", accent: "text-earth" },
                  { label: "Pending orders", value: "0", accent: "text-success" },
                  {
                    label: "Low stock",
                    value: String(
                      (metrics?.low_stock_count ?? 0) + (metrics?.out_of_stock_count ?? 0)
                    ),
                    accent: "text-error",
                  },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="rounded-sm border border-sand/70 bg-porcelain p-4 shadow-subtle"
                  >
                    <p className="text-[11px] font-medium text-muted">{kpi.label}</p>
                    <p className={`mt-1.5 font-serif text-2xl font-semibold ${kpi.accent}`}>
                      {kpi.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="rounded-sm border border-sand/70 bg-porcelain p-5 shadow-subtle">
                <h2 className="mb-4 font-serif text-lg font-medium text-earth">
                  Revenue (last 30 days)
                </h2>
                <RevenueChart />
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="rounded-sm border border-sand/70 bg-porcelain p-5 shadow-subtle">
                  <h2 className="font-serif text-lg font-medium text-earth">Recent orders</h2>
                  <p className="mt-4 text-sm text-muted">
                    No live orders yet. Orders will appear here once Cashfree checkout is connected.
                  </p>
                </div>

                <div className="rounded-sm border border-sand/70 bg-porcelain p-5 shadow-subtle">
                  <h2 className="font-serif text-lg font-medium text-earth">Best sellers</h2>
                  {products.length === 0 ? (
                    <p className="mt-4 text-sm text-muted">Add products to track top performers.</p>
                  ) : (
                    <ul className="mt-3 divide-y divide-sand/50 text-sm">
                      {products.slice(0, 5).map((p) => (
                        <li key={p.id} className="flex items-center justify-between py-2.5">
                          <span className="truncate font-medium text-earth">{p.name_en}</span>
                          <span className="text-muted">{p.stock_qty} in stock</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* COUNTER BILLING (POS) */}
          {activeTab === "pos" && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_340px]">
              <div className="rounded-sm border border-sand/70 bg-porcelain p-5">
                <h2 className="font-serif text-xl font-medium text-earth">Select Products</h2>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {products.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() =>
                        setPosItems((prev) => {
                          const found = prev.find((x) => x.product.id === p.id);
                          if (found) {
                            return prev.map((x) =>
                              x.product.id === p.id ? { ...x, qty: x.qty + 1 } : x
                            );
                          }
                          return [...prev, { product: p, qty: 1 }];
                        })
                      }
                      className="flex items-center justify-between rounded-sm border border-sand p-3 text-left hover:border-clay"
                    >
                      <div>
                        <p className="text-sm font-medium text-earth">{p.name_en}</p>
                        <p className="text-xs text-muted">{p.sku}</p>
                      </div>
                      <span className="text-sm font-semibold text-clay">
                        {formatInr(p.price_inr)}
                      </span>
                    </button>
                  ))}
                  {products.length === 0 && (
                    <p className="text-sm text-muted">Add products first to use Counter Billing.</p>
                  )}
                </div>
              </div>

              <div className="rounded-sm border border-sand/70 bg-porcelain p-5">
                <h2 className="font-serif text-xl font-medium text-earth">Current Bill</h2>
                {posItems.length === 0 ? (
                  <p className="mt-4 text-sm text-muted">Tap products to add to the bill.</p>
                ) : (
                  <ul className="mt-4 divide-y divide-sand/50 text-sm">
                    {posItems.map((i) => (
                      <li key={i.product.id} className="flex justify-between py-2">
                        <span>
                          {i.product.name_en} &times; {i.qty}
                        </span>
                        <span className="font-semibold">
                          {formatInr(i.product.price_inr * i.qty)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="mt-6 flex items-center justify-between border-t border-sand/60 pt-4">
                  <span className="text-sm text-muted">Total</span>
                  <span className="font-serif text-2xl font-semibold text-earth">
                    {formatInr(posTotal)}
                  </span>
                </div>
                <div className="mt-4 flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPosItems([])}
                    className="flex-1"
                  >
                    Clear
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => window.print()}
                    className="flex-1"
                  >
                    Print Bill
                  </Button>
                </div>
              </div>
            </div>
          )}

          {activeTab === "products" && renderProductTable(false)}

          {activeTab === "inventory" && (
            <div className="space-y-6">
              {renderProductTable(true)}
              <div className="rounded-sm border border-sand/70 bg-porcelain p-5">
                <h2 className="font-serif text-xl font-medium text-earth">
                  Stock Movement Audit Log
                </h2>
                {movements.length === 0 ? (
                  <p className="mt-3 text-sm text-muted">No stock movements recorded yet.</p>
                ) : (
                  <ul className="mt-3 divide-y divide-sand/50 text-sm">
                    {movements.map((m) => (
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
                          {m.delta >= 0 ? `+${m.delta}` : m.delta} ({m.stock_before} &rarr;{" "}
                          {m.stock_after})
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          {activeTab === "categories" && (
            <CategoriesModule
              getAuthHeaders={getAuthHeaders}
              onDataChange={() => void loadAllData()}
            />
          )}

          {activeTab === "orders" && (
            <OrdersModule getAuthHeaders={getAuthHeaders} onDataChange={() => void loadAllData()} />
          )}
          {activeTab === "customers" && (
            <CustomersModule
              getAuthHeaders={getAuthHeaders}
              onDataChange={() => void loadAllData()}
            />
          )}
          {activeTab === "coupons" && <CouponsModule getAuthHeaders={getAuthHeaders} />}
          {activeTab === "banners" && <BannersModule getAuthHeaders={getAuthHeaders} />}
          {activeTab === "payments" && <PaymentsModule getAuthHeaders={getAuthHeaders} />}
          {activeTab === "returns" && <ReturnsModule getAuthHeaders={getAuthHeaders} />}
          {activeTab === "analytics" && (
            <div className="rounded-sm border border-sand/70 bg-porcelain p-6">
              <h2 className="mb-4 font-serif text-xl font-medium text-earth">
                Revenue Trend (Last 30 Days)
              </h2>
              <RevenueChart />
            </div>
          )}
          {activeTab === "settings" && <SettingsModule getAuthHeaders={getAuthHeaders} />}
        </main>
      </div>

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
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-medium uppercase tracking-wider text-earth">
                    SKU (Auto-generated) *
                  </label>
                  {!editingProduct && (
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, sku: generateSku(form.category) })}
                      className="text-[10px] font-semibold uppercase tracking-wider text-clay hover:underline"
                    >
                      Regenerate
                    </button>
                  )}
                </div>
                <input
                  required
                  value={form.sku}
                  onChange={(e) => setForm({ ...form, sku: e.target.value.toUpperCase() })}
                  placeholder="e.g. ZAH-CLAY-4821"
                  className="mt-1 w-full rounded-sm border border-sand bg-ivory/60 px-3 py-2 font-mono text-sm text-earth"
                />
              </div>
              <div>
                <label className="text-[11px] font-medium uppercase tracking-wider text-earth">
                  Category
                </label>
                <select
                  value={form.category}
                  onChange={(e) => {
                    const nextCategory = e.target.value;
                    setForm({
                      ...form,
                      category: nextCategory,
                      sku: editingProduct ? form.sku : generateSku(nextCategory),
                    });
                  }}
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
                  Product Image (Browse or Paste URL)
                </label>
                <div className="mt-1 flex gap-2">
                  <input
                    value={form.image_url}
                    onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                    placeholder="Paste image URL or click Browse…"
                    className="min-w-0 flex-1 rounded-sm border border-sand bg-ivory/60 px-3 py-2 text-sm text-earth"
                  />
                  <label className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-sm border border-clay bg-clay px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-earth">
                    Browse
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0] ?? null;
                        handleImageFileChange(file);
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>
                {form.image_url && (
                  <div className="mt-2.5 flex items-center gap-3">
                    <img
                      src={form.image_url}
                      alt="Product preview"
                      className="h-16 w-16 rounded-sm border border-sand object-cover"
                    />
                    <span className="text-xs text-muted">
                      {form.image_url.startsWith("data:")
                        ? "Image uploaded and compressed for fast loading."
                        : "Preview from image URL."}
                    </span>
                  </div>
                )}
              </div>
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
              Remove <strong>{deleteTarget.name_en}</strong> ({deleteTarget.sku})?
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
