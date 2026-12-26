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
    "min-h-[44px] w-full border border-sand bg-ivory px-3.5 py-2.5 text-sm text-earth outline-none transition-colors focus:border-clay";

  return (
    <main className="min-h-screen bg-ivory pb-24">
      {/* Dark Espresso B2B Editorial Hero */}
      <section className="relative overflow-hidden bg-[#211D16] py-16 text-[#FAF7F2] sm:py-24">
        <div className="h-[2px] w-full bg-gradient-to-r from-[#782D3C] via-[#E8B85C] to-[#526B39] absolute top-0 inset-x-0" />
        <Container>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.22em] text-[#E8B85C] hover:text-[#FFF8E7]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>
          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.3em] text-[#E8B85C]">
            Wholesale &amp; Trade Partnerships
          </p>
          <h1 className="mt-3 max-w-3xl font-serif text-4xl font-semibold leading-tight text-[#FFF8E7] sm:text-6xl">
            Craftsmanship, <span className="italic text-[#E8B85C]">at scale.</span>
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#FAF7F2]/80 sm:text-base">
            Thoughtfully handcrafted Tamil Nadu clay pottery for hotels, restaurants, retailers,
            interior designers, and bespoke gifting. All wholesale orders are custom-quoted based on
            your volume and finish requirements.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#wholesale-catalogue">
              <Button variant="primary" size="lg">
                Browse Catalogue
              </Button>
            </a>
            <a href="#quote-form">
              <Button
                variant="outline"
                size="lg"
                className="border-[#E8B85C]/50 text-[#FFF8E7] hover:bg-[#E8B85C] hover:text-[#211D16]"
              >
                Request a Quote
              </Button>
            </a>
          </div>
        </Container>
      </section>

      {/* Who We Supply */}
      <section className="border-b border-sand/60 bg-porcelain py-12 sm:py-16">
        <Container>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SECTORS.map((s) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.title}
                  className="rounded-sm border border-sand/70 bg-ivory p-5 transition-colors hover:border-clay"
                >
                  <Icon className="h-5 w-5 text-clay" />
                  <h2 className="mt-3 font-serif text-xl font-medium text-earth">{s.title}</h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted">{s.text}</p>
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      {/* Price-Free Wholesale Catalogue */}
      <section id="wholesale-catalogue" className="py-14 sm:py-20">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.26em] text-clay">
                Trade Catalogue
              </p>
              <h2 className="mt-1 font-serif text-3xl text-earth sm:text-4xl">
                Select Pieces for Your Quote
              </h2>
              <p className="mt-1 text-sm text-muted">
                Prices are shared exclusively via custom quotation based on order quantity.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center gap-2 rounded-sm border border-clay bg-porcelain px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-clay hover:bg-clay hover:text-porcelain"
            >
              <ClipboardList className="h-4 w-4" />
              Quote List ({quoteList.length})
            </button>
          </div>

          {/* Category filter pills */}
          <div className="mt-6 flex gap-2 overflow-x-auto pb-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => setSelectedCategory(cat.slug)}
                className={`whitespace-nowrap rounded-sm border px-3.5 py-2 text-xs font-medium uppercase tracking-[0.12em] transition-colors ${
                  selectedCategory === cat.slug
                    ? "border-clay bg-clay text-porcelain"
                    : "border-sand bg-porcelain text-earth hover:border-clay"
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
                  className="flex flex-col overflow-hidden rounded-sm border border-sand/70 bg-porcelain"
                >
                  <div className="aspect-[4/5] w-full overflow-hidden bg-limestone/40">
                    <img
                      src={product.image}
                      alt={product.name.en}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-3.5 sm:p-4">
                    <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-clay">
                      {product.material}
                    </p>
                    <h3 className="mt-1 font-serif text-base font-medium leading-snug text-earth sm:text-lg">
                      {product.name.en}
                    </h3>
                    <p className="mt-1 text-[11px] uppercase tracking-[0.12em] text-muted">
                      Quote on Request
                    </p>
                    <div className="mt-auto pt-3">
                      <button
                        type="button"
                        onClick={() => addToQuote(product.id, product.name.en, product.material)}
                        className={`flex h-9 w-full items-center justify-center gap-1.5 rounded-sm px-2 text-[10px] font-semibold uppercase tracking-[0.1em] transition-colors sm:h-10 sm:text-[11px] ${
                          inList
                            ? "bg-[#526B39] text-porcelain hover:bg-[#3F552A]"
                            : "bg-clay text-porcelain hover:bg-clay-hover"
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
      <section id="quote-form" className="border-t border-sand/60 bg-porcelain py-14 sm:py-20">
        <Container className="max-w-3xl">
          <div className="text-center">
            <Building2 className="mx-auto h-6 w-6 text-clay" />
            <h2 className="mt-3 font-serif text-3xl text-earth sm:text-4xl">
              Request a Wholesale Quote
            </h2>
            <p className="mt-2 text-sm text-muted">
              Share your business details and quantities. Our studio will respond with custom trade
              pricing.
            </p>
          </div>

          {submitted && (
            <div className="mt-6 flex items-center justify-center gap-2 rounded-sm border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800">
              <CheckCircle2 className="h-5 w-5" />
              Thank you! Your wholesale enquiry has been received. We will contact you shortly.
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="mt-8 space-y-5 rounded-sm border border-sand/70 bg-ivory p-6 sm:p-8"
          >
            {quoteList.length > 0 && (
              <div className="rounded-sm border border-clay/30 bg-porcelain p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-clay">
                  Attached Quote List ({totalUnits} total pcs)
                </p>
                <ul className="mt-2 space-y-1 text-sm text-earth">
                  {quoteList.map((i) => (
                    <li key={i.id} className="flex justify-between">
                      <span>{i.name}</span>
                      <span className="font-semibold">{i.quantity} pcs</span>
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
              <label className="block space-y-1 text-xs font-medium uppercase tracking-wider text-muted">
                Business Type
                <select
                  value={form.business_type}
                  onChange={(e) => setForm({ ...form, business_type: e.target.value })}
                  className={inputCls}
                >
                  {BUSINESS_TYPES.map((bt) => (
                    <option key={bt.value} value={bt.value}>
                      {bt.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="block space-y-1 text-xs font-medium uppercase tracking-wider text-muted">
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
              <p className="rounded-sm border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {errorMsg}
              </p>
            )}

            <div className="flex flex-wrap gap-3 pt-2">
              <Button type="submit" disabled={submitting} size="lg" className="flex-1">
                {submitting ? "Submitting…" : "Submit Quote Request"}
              </Button>
              <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-sm border border-[#526B39] bg-porcelain px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#526B39] hover:bg-[#526B39] hover:text-porcelain"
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
          className="fixed inset-0 z-50 flex justify-end bg-[#211D16]/60 backdrop-blur-[2px]"
          onClick={() => setDrawerOpen(false)}
        >
          <aside
            className="flex h-full w-full max-w-md flex-col bg-ivory shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-sand px-6 py-4">
              <div>
                <h3 className="font-serif text-2xl text-earth">Quote List</h3>
                <p className="text-xs text-muted">No pricing shown — custom trade quote</p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="rounded-full p-2 text-earth hover:bg-limestone"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-4">
              {quoteList.length === 0 ? (
                <p className="py-12 text-center text-sm text-muted">
                  Your quote list is empty. Add products from the catalogue to request bulk pricing.
                </p>
              ) : (
                <ul className="divide-y divide-sand/60">
                  {quoteList.map((item) => (
                    <li key={item.id} className="flex items-center justify-between gap-3 py-4">
                      <div>
                        <p className="font-serif text-base font-medium text-earth">{item.name}</p>
                        <p className="text-xs text-muted">{item.material}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex items-center rounded-sm border border-sand bg-porcelain">
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, item.quantity - 5)}
                            className="p-1.5 text-earth hover:text-clay"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <input
                            type="number"
                            min={1}
                            value={item.quantity}
                            onChange={(e) => updateQty(item.id, Number(e.target.value) || 1)}
                            className="w-14 bg-transparent text-center text-xs font-semibold text-earth outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, item.quantity + 5)}
                            className="p-1.5 text-earth hover:text-clay"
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
            <div className="border-t border-sand px-6 py-4">
              <a
                href="#quote-form"
                onClick={() => setDrawerOpen(false)}
                className="block w-full"
              >
                <Button variant="primary" size="lg" className="w-full">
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
