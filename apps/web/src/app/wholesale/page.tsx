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
import { getApiBaseUrl } from "@/lib/api";
import { CATEGORIES, DEV_PRODUCTS } from "@/lib/catalogue";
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

  const filteredProducts = useMemo(() => {
    if (selectedCategory === "all") return DEV_PRODUCTS;
    return DEV_PRODUCTS.filter((p) => p.categorySlug === selectedCategory);
  }, [selectedCategory]);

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
    "min-h-[44px] w-full rounded-md border border-[#1A1510]/55 bg-ivory px-3.5 py-2.5 text-sm text-[#14100C] outline-none transition-colors focus:border-[#FF6700]";

  return (
    <main className="min-h-screen bg-ivory pb-24">
      {/* Vibrant Obsidian-Plum-Teal B2B Hero */}
      <section className="relative overflow-hidden bg-[radial-gradient(ellipse_at_80%_20%,#0D4B44_0%,#2A1342_48%,#14100C_100%)] py-16 text-white sm:py-24">
        <div className="absolute inset-x-0 top-0 h-1.5 w-full bg-gradient-to-r from-[#BFFF00] via-[#FF6700] via-[#FF1493] via-[#BF5FFF] to-[#00F5D4]" />
        {/* Soft ambient vibrant glow orbs */}
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#00F5D4]/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 left-12 h-72 w-72 rounded-full bg-[#FF1493]/20 blur-3xl"
          aria-hidden="true"
        />
        <Container className="relative z-10">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.22em] text-[#00F5D4] hover:text-[#BFFF00]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>
          <p className="mt-6 text-xs font-extrabold uppercase tracking-[0.3em] text-[#BFFF00]">
            Wholesale &amp; Trade Partnerships
          </p>
          <h1 className="mt-3 max-w-3xl font-serif text-4xl font-bold leading-tight text-white sm:text-6xl">
            Craftsmanship, <span className="italic text-[#BFFF00]">at scale.</span>
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#FFF3DE]/90 sm:text-base">
            Thoughtfully handcrafted Tamil Nadu clay pottery for hotels, restaurants, retailers,
            interior designers, and bespoke gifting. All wholesale orders are custom-quoted based on
            your volume and finish requirements.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#wholesale-catalogue">
              <button
                type="button"
                className="inline-flex min-h-[46px] items-center justify-center rounded-md bg-[#FF6700] px-7 text-xs font-extrabold uppercase tracking-[0.18em] text-white shadow-lg transition-colors hover:bg-[#FF1493]"
              >
                Browse Catalogue
              </button>
            </a>
            <a href="#quote-form">
              <button
                type="button"
                className="inline-flex min-h-[46px] items-center justify-center rounded-md border-2 border-[#00F5D4] bg-transparent px-7 text-xs font-extrabold uppercase tracking-[0.18em] text-[#00F5D4] transition-colors hover:bg-[#00F5D4] hover:text-[#14100C]"
              >
                Request a Quote
              </button>
            </a>
          </div>
        </Container>
      </section>

      {/* Price-Free Wholesale Catalogue */}
      <section id="wholesale-catalogue" className="py-14 sm:py-20">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.26em] text-[#FF6700]">
                Trade Catalogue
              </p>
              <h2 className="mt-1 font-serif text-3xl font-bold text-[#14100C] sm:text-4xl">
                Select Pieces for Your Quote
              </h2>
              <p className="mt-1 text-sm text-[#1A1510]/70">
                Prices are shared exclusively via custom quotation based on order quantity.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center gap-2 rounded-full bg-[#14100C] px-5 py-2.5 text-xs font-extrabold uppercase tracking-[0.14em] text-white shadow-md transition-colors hover:bg-[#FF6700]"
            >
              <ClipboardList className="h-4 w-4 text-[#BFFF00]" />
              <span>Quote List</span>
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#BFFF00] px-1.5 text-[11px] font-extrabold text-[#14100C]">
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
                className={`whitespace-nowrap rounded-full border px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] transition-colors ${
                  selectedCategory === cat.slug
                    ? "border-[#FF6700] bg-[#FF6700] text-white shadow-sm"
                    : "border-[#1A1510]/40 bg-porcelain text-[#14100C] hover:border-[#FF6700] hover:text-[#FF6700]"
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
                  <div className="aspect-[4/5] w-full overflow-hidden bg-[#E6FFF9]">
                    <img
                      src={product.image}
                      alt={product.name.en}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-3.5 sm:p-4">
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#FF6700]">
                      {product.material}
                    </p>
                    <h3 className="mt-1 font-serif text-base font-semibold leading-snug text-[#1A1510] sm:text-lg">
                      {product.name.en}
                    </h3>
                    <span className="mt-1.5 inline-block w-fit rounded-full bg-[#BF5FFF]/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#6B1FB1]">
                      Quote on Request
                    </span>
                    <div className="mt-auto pt-3">
                      <button
                        type="button"
                        onClick={() => addToQuote(product.id, product.name.en, product.material)}
                        className={`flex h-9 w-full items-center justify-center gap-1.5 rounded-md px-2 text-[10px] font-extrabold uppercase tracking-[0.1em] transition-colors sm:h-10 sm:text-[11px] ${
                          inList
                            ? "bg-[#BFFF00] text-[#14100C] hover:bg-[#00F5D4]"
                            : "bg-[#FF6700] text-white hover:bg-[#FF1493]"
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

      {/* Wholesale Enquiry Form */}
      <section id="quote-form" className="border-t border-[#1A1510]/20 bg-porcelain py-14 sm:py-20">
        <Container className="max-w-3xl">
          <div className="text-center">
            <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#14100C] text-[#BFFF00] shadow-md">
              <Building2 className="h-6 w-6" />
            </span>
            <h2 className="mt-3 font-serif text-3xl font-bold text-[#14100C] sm:text-4xl">
              Request a Wholesale Quote
            </h2>
            <p className="mt-2 text-sm text-[#1A1510]/70">
              Share your business details and quantities. Our studio will respond with custom trade
              pricing.
            </p>
          </div>

          {submitted && (
            <div className="mt-6 flex items-center justify-center gap-2 rounded-md border border-emerald-300 bg-emerald-50 p-4 text-sm font-semibold text-emerald-900">
              <CheckCircle2 className="h-5 w-5" />
              Thank you! Your wholesale enquiry has been received. We will contact you shortly.
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="mt-8 space-y-5 rounded-xl border border-[#1A1510]/30 bg-ivory p-6 shadow-[0_12px_34px_rgba(20,16,12,0.08)] sm:p-8"
          >
            {quoteList.length > 0 && (
              <div className="rounded-lg border border-[#BF5FFF]/40 bg-[#BF5FFF]/10 p-4">
                <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#6B1FB1]">
                  Attached Quote List ({totalUnits} total pcs)
                </p>
                <ul className="mt-2 space-y-1 text-sm text-[#14100C]">
                  {quoteList.map((i) => (
                    <li key={i.id} className="flex justify-between">
                      <span>{i.name}</span>
                      <span className="font-bold">{i.quantity} pcs</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block space-y-1 text-xs font-medium uppercase tracking-wider text-muted">
                Contact Name <span className="text-red-700">*</span>
                <input
                  required
                  value={form.contact_name}
                  onChange={(e) => setForm({ ...form, contact_name: e.target.value })}
                  placeholder="Your full name"
                  className={inputCls}
                />
              </label>
              <label className="block space-y-1 text-xs font-medium uppercase tracking-wider text-muted">
                Business / Company Name <span className="text-red-700">*</span>
                <input
                  required
                  value={form.company_name}
                  onChange={(e) => setForm({ ...form, company_name: e.target.value })}
                  placeholder="Hotel, store, or company"
                  className={inputCls}
                />
              </label>
              <label className="block space-y-1 text-xs font-medium uppercase tracking-wider text-muted">
                Mobile Number <span className="text-red-700">*</span>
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
              <label className="block space-y-1 text-xs font-medium uppercase tracking-wider text-muted">
                Email Address <span className="text-red-700">*</span>
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="business@company.com"
                  className={inputCls}
                />
              </label>
              <label className="block space-y-1 text-xs font-medium uppercase tracking-wider text-muted">
                City / State <span className="text-red-700">*</span>
                <input
                  required
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="e.g. Chennai, Tamil Nadu"
                  className={inputCls}
                />
              </label>
              <div className="block space-y-2 text-xs font-bold uppercase tracking-wider text-[#1A1510]/80 sm:col-span-2">
                <span>Business Type</span>
                <div className="flex flex-wrap gap-2">
                  {BUSINESS_TYPES.map((bt) => {
                    const active = form.business_type === bt.value;
                    return (
                      <button
                        key={bt.value}
                        type="button"
                        onClick={() => setForm({ ...form, business_type: bt.value })}
                        className={`rounded-full border px-3.5 py-2 text-xs font-bold normal-case tracking-normal transition-colors ${
                          active
                            ? "border-[#FF6700] bg-[#FF6700] text-white shadow-sm"
                            : "border-[#1A1510]/40 bg-porcelain text-[#14100C] hover:border-[#FF6700] hover:text-[#FF6700]"
                        }`}
                      >
                        {bt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <label className="block space-y-1 text-xs font-bold uppercase tracking-wider text-[#1A1510]/80">
              Notes / Custom Finish or Quantity Details
              <textarea
                rows={3}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Tell us about custom sizes, branding, delivery timeline, or quantities..."
                className={inputCls}
              />
            </label>

            {errorMsg && (
              <p className="rounded-md border border-red-300 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                {errorMsg}
              </p>
            )}

            <div className="flex flex-wrap gap-3 pt-2">
              <Button
                type="submit"
                disabled={submitting}
                size="lg"
                className="flex-1 rounded-md bg-[#FF6700] text-xs font-extrabold uppercase tracking-[0.16em] text-white hover:bg-[#FF1493]"
              >
                {submitting ? "Submitting…" : "Submit Quote Request"}
              </Button>
              <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border-2 border-[#00C4A7] bg-[#14100C] px-5 py-2.5 text-xs font-extrabold uppercase tracking-[0.14em] text-[#00F5D4] transition-colors hover:bg-[#00F5D4] hover:text-[#14100C]"
              >
                <MessageCircle className="h-4 w-4" />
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
            <div className="h-1.5 w-full bg-gradient-to-r from-[#BFFF00] via-[#FF6700] via-[#FF1493] via-[#BF5FFF] to-[#00F5D4]" />
            <div className="flex items-center justify-between bg-[#14100C] px-6 py-4 text-white">
              <div>
                <h3 className="font-serif text-2xl font-bold text-white">Quote List</h3>
                <p className="text-xs text-[#FFF3DE]/70">No pricing shown — custom trade quote</p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="rounded-full bg-white/10 p-2 text-white transition-colors hover:bg-[#FF1493]"
              >
                <X className="h-5 w-5" />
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
                        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#FF6700]">
                          {item.material}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex items-center rounded-md border border-[#1A1510]/40 bg-porcelain">
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, item.quantity - 5)}
                            className="p-1.5 text-[#14100C] hover:text-[#FF6700]"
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
                            className="p-1.5 text-[#14100C] hover:text-[#FF6700]"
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
            <div className="border-t border-[#1A1510]/20 px-6 py-4">
              <a href="#quote-form" onClick={() => setDrawerOpen(false)} className="block w-full">
                <Button
                  variant="primary"
                  size="lg"
                  className="w-full rounded-md bg-[#FF6700] text-xs font-extrabold uppercase tracking-[0.16em] text-white hover:bg-[#FF1493]"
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
