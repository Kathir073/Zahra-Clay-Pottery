"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  ClipboardList,
  Gift,
  Hotel,
  MessageCircle,
  Minus,
  Plus,
  Store,
  Trash2,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { useLiveProducts } from "@/hooks/use-live-products";
import { getApiBaseUrl } from "@/lib/api";
import { CATEGORIES } from "@/lib/catalogue";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

interface QuoteItem {
  id: string;
  name: string;
  material: string;
  quantity: number;
}

const SECTORS = [
  {
    icon: Hotel,
    title: "Hospitality & Resorts",
    text: "Earthy tableware, water pots, and signature decor crafted for luxury stays.",
  },
  {
    icon: UtensilsCrossed,
    title: "Cafes & Restaurants",
    text: "Authentic clay cookware and serving vessels built for memorable dining.",
  },
  {
    icon: Store,
    title: "Retail & Boutiques",
    text: "Curated handcrafted pottery collections ready for shelves and showrooms.",
  },
  {
    icon: Gift,
    title: "Weddings & Gifting",
    text: "Bespoke bulk gift sets and custom finishes for celebrations and events.",
  },
];

const BUSINESS_TYPES = [
  { value: "hotel", label: "Hotel / Resort" },
  { value: "restaurant", label: "Restaurant / Cafe" },
  { value: "retail", label: "Retail Store / Boutique" },
  { value: "designer", label: "Interior Designer" },
  { value: "gifting", label: "Wedding / Corporate Gifting" },
  { value: "other", label: "Other" },
];

export default function WholesalePage() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [quoteList, setQuoteList] = useState<QuoteItem[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [form, setForm] = useState({
    contact_name: "",
    company_name: "",
    phone: "",
    email: "",
    city: "",
    business_type: "retail",
    notes: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { products: liveProducts } = useLiveProducts();

  const filteredProducts = useMemo(() => {
    if (selectedCategory === "all") return liveProducts;
    return liveProducts.filter((p) => p.categorySlug === selectedCategory);
  }, [liveProducts, selectedCategory]);

  const totalUnits = quoteList.reduce((sum, item) => sum + item.quantity, 0);

  const addToQuote = (id: string, name: string, material: string) => {
    setQuoteList((prev) => {
      const existing = prev.find((i) => i.id === id);
      if (existing) {
        return prev.map((i) => (i.id === id ? { ...i, quantity: i.quantity + 10 } : i));
      }
      return [...prev, { id, name, material, quantity: 25 }];
    });
  };

  const updateQty = (id: string, nextQty: number) => {
    setQuoteList((prev) =>
      prev.map((i) => (i.id === id ? { ...i, quantity: Math.max(1, nextQty) } : i))
    );
  };

  const removeFromQuote = (id: string) => {
    setQuoteList((prev) => prev.filter((i) => i.id !== id));
  };

  const buildWhatsAppUrl = () => {
    const lines = [
      "Hello ZAHRA Team, I would like a wholesale quote:",
      ...(form.company_name ? [`Business: ${form.company_name}`] : []),
      ...(quoteList.length > 0
        ? ["Items:", ...quoteList.map((i) => `- ${i.name} (${i.quantity} pcs)`)]
        : []),
      ...(form.notes ? [`Notes: ${form.notes}`] : []),
    ];
    return `https://wa.me/919791508658?text=${encodeURIComponent(lines.join("\n"))}`;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    setSubmitted(false);
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/v1/wholesale/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          items: quoteList.map((i) => ({ name: i.name, quantity: i.quantity })),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(json?.error?.message || "Please check all required fields.");
        return;
      }
      setSubmitted(true);
      setQuoteList([]);
      setForm({
        contact_name: "",
        company_name: "",
        phone: "",
        email: "",
        city: "",
        business_type: "retail",
        notes: "",
      });
    } catch {
      setErrorMsg("Network error. Please try again or reach us on WhatsApp.");
    } finally {
      setSubmitting(false);
    }
  };

  const inputCls =
    "h-10 w-full rounded-xl border border-[#14100C]/20 bg-white/85 px-3.5 text-sm font-medium text-[#14100C] placeholder:text-[#14100C]/40 outline-none backdrop-blur-sm transition-colors focus:border-[#14100C] focus:bg-white";

  return (
    <main className="min-h-screen bg-ivory">
      {/* Price-Free Wholesale Catalogue */}
      <section id="wholesale-catalogue" className="pb-14 pt-8 sm:pb-20 sm:pt-12">
        <Container>
          <Link
            href="/"
            className="mb-6 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-[#B66D48] hover:text-[#14100C]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.26em] text-[#B66D48]">
                Trade Catalogue
              </p>
              <h1 className="mt-1 font-serif text-3xl font-bold text-[#14100C] sm:text-4xl">
                Select Pieces for Your Quote
              </h1>
              <p className="mt-1 text-sm text-[#1A1510]/70">
                Prices are shared exclusively via custom quotation based on order quantity.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center gap-2 rounded-full bg-[#14100C] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-[#F5EFE6] shadow-sm transition-colors hover:bg-[#B66D48]"
            >
              <ClipboardList className="h-4 w-4 text-[#D2BCA3]" />
              <span>Quote List</span>
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#B66D48] px-1.5 text-[11px] font-bold text-white">
                {quoteList.length}
              </span>
            </button>
          </div>

          {/* Category filter pills */}
          <div className="mt-6 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => setSelectedCategory(cat.slug)}
                className={`whitespace-nowrap rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition-colors ${
                  selectedCategory === cat.slug
                    ? "border-[#14100C] bg-[#14100C] text-[#F5EFE6] shadow-sm"
                    : "border-[#1A1510]/30 bg-porcelain text-[#14100C] hover:border-[#14100C]"
                }`}
              >
                {cat.name.en}
              </button>
            ))}
          </div>

          <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {filteredProducts.map((product) => {
              const inList = quoteList.find((i) => i.id === product.id);
              return (
                <article
                  key={product.id}
                  className="flex flex-col overflow-hidden rounded-lg border border-[#1A1510]/30 bg-porcelain shadow-[0_4px_18px_rgba(33,29,22,0.06)] transition-all duration-300 hover:-translate-y-1 hover:border-[#1A1510] hover:shadow-[0_14px_34px_rgba(33,29,22,0.14)]"
                >
                  <div className="aspect-[4/5] w-full overflow-hidden bg-[#F5EFE6]">
                    <img
                      src={product.image}
                      alt={product.name.en}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-3.5 sm:p-4">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#B66D48]">
                      {product.material}
                    </p>
                    <h3 className="mt-1 font-serif text-base font-semibold leading-snug text-[#1A1510] sm:text-lg">
                      {product.name.en}
                    </h3>
                    <span className="mt-1.5 inline-block w-fit rounded-sm border border-[#B66D48]/30 bg-[#B66D48]/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8E4F30]">
                      Quote on Request
                    </span>
                    <div className="mt-auto pt-3">
                      <button
                        type="button"
                        onClick={() => addToQuote(product.id, product.name.en, product.material)}
                        className={`flex h-9 w-full items-center justify-center gap-1.5 rounded-md px-2 text-[10px] font-bold uppercase tracking-[0.1em] transition-colors sm:h-10 sm:text-[11px] ${
                          inList
                            ? "bg-[#B66D48] text-white hover:bg-[#9E5B3A]"
                            : "bg-[#14100C] text-[#F5EFE6] hover:bg-[#B66D48] hover:text-white"
                        }`}
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>{inList ? `In Quote (${inList.quantity})` : "Add to Quote"}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </Container>
      </section>

      {/* Vibrant Frosted-Glass Single-Viewport Wholesale Enquiry Form */}
      <section
        id="quote-form"
        className="relative flex min-h-[calc(100svh-5rem)] items-center overflow-hidden bg-[linear-gradient(135deg,#D8FF8A_0%,#FFE3B3_42%,#A8FFF0_100%)] py-12 sm:py-16"
      >
        {/* Seamless blend from ivory catalogue above (no hard seam) */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 z-[1] h-28 bg-gradient-to-b from-ivory via-ivory/65 to-transparent"
          aria-hidden="true"
        />
        {/* Bold vibrant mesh orbs behind frosted glass card */}
        <div
          className="pointer-events-none absolute -left-24 top-0 h-96 w-96 rounded-full bg-[#BFFF00]/65 blur-[95px]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-[#00F5D4]/65 blur-[100px]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute left-1/3 top-1/2 h-80 w-80 -translate-y-1/2 rounded-full bg-[#FF6700]/30 blur-[110px]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute right-1/4 top-8 h-64 w-64 rounded-full bg-[#FF1493]/20 blur-[100px]"
          aria-hidden="true"
        />

        <Container className="relative z-10 max-w-4xl">
          <div className="mb-5 text-center">
            <div className="inline-flex items-center gap-2.5">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#14100C]/10 bg-white/90 text-[#14100C] shadow-sm backdrop-blur-sm">
                <Building2 className="h-4 w-4" />
              </span>
              <h2 className="font-serif text-2xl font-bold text-[#14100C] sm:text-4xl">
                Request a Wholesale Quote
              </h2>
            </div>
            <p className="mt-1.5 text-xs font-medium text-[#14100C]/70 sm:text-sm">
              Share your business details and quantities. Our studio will respond with custom trade
              pricing.
            </p>
          </div>

          {submitted && (
            <div className="mb-4 flex items-center justify-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50/90 px-4 py-2.5 text-xs font-semibold text-emerald-900 backdrop-blur-md sm:text-sm">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              Thank you! Your wholesale enquiry has been received. We will contact you shortly.
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-3xl border border-white/80 bg-white/70 p-5 shadow-[0_24px_60px_rgba(20,16,12,0.10)] backdrop-blur-2xl sm:p-7"
          >
            {quoteList.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#14100C]/15 bg-[#BFFF00]/25 px-4 py-2 text-xs text-[#14100C]">
                <span className="font-extrabold uppercase tracking-[0.16em]">
                  Attached: {quoteList.length} item{quoteList.length > 1 ? "s" : ""} ({totalUnits}{" "}
                  pcs)
                </span>
                <span className="truncate font-medium text-[#14100C]/80">
                  {quoteList.map((i) => `${i.name} × ${i.quantity}`).join(" · ")}
                </span>
              </div>
            )}

            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              <label className="block space-y-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#14100C]/80">
                Contact Name <span className="text-[#FF6700]">*</span>
                <input
                  required
                  value={form.contact_name}
                  onChange={(e) => setForm({ ...form, contact_name: e.target.value })}
                  placeholder="Your full name"
                  className={inputCls}
                />
              </label>
              <label className="block space-y-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#14100C]/80">
                Business / Company <span className="text-[#FF6700]">*</span>
                <input
                  required
                  value={form.company_name}
                  onChange={(e) => setForm({ ...form, company_name: e.target.value })}
                  placeholder="Hotel, store, or company"
                  className={inputCls}
                />
              </label>
              <label className="block space-y-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#14100C]/80 sm:col-span-2 lg:col-span-1">
                City / State <span className="text-[#FF6700]">*</span>
                <input
                  required
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="e.g. Chennai, Tamil Nadu"
                  className={inputCls}
                />
              </label>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2">
              <label className="block space-y-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#14100C]/80">
                Mobile Number <span className="text-[#FF6700]">*</span>
                <input
                  required
                  type="tel"
                  inputMode="numeric"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="10-digit mobile number"
                  className={inputCls}
                />
              </label>
              <label className="block space-y-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#14100C]/80">
                Email Address <span className="text-[#FF6700]">*</span>
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="business@company.com"
                  className={inputCls}
                />
              </label>
            </div>

            <div className="space-y-1.5">
              <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#14100C]/80">
                Business Type
              </span>
              <div className="flex flex-wrap gap-2">
                {BUSINESS_TYPES.map((bt) => {
                  const active = form.business_type === bt.value;
                  return (
                    <button
                      key={bt.value}
                      type="button"
                      onClick={() => setForm({ ...form, business_type: bt.value })}
                      className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                        active
                          ? "border-[#9CD600] bg-[#BFFF00] text-[#14100C] shadow-sm"
                          : "border-[#14100C]/15 bg-white/85 text-[#14100C] hover:border-[#14100C]/40 hover:bg-white"
                      }`}
                    >
                      {bt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="block space-y-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#14100C]/80">
              Notes / Custom Finish or Quantity Details
              <textarea
                rows={2}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Tell us about custom sizes, branding, delivery timeline, or quantities..."
                className="w-full rounded-xl border border-[#14100C]/20 bg-white/85 px-3.5 py-2.5 text-sm font-medium text-[#14100C] placeholder:text-[#14100C]/40 outline-none backdrop-blur-sm transition-colors focus:border-[#14100C] focus:bg-white"
              />
            </label>

            {errorMsg && (
              <p className="rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                {errorMsg}
              </p>
            )}

            <div className="flex flex-wrap gap-3 pt-1">
              <Button
                type="submit"
                disabled={submitting}
                size="lg"
                className="h-11 flex-1 rounded-full bg-[#14100C] text-xs font-extrabold uppercase tracking-[0.16em] text-white shadow-md transition-colors hover:bg-[#FF6700]"
              >
                {submitting ? "Submitting…" : "Submit Quote Request"}
              </Button>
              <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 text-xs font-extrabold uppercase tracking-[0.14em] text-white shadow-md transition-colors hover:bg-[#1EBE5D]"
              >
                <MessageCircle className="h-4 w-4 text-white" />
                WhatsApp Enquiry
              </a>
            </div>
          </form>
        </Container>
      </section>

      {/* Quote List Slide-In Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-[70] flex justify-end bg-[#14100C]/70 backdrop-blur-[2px]"
          onClick={() => setDrawerOpen(false)}
        >
          <aside
            className="flex h-full w-full max-w-md flex-col bg-ivory shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-px w-full bg-gradient-to-r from-transparent via-[#B89A60]/70 to-transparent" />
            <div className="flex items-center justify-between bg-[#14100C] px-6 py-4 text-[#F5EFE6]">
              <div>
                <h3 className="font-serif text-2xl font-bold text-[#F5EFE6]">Quote List</h3>
                <p className="text-xs text-[#D2BCA3]/75">No pricing shown — custom trade quote</p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="rounded-full border border-white/15 bg-white/[0.05] p-2 text-[#F5EFE6] transition-colors hover:bg-[#B66D48]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-4">
              {quoteList.length === 0 ? (
                <p className="py-12 text-center text-sm text-[#1A1510]/70">
                  Your quote list is empty. Add products from the catalogue to request bulk pricing.
                </p>
              ) : (
                <ul className="divide-y divide-[#1A1510]/15">
                  {quoteList.map((item) => (
                    <li key={item.id} className="flex items-center justify-between gap-3 py-4">
                      <div>
                        <p className="font-serif text-base font-bold text-[#14100C]">{item.name}</p>
                        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#B66D48]">
                          {item.material}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex items-center rounded-md border border-[#1A1510]/30 bg-porcelain">
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, item.quantity - 5)}
                            className="p-1.5 text-[#14100C] hover:text-[#B66D48]"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <input
                            type="number"
                            min={1}
                            value={item.quantity}
                            onChange={(e) => updateQty(item.id, Number(e.target.value) || 1)}
                            className="w-14 bg-transparent text-center text-xs font-bold text-[#14100C] outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, item.quantity + 5)}
                            className="p-1.5 text-[#14100C] hover:text-[#B66D48]"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromQuote(item.id)}
                          className="text-red-700 hover:opacity-75"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="border-t border-[#1A1510]/15 px-6 py-4">
              <a href="#quote-form" onClick={() => setDrawerOpen(false)} className="block w-full">
                <Button
                  variant="primary"
                  size="lg"
                  className="w-full rounded-md bg-[#B66D48] text-xs font-bold uppercase tracking-[0.16em] text-white hover:bg-[#9E5B3A]"
                >
                  Proceed to Quote Form ({totalUnits} pcs)
                </Button>
              </a>
            </div>
          </aside>
        </div>
      )}
    </main>
  );
}
