"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Plus, Trash2, CheckCircle2 } from "lucide-react";
import { getApiBaseUrl } from "@/lib/api";
import { formatInr } from "@/lib/catalogue";
import { Button } from "@/components/ui/button";

export interface DashboardSummaryData {
  kpis: {
    total_sales_inr: number;
    total_orders: number;
    total_products: number;
    total_customers: number;
    pending_orders: number;
    low_stock_count: number;
    out_of_stock_count: number;
    total_stock_units: number;
    inventory_value_inr: number;
  };
  revenue_series: { date: string; revenue: number }[];
  recent_orders: AdminOrder[];
  best_sellers: { product: string; sku: string; units: number; revenue: number }[];
}

export interface AdminCategory {
  id: number;
  slug: string;
  name_en: string;
  name_ta: string;
  description: string;
  sort_order: number;
  is_active: boolean;
  product_count: number;
}

export interface AdminCustomer {
  id: number;
  name: string;
  email: string;
  phone: string;
  city: string;
  address: string;
  customer_type: string;
  order_count: number;
  total_spent_inr: number;
}

export interface AdminOrder {
  id: number;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  channel: string;
  status: string;
  payment_method: string;
  payment_status: string;
  subtotal_inr: number;
  discount_inr: number;
  total_inr: number;
  items: { id: number; product_name: string; quantity: number; line_total_inr: number }[];
  created_at: string | null;
}

export interface AdminCoupon {
  id: number;
  code: string;
  discount_type: string;
  discount_value: number;
  min_order_inr: number;
  usage_limit: number | null;
  used_count: number;
  is_active: boolean;
  expires_at: string;
}

export interface AdminBanner {
  id: number;
  title: string;
  subtitle: string;
  placement: string;
  cta_label: string;
  cta_url: string;
  is_active: boolean;
}

export interface AdminPayment {
  id: number;
  order_number: string;
  customer_name: string;
  method: string;
  amount_inr: number;
  status: string;
  reference: string;
  created_at: string | null;
}

export interface AdminReturn {
  id: number;
  order_number: string;
  customer_name: string;
  reason: string;
  amount_inr: number;
  status: string;
  created_at: string | null;
}

interface ModuleProps {
  getAuthHeaders: () => Promise<Record<string, string>>;
  onDataChange?: () => void;
}

const ORDER_STATUSES = ["pending", "confirmed", "packed", "shipped", "delivered", "cancelled"];
const RETURN_STATUSES = ["requested", "approved", "refunded", "rejected"];

const STATUS_BADGE: Record<string, string> = {
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  confirmed: "bg-emerald-50 text-emerald-800 border-emerald-200",
  packed: "bg-blue-50 text-blue-800 border-blue-200",
  shipped: "bg-indigo-50 text-indigo-800 border-indigo-200",
  delivered: "bg-green-50 text-green-800 border-green-200",
  cancelled: "bg-red-50 text-red-700 border-red-200",
  paid: "bg-emerald-50 text-emerald-800 border-emerald-200",
  requested: "bg-amber-50 text-amber-800 border-amber-200",
  approved: "bg-blue-50 text-blue-800 border-blue-200",
  refunded: "bg-green-50 text-green-800 border-green-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
};

const apiUrl = (path: string) => `${getApiBaseUrl()}/api/v1/admin${path}`;

const INPUT_CLS =
  "w-full border border-border bg-porcelain px-3 py-2 text-sm text-earth outline-none focus:border-clay";

/* -------------------- Categories Module -------------------- */
export function CategoriesModule({ getAuthHeaders, onDataChange }: ModuleProps) {
  const [items, setItems] = useState<AdminCategory[]>([]);
  const [nameEn, setNameEn] = useState("");
  const [nameTa, setNameTa] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch(apiUrl("/categories"), { headers: await getAuthHeaders() });
    if (res.ok) {
      const data = await res.json();
      setItems(data.categories || []);
    }
  }, [getAuthHeaders]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!nameEn.trim()) return;
    setSaving(true);
    setError(null);
    const res = await fetch(apiUrl("/categories"), {
      method: "POST",
      headers: await getAuthHeaders(),
      body: JSON.stringify({ name_en: nameEn, name_ta: nameTa, description }),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) {
      setError(data?.error?.message || "Could not create category.");
      return;
    }
    setNameEn("");
    setNameTa("");
    setDescription("");
    await load();
    onDataChange?.();
  };

  const handleDelete = async (id: number) => {
    const res = await fetch(apiUrl(`/categories/${id}`), {
      method: "DELETE",
      headers: await getAuthHeaders(),
    });
    if (res.ok) {
      await load();
      onDataChange?.();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-earth">Categories</h1>
        <p className="text-sm text-muted">Organize pottery collections in English and Tamil.</p>
      </div>
      <form
        onSubmit={handleCreate}
        className="grid gap-3 border border-border bg-porcelain p-5 sm:grid-cols-4"
      >
        <input
          placeholder="Category name (EN) *"
          value={nameEn}
          onChange={(e) => setNameEn(e.target.value)}
          required
          className={INPUT_CLS}
        />
        <input
          placeholder="Tamil name (optional)"
          value={nameTa}
          onChange={(e) => setNameTa(e.target.value)}
          className={INPUT_CLS}
        />
        <input
          placeholder="Short description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className={INPUT_CLS}
        />
        <Button type="submit" disabled={saving} className="gap-2">
          <Plus className="h-4 w-4" />
          Add Category
        </Button>
        {error && <p className="text-xs text-red-700 sm:col-span-4">{error}</p>}
      </form>
      <div className="overflow-x-auto border border-border bg-porcelain">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-limestone/50 text-xs uppercase tracking-wider text-muted">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Tamil</th>
              <th className="px-4 py-3">Slug</th>
              <th className="px-4 py-3">Products</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-muted">
                  No custom categories yet. Add one above.
                </td>
              </tr>
            ) : (
              items.map((c) => (
                <tr key={c.id} className="border-b border-border/60 last:border-0">
                  <td className="px-4 py-3 font-medium text-earth">{c.name_en}</td>
                  <td className="px-4 py-3 text-muted">{c.name_ta || "—"}</td>
                  <td className="px-4 py-3 font-mono text-xs text-muted">{c.slug}</td>
                  <td className="px-4 py-3 text-earth">{c.product_count}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => void handleDelete(c.id)}
                      className="text-red-700 hover:opacity-75"
                      aria-label={`Delete ${c.name_en}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* -------------------- Orders Module -------------------- */
export function OrdersModule({ getAuthHeaders, onDataChange }: ModuleProps) {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [filterStatus, setFilterStatus] = useState("all");

  const load = useCallback(async () => {
    const res = await fetch(apiUrl("/orders"), { headers: await getAuthHeaders() });
    if (res.ok) {
      const data = await res.json();
      setOrders(data.orders || []);
    }
  }, [getAuthHeaders]);

  useEffect(() => {
    void load();
  }, [load]);

  const updateStatus = async (orderId: number, status: string) => {
    const res = await fetch(apiUrl(`/orders/${orderId}/status`), {
      method: "PATCH",
      headers: await getAuthHeaders(),
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      await load();
      onDataChange?.();
    }
  };

  const filtered =
    filterStatus === "all" ? orders : orders.filter((o) => o.status === filterStatus);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-earth">Orders</h1>
          <p className="text-sm text-muted">
            Manage online and POS orders. Cancelling an order automatically restores stock.
          </p>
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="border border-border bg-porcelain px-3 py-2 text-sm text-earth"
        >
          <option value="all">All statuses ({orders.length})</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </option>
          ))}
        </select>
      </div>
      <div className="overflow-x-auto border border-border bg-porcelain">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-limestone/50 text-xs uppercase tracking-wider text-muted">
            <tr>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Channel</th>
              <th className="px-4 py-3">Items</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-muted">
                  No orders yet. Create a bill in Counter Billing (POS) to see it here.
                </td>
              </tr>
            ) : (
              filtered.map((o) => (
                <tr key={o.id} className="border-b border-border/60 last:border-0">
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-clay">
                    {o.order_number}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-earth">{o.customer_name}</div>
                    {o.customer_phone && (
                      <div className="text-xs text-muted">{o.customer_phone}</div>
                    )}
                  </td>
                  <td className="px-4 py-3 uppercase text-xs text-muted">{o.channel}</td>
                  <td className="px-4 py-3 text-muted">
                    {o.items.reduce((sum, i) => sum + i.quantity, 0)} pcs
                  </td>
                  <td className="px-4 py-3 font-semibold text-earth">{formatInr(o.total_inr)}</td>
                  <td className="px-4 py-3">
                    <select
                      value={o.status}
                      onChange={(e) => void updateStatus(o.id, e.target.value)}
                      className={`border px-2 py-1 text-xs font-medium capitalize ${STATUS_BADGE[o.status] || "border-border bg-porcelain text-earth"}`}
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* -------------------- Customers Module -------------------- */
export function CustomersModule({ getAuthHeaders, onDataChange }: ModuleProps) {
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    city: "",
    customer_type: "retail",
  });

  const load = useCallback(async () => {
    const res = await fetch(apiUrl("/customers"), { headers: await getAuthHeaders() });
    if (res.ok) {
      const data = await res.json();
      setCustomers(data.customers || []);
    }
  }, [getAuthHeaders]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const res = await fetch(apiUrl("/customers"), {
      method: "POST",
      headers: await getAuthHeaders(),
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setForm({ name: "", phone: "", email: "", city: "", customer_type: "retail" });
      await load();
      onDataChange?.();
    }
  };

  const handleDelete = async (id: number) => {
    const res = await fetch(apiUrl(`/customers/${id}`), {
      method: "DELETE",
      headers: await getAuthHeaders(),
    });
    if (res.ok) {
      await load();
      onDataChange?.();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-earth">Customers</h1>
        <p className="text-sm text-muted">Manage retail and wholesale customer records.</p>
      </div>
      <form
        onSubmit={handleCreate}
        className="grid gap-3 border border-border bg-porcelain p-5 sm:grid-cols-6"
      >
        <input
          placeholder="Full name *"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          required
          className={INPUT_CLS}
        />
        <input
          placeholder="Phone"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
          className={INPUT_CLS}
        />
        <input
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className={INPUT_CLS}
        />
        <input
          placeholder="City"
          value={form.city}
          onChange={(e) => setForm({ ...form, city: e.target.value })}
          className={INPUT_CLS}
        />
        <select
          value={form.customer_type}
          onChange={(e) => setForm({ ...form, customer_type: e.target.value })}
          className={INPUT_CLS}
        >
          <option value="retail">Retail</option>
          <option value="wholesale">Wholesale</option>
        </select>
        <Button type="submit" className="gap-2">
          <Plus className="h-4 w-4" />
          Add
        </Button>
      </form>
      <div className="overflow-x-auto border border-border bg-porcelain">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-limestone/50 text-xs uppercase tracking-wider text-muted">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Contact</th>
              <th className="px-4 py-3">City</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Orders</th>
              <th className="px-4 py-3">Spent</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {customers.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-muted">
                  No customers yet. Add your first retail or wholesale buyer above.
                </td>
              </tr>
            ) : (
              customers.map((c) => (
                <tr key={c.id} className="border-b border-border/60 last:border-0">
                  <td className="px-4 py-3 font-medium text-earth">{c.name}</td>
                  <td className="px-4 py-3 text-xs text-muted">
                    <div>{c.phone || "—"}</div>
                    <div>{c.email}</div>
                  </td>
                  <td className="px-4 py-3 text-muted">{c.city || "—"}</td>
                  <td className="px-4 py-3 capitalize text-xs text-clay">{c.customer_type}</td>
                  <td className="px-4 py-3 text-earth">{c.order_count}</td>
                  <td className="px-4 py-3 font-medium text-earth">
                    {formatInr(c.total_spent_inr)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => void handleDelete(c.id)}
                      className="text-red-700 hover:opacity-75"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* -------------------- Coupons Module -------------------- */
export function CouponsModule({ getAuthHeaders }: ModuleProps) {
  const [coupons, setCoupons] = useState<AdminCoupon[]>([]);
  const [form, setForm] = useState({
    code: "",
    discount_type: "percent",
    discount_value: "10",
    min_order_inr: "0",
    expires_at: "",
  });

  const load = useCallback(async () => {
    const res = await fetch(apiUrl("/coupons"), { headers: await getAuthHeaders() });
    if (res.ok) {
      const data = await res.json();
      setCoupons(data.coupons || []);
    }
  }, [getAuthHeaders]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.code.trim()) return;
    const res = await fetch(apiUrl("/coupons"), {
      method: "POST",
      headers: await getAuthHeaders(),
      body: JSON.stringify({
        ...form,
        discount_value: Number(form.discount_value),
        min_order_inr: Number(form.min_order_inr),
      }),
    });
    if (res.ok) {
      setForm({
        code: "",
        discount_type: "percent",
        discount_value: "10",
        min_order_inr: "0",
        expires_at: "",
      });
      await load();
    }
  };

  const handleDelete = async (id: number) => {
    const res = await fetch(apiUrl(`/coupons/${id}`), {
      method: "DELETE",
      headers: await getAuthHeaders(),
    });
    if (res.ok) await load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-earth">Coupons</h1>
        <p className="text-sm text-muted">Create festival or wholesale discount codes.</p>
      </div>
      <form
        onSubmit={handleCreate}
        className="grid gap-3 border border-border bg-porcelain p-5 sm:grid-cols-6"
      >
        <input
          placeholder="CODE (e.g. PONGAL10)"
          value={form.code}
          onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
          required
          className={INPUT_CLS}
        />
        <select
          value={form.discount_type}
          onChange={(e) => setForm({ ...form, discount_type: e.target.value })}
          className={INPUT_CLS}
        >
          <option value="percent">Percent (%)</option>
          <option value="flat">Flat (INR)</option>
        </select>
        <input
          type="number"
          placeholder="Value"
          value={form.discount_value}
          onChange={(e) => setForm({ ...form, discount_value: e.target.value })}
          className={INPUT_CLS}
        />
        <input
          type="number"
          placeholder="Min order INR"
          value={form.min_order_inr}
          onChange={(e) => setForm({ ...form, min_order_inr: e.target.value })}
          className={INPUT_CLS}
        />
        <input
          type="date"
          value={form.expires_at}
          onChange={(e) => setForm({ ...form, expires_at: e.target.value })}
          className={INPUT_CLS}
        />
        <Button type="submit" className="gap-2">
          <Plus className="h-4 w-4" />
          Create
        </Button>
      </form>
      <div className="overflow-x-auto border border-border bg-porcelain">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-limestone/50 text-xs uppercase tracking-wider text-muted">
            <tr>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Discount</th>
              <th className="px-4 py-3">Min Order</th>
              <th className="px-4 py-3">Used</th>
              <th className="px-4 py-3">Expires</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {coupons.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-muted">
                  No coupons created yet.
                </td>
              </tr>
            ) : (
              coupons.map((c) => (
                <tr key={c.id} className="border-b border-border/60 last:border-0">
                  <td className="px-4 py-3 font-mono font-semibold text-clay">{c.code}</td>
                  <td className="px-4 py-3 text-earth">
                    {c.discount_type === "percent"
                      ? `${c.discount_value}%`
                      : formatInr(c.discount_value)}
                  </td>
                  <td className="px-4 py-3 text-muted">{formatInr(c.min_order_inr)}</td>
                  <td className="px-4 py-3 text-earth">{c.used_count}</td>
                  <td className="px-4 py-3 text-muted">{c.expires_at || "No expiry"}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => void handleDelete(c.id)}
                      className="text-red-700 hover:opacity-75"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* -------------------- Banners Module -------------------- */
export function BannersModule({ getAuthHeaders }: ModuleProps) {
  const [banners, setBanners] = useState<AdminBanner[]>([]);
  const [form, setForm] = useState({
    title: "",
    subtitle: "",
    placement: "announcement",
    cta_label: "",
    cta_url: "",
  });

  const load = useCallback(async () => {
    const res = await fetch(apiUrl("/banners"), { headers: await getAuthHeaders() });
    if (res.ok) {
      const data = await res.json();
      setBanners(data.banners || []);
    }
  }, [getAuthHeaders]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    const res = await fetch(apiUrl("/banners"), {
      method: "POST",
      headers: await getAuthHeaders(),
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setForm({ title: "", subtitle: "", placement: "announcement", cta_label: "", cta_url: "" });
      await load();
    }
  };

  const handleDelete = async (id: number) => {
    const res = await fetch(apiUrl(`/banners/${id}`), {
      method: "DELETE",
      headers: await getAuthHeaders(),
    });
    if (res.ok) await load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-earth">Banners & Popups</h1>
        <p className="text-sm text-muted">
          Manage storefront announcements, hero banners, and promotional popups.
        </p>
      </div>
      <form
        onSubmit={handleCreate}
        className="grid gap-3 border border-border bg-porcelain p-5 sm:grid-cols-5"
      >
        <input
          placeholder="Title *"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          required
          className={INPUT_CLS}
        />
        <input
          placeholder="Subtitle"
          value={form.subtitle}
          onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
          className={INPUT_CLS}
        />
        <select
          value={form.placement}
          onChange={(e) => setForm({ ...form, placement: e.target.value })}
          className={INPUT_CLS}
        >
          <option value="announcement">Announcement Bar</option>
          <option value="hero_banner">Hero Banner</option>
          <option value="popup">Popup</option>
        </select>
        <input
          placeholder="CTA Link (/shop)"
          value={form.cta_url}
          onChange={(e) => setForm({ ...form, cta_url: e.target.value })}
          className={INPUT_CLS}
        />
        <Button type="submit" className="gap-2">
          <Plus className="h-4 w-4" />
          Add Banner
        </Button>
      </form>
      <div className="grid gap-3 sm:grid-cols-2">
        {banners.length === 0 ? (
          <div className="border border-border bg-porcelain p-10 text-center text-sm text-muted sm:col-span-2">
            No announcements or banners yet.
          </div>
        ) : (
          banners.map((b) => (
            <div
              key={b.id}
              className="flex items-start justify-between border border-border bg-porcelain p-4"
            >
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-widest text-clay">
                  {b.placement.replace("_", " ")}
                </span>
                <p className="mt-1 font-medium text-earth">{b.title}</p>
                {b.subtitle && <p className="text-xs text-muted">{b.subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={() => void handleDelete(b.id)}
                className="text-red-700 hover:opacity-75"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/* -------------------- Payments Module -------------------- */
export function PaymentsModule({ getAuthHeaders }: ModuleProps) {
  const [payments, setPayments] = useState<AdminPayment[]>([]);

  useEffect(() => {
    void (async () => {
      const res = await fetch(apiUrl("/payments"), { headers: await getAuthHeaders() });
      if (res.ok) {
        const data = await res.json();
        setPayments(data.payments || []);
      }
    })();
  }, [getAuthHeaders]);

  const totalCollected = payments
    .filter((p) => p.status === "paid")
    .reduce((sum, p) => sum + p.amount_inr, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-earth">Payments</h1>
          <p className="text-sm text-muted">
            Cash, UPI, COD, and Cashfree payment transaction ledger.
          </p>
        </div>
        <div className="border border-border bg-porcelain px-4 py-2 text-sm">
          <span className="text-muted">Collected: </span>
          <span className="font-semibold text-earth">{formatInr(totalCollected)}</span>
        </div>
      </div>
      <div className="overflow-x-auto border border-border bg-porcelain">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-limestone/50 text-xs uppercase tracking-wider text-muted">
            <tr>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Method</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {payments.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-muted">
                  No payments recorded yet.
                </td>
              </tr>
            ) : (
              payments.map((p) => (
                <tr key={p.id} className="border-b border-border/60 last:border-0">
                  <td className="px-4 py-3 font-mono text-xs text-clay">{p.order_number}</td>
                  <td className="px-4 py-3 text-earth">{p.customer_name}</td>
                  <td className="px-4 py-3 uppercase text-xs text-muted">{p.method}</td>
                  <td className="px-4 py-3 font-semibold text-earth">{formatInr(p.amount_inr)}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`border px-2 py-0.5 text-xs capitalize ${STATUS_BADGE[p.status] || "border-border"}`}
                    >
                      {p.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* -------------------- Returns Module -------------------- */
export function ReturnsModule({ getAuthHeaders }: ModuleProps) {
  const [returns, setReturns] = useState<AdminReturn[]>([]);
  const [form, setForm] = useState({
    order_number: "",
    customer_name: "",
    reason: "",
    amount_inr: "0",
  });

  const load = useCallback(async () => {
    const res = await fetch(apiUrl("/returns"), { headers: await getAuthHeaders() });
    if (res.ok) {
      const data = await res.json();
      setReturns(data.returns || []);
    }
  }, [getAuthHeaders]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.order_number.trim() || !form.reason.trim()) return;
    const res = await fetch(apiUrl("/returns"), {
      method: "POST",
      headers: await getAuthHeaders(),
      body: JSON.stringify({ ...form, amount_inr: Number(form.amount_inr) }),
    });
    if (res.ok) {
      setForm({ order_number: "", customer_name: "", reason: "", amount_inr: "0" });
      await load();
    }
  };

  const updateStatus = async (id: number, status: string) => {
    const res = await fetch(apiUrl(`/returns/${id}`), {
      method: "PATCH",
      headers: await getAuthHeaders(),
      body: JSON.stringify({ status }),
    });
    if (res.ok) await load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-earth">Returns</h1>
        <p className="text-sm text-muted">Track damage replacements, returns, and refunds.</p>
      </div>
      <form
        onSubmit={handleCreate}
        className="grid gap-3 border border-border bg-porcelain p-5 sm:grid-cols-5"
      >
        <input
          placeholder="Order # (ZHR-...)"
          value={form.order_number}
          onChange={(e) => setForm({ ...form, order_number: e.target.value })}
          required
          className={INPUT_CLS}
        />
        <input
          placeholder="Customer name"
          value={form.customer_name}
          onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
          className={INPUT_CLS}
        />
        <input
          placeholder="Reason *"
          value={form.reason}
          onChange={(e) => setForm({ ...form, reason: e.target.value })}
          required
          className={INPUT_CLS}
        />
        <input
          type="number"
          placeholder="Refund INR"
          value={form.amount_inr}
          onChange={(e) => setForm({ ...form, amount_inr: e.target.value })}
          className={INPUT_CLS}
        />
        <Button type="submit" className="gap-2">
          <Plus className="h-4 w-4" />
          Log Return
        </Button>
      </form>
      <div className="overflow-x-auto border border-border bg-porcelain">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-limestone/50 text-xs uppercase tracking-wider text-muted">
            <tr>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Reason</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {returns.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-muted">
                  No return requests logged.
                </td>
              </tr>
            ) : (
              returns.map((r) => (
                <tr key={r.id} className="border-b border-border/60 last:border-0">
                  <td className="px-4 py-3 font-mono text-xs text-clay">{r.order_number}</td>
                  <td className="px-4 py-3 text-earth">{r.customer_name || "—"}</td>
                  <td className="px-4 py-3 text-muted">{r.reason}</td>
                  <td className="px-4 py-3 font-medium text-earth">{formatInr(r.amount_inr)}</td>
                  <td className="px-4 py-3">
                    <select
                      value={r.status}
                      onChange={(e) => void updateStatus(r.id, e.target.value)}
                      className={`border px-2 py-1 text-xs capitalize ${STATUS_BADGE[r.status] || "border-border"}`}
                    >
                      {RETURN_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* -------------------- Settings Module -------------------- */
export function SettingsModule({ getAuthHeaders }: ModuleProps) {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    void (async () => {
      const res = await fetch(apiUrl("/settings"), { headers: await getAuthHeaders() });
      if (res.ok) {
        const data = await res.json();
        setSettings(data.settings || {});
      }
    })();
  }, [getAuthHeaders]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    const res = await fetch(apiUrl("/settings"), {
      method: "PUT",
      headers: await getAuthHeaders(),
      body: JSON.stringify(settings),
    });
    if (res.ok) {
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    }
  };

  const fields: { key: string; label: string; placeholder: string }[] = [
    { key: "store_name", label: "Store Name", placeholder: "ZAHRA Clay Pottery" },
    { key: "tagline", label: "Tagline", placeholder: "Shaped by Earth. Crafted with Soul." },
    { key: "support_email", label: "Support Email", placeholder: "support@zahrapottery.com" },
    { key: "support_phone", label: "Support Phone", placeholder: "+91 ..." },
    { key: "whatsapp_number", label: "WhatsApp Business Number", placeholder: "91..." },
    { key: "gst_number", label: "GST Number", placeholder: "Optional" },
    { key: "default_low_stock_threshold", label: "Default Low-Stock Alert Qty", placeholder: "5" },
    { key: "address", label: "Studio / Warehouse Address", placeholder: "City, State" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-earth">Settings</h1>
        <p className="text-sm text-muted">
          Business identity, contact details, and inventory alert defaults.
        </p>
      </div>
      <form
        onSubmit={handleSave}
        className="max-w-3xl space-y-4 border border-border bg-porcelain p-6"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map((f) => (
            <label
              key={f.key}
              className="block space-y-1 text-xs font-medium uppercase tracking-wider text-muted"
            >
              {f.label}
              <input
                value={settings[f.key] || ""}
                onChange={(e) => setSettings({ ...settings, [f.key]: e.target.value })}
                placeholder={f.placeholder}
                className={INPUT_CLS}
              />
            </label>
          ))}
        </div>
        <div className="flex items-center gap-3 pt-2">
          <Button type="submit">Save Settings</Button>
          {saved && (
            <span className="flex items-center gap-1 text-xs text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
              Saved to Neon PostgreSQL
            </span>
          )}
        </div>
      </form>
    </div>
  );
}
