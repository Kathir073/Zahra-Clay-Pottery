"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { sendPasswordResetEmail, type User } from "firebase/auth";
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Heart,
  KeyRound,
  LogOut,
  MapPin,
  MessageCircle,
  Package,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  User as UserIcon,
  Warehouse,
} from "lucide-react";
import { getApiBaseUrl } from "@/lib/api";
import { DEV_PRODUCTS, formatInr } from "@/lib/catalogue";
import { getFirebaseAuth } from "@/lib/firebase";
import { getCartCount, useCartStore } from "@/stores/cart-store";
import { useWishlistStore } from "@/stores/wishlist-store";

type AccountTab = "overview" | "orders" | "wishlist" | "profile" | "settings";

interface DeliveryProfile {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  landmark: string;
}

interface AccountHubProps {
  user: User;
  isVerifiedAdmin: boolean;
  onSignOut: () => Promise<void>;
}

const EMPTY_PROFILE: DeliveryProfile = {
  name: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  state: "Tamil Nadu",
  pincode: "",
  landmark: "",
};

export function AccountHub({ user, isVerifiedAdmin, onSignOut }: AccountHubProps) {
  const [tab, setTab] = useState<AccountTab>("overview");
  const [profile, setProfile] = useState<DeliveryProfile>({
    ...EMPTY_PROFILE,
    name: user.displayName || "",
    email: user.email || "",
  });
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileErr, setProfileErr] = useState<string | null>(null);
  const [resetMsg, setResetMsg] = useState<string | null>(null);

  const wishlistIds = useWishlistStore((s) => s.productIds);
  const toggleWishlist = useWishlistStore((s) => s.toggle);
  const cartItems = useCartStore((s) => s.items);
  const addItem = useCartStore((s) => s.addItem);
  const openCart = useCartStore((s) => s.openCart);
  const cartCount = getCartCount(cartItems);

  const savedProducts = DEV_PRODUCTS.filter((p) => wishlistIds.includes(p.id));
  const initial = (profile.name || user.email || "Z").trim().charAt(0).toUpperCase();
  const hasSavedAddress = Boolean(profile.address && profile.pincode && profile.phone);

  useEffect(() => {
    let active = true;
    const loadProfile = async () => {
      try {
        const token = await user.getIdToken();
        const res = await fetch(`${getApiBaseUrl()}/api/v1/profile/delivery`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) return;
        const json = await res.json();
        if (active && json?.delivery) {
          setProfile({
            name: json.delivery.name || user.displayName || "",
            email: json.delivery.email || user.email || "",
            phone: json.delivery.phone || "",
            address: json.delivery.address || "",
            city: json.delivery.city || "",
            state: json.delivery.state || "Tamil Nadu",
            pincode: json.delivery.pincode || "",
            landmark: json.delivery.landmark || "",
          });
        }
      } catch {
        // Offline / preview fallback keeps Firebase user details visible.
      } finally {
        if (active) setLoadingProfile(false);
      }
    };
    loadProfile();
    return () => {
      active = false;
    };
  }, [user]);

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg(null);
    setProfileErr(null);
    try {
      const token = await user.getIdToken();
      const res = await fetch(`${getApiBaseUrl()}/api/v1/profile/delivery`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(profile),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setProfileErr(json?.error?.message || "Please check all required fields.");
        return;
      }
      setProfileMsg("Profile & delivery address saved.");
    } catch {
      setProfileErr("Could not reach server. Please try again.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordReset = async () => {
    setResetMsg(null);
    const auth = getFirebaseAuth();
    if (!auth || !user.email) return;
    try {
      await sendPasswordResetEmail(auth, user.email);
      setResetMsg("Password reset link sent to your email.");
    } catch {
      setResetMsg("Could not send reset email right now. Please try again shortly.");
    }
  };

  const inputCls =
    "h-11 w-full rounded-xl border border-[#14100C]/15 bg-white/90 px-3.5 text-sm font-medium text-[#14100C] placeholder:text-[#14100C]/40 outline-none transition-colors focus:border-[#14100C] focus:bg-white";

  const tabs: Array<{ id: AccountTab; label: string; icon: typeof UserIcon }> = [
    { id: "overview", label: "Overview", icon: UserIcon },
    { id: "orders", label: "Orders", icon: Package },
    { id: "wishlist", label: `Saved (${savedProducts.length})`, icon: Heart },
    { id: "profile", label: "Edit Profile", icon: MapPin },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  return (
    <main className="relative min-h-[calc(100svh-4.5rem)] overflow-hidden bg-[linear-gradient(135deg,#D8FF8A_0%,#FFE3B3_45%,#A8FFF0_100%)] px-4 py-6 pb-28 sm:px-6 sm:py-10">
      {/* Ambient vibrant mesh glow orbs */}
      <div
        className="pointer-events-none absolute -left-24 top-8 h-80 w-80 rounded-full bg-[#BFFF00]/55 blur-[95px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-24 bottom-8 h-80 w-80 rounded-full bg-[#00F5D4]/55 blur-[100px]"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-4xl space-y-5">
        {/* Top Profile Header Card */}
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-white/85 bg-white/80 p-5 shadow-[0_20px_56px_rgba(20,16,12,0.12)] backdrop-blur-2xl sm:p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#14100C] font-serif text-2xl font-bold text-[#BFFF00] shadow-md sm:h-16 sm:w-16">
              {initial}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate font-sans text-lg font-extrabold text-[#14100C] sm:text-xl">
                  {profile.name || "ZAHRA Customer"}
                </h1>
                <span className="rounded-full bg-[#BFFF00] px-2.5 py-0.5 font-sans text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#14100C]">
                  {isVerifiedAdmin ? "Owner" : "Member"}
                </span>
              </div>
              <p className="truncate font-sans text-xs font-semibold text-[#14100C]/65 sm:text-sm">
                {user.email}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isVerifiedAdmin && (
              <Link
                href="/admin/dashboard"
                className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#14100C] px-4 font-sans text-xs font-extrabold uppercase tracking-[0.12em] text-white shadow-sm transition-colors hover:bg-[#FF6700]"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[#BFFF00]" />
                Admin
              </Link>
            )}
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#14100C]/15 bg-white/90 px-4 font-sans text-xs font-extrabold uppercase tracking-[0.12em] text-[#14100C] shadow-sm transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-600"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </section>

        {/* Scrollable Section Tab Bar */}
        <nav
          aria-label="Account sections"
          className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {tabs.map(({ id, label, icon: Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2.5 font-sans text-xs font-extrabold uppercase tracking-[0.12em] transition-all ${
                  active
                    ? "border-[#14100C] bg-[#14100C] text-[#BFFF00] shadow-md"
                    : "border-white/80 bg-white/75 text-[#14100C] backdrop-blur-md hover:bg-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" strokeWidth={2.2} />
                {label}
              </button>
            );
          })}
        </nav>

        {/* Tab 1: Overview (Amazon / Flipkart quick action grid) */}
        {tab === "overview" && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setTab("orders")}
                className="group flex items-center justify-between rounded-3xl border border-white/85 bg-white/80 p-5 text-left shadow-sm backdrop-blur-xl transition-all hover:-translate-y-0.5 hover:bg-white hover:shadow-md"
              >
                <div className="flex items-center gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FF6700]/15 text-[#FF6700]">
                    <Package className="h-6 w-6" />
                  </span>
                  <div>
                    <h2 className="font-sans text-base font-extrabold text-[#14100C]">
                      Your Orders
                    </h2>
                    <p className="text-xs font-medium text-[#14100C]/65">
                      Track, view, or reorder pottery
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 text-[#14100C]/40 transition-transform group-hover:translate-x-1" />
              </button>

              <button
                type="button"
                onClick={() => setTab("wishlist")}
                className="group flex items-center justify-between rounded-3xl border border-white/85 bg-white/80 p-5 text-left shadow-sm backdrop-blur-xl transition-all hover:-translate-y-0.5 hover:bg-white hover:shadow-md"
              >
                <div className="flex items-center gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FF1493]/15 text-[#FF1493]">
                    <Heart className="h-6 w-6" />
                  </span>
                  <div>
                    <h2 className="font-sans text-base font-extrabold text-[#14100C]">
                      Wishlist &amp; Saved ({savedProducts.length})
                    </h2>
                    <p className="text-xs font-medium text-[#14100C]/65">
                      Pieces you saved for later
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 text-[#14100C]/40 transition-transform group-hover:translate-x-1" />
              </button>

              <button
                type="button"
                onClick={() => setTab("profile")}
                className="group flex items-center justify-between rounded-3xl border border-white/85 bg-white/80 p-5 text-left shadow-sm backdrop-blur-xl transition-all hover:-translate-y-0.5 hover:bg-white hover:shadow-md"
              >
                <div className="flex items-center gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#00C4A7]/15 text-[#0A9E90]">
                    <MapPin className="h-6 w-6" />
                  </span>
                  <div>
                    <h2 className="font-sans text-base font-extrabold text-[#14100C]">
                      Edit Profile &amp; Address
                    </h2>
                    <p className="text-xs font-medium text-[#14100C]/65">
                      {hasSavedAddress
                        ? `${profile.city}, ${profile.pincode}`
                        : "Add mobile & delivery address"}
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 text-[#14100C]/40 transition-transform group-hover:translate-x-1" />
              </button>

              <button
                type="button"
                onClick={() => setTab("settings")}
                className="group flex items-center justify-between rounded-3xl border border-white/85 bg-white/80 p-5 text-left shadow-sm backdrop-blur-xl transition-all hover:-translate-y-0.5 hover:bg-white hover:shadow-md"
              >
                <div className="flex items-center gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#9B47E8]/15 text-[#7A2EC4]">
                    <Settings className="h-6 w-6" />
                  </span>
                  <div>
                    <h2 className="font-sans text-base font-extrabold text-[#14100C]">
                      Settings &amp; Help
                    </h2>
                    <p className="text-xs font-medium text-[#14100C]/65">
                      Password reset, WhatsApp &amp; bulk orders
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 text-[#14100C]/40 transition-transform group-hover:translate-x-1" />
              </button>
            </div>

            {/* Quick Shopping Strip */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-white/85 bg-white/80 p-5 shadow-sm backdrop-blur-xl">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#BFFF00] text-[#14100C]">
                  <ShoppingBag className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-sans text-sm font-extrabold text-[#14100C]">
                    {cartCount > 0 ? `${cartCount} item(s) in your bag` : "Ready to shop?"}
                  </p>
                  <p className="text-xs font-medium text-[#14100C]/65">
                    Handcrafted Tamil Nadu clay pottery delivered safely.
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                {cartCount > 0 && (
                  <button
                    type="button"
                    onClick={openCart}
                    className="inline-flex h-10 items-center rounded-full border border-[#14100C]/20 bg-white px-4 font-sans text-xs font-extrabold uppercase tracking-[0.12em] text-[#14100C] hover:border-[#14100C]"
                  >
                    Open Bag
                  </button>
                )}
                <Link
                  href="/shop"
                  className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#14100C] px-5 font-sans text-xs font-extrabold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#FF6700]"
                >
                  Shop Now
                  <ArrowRight className="h-3.5 w-3.5 text-[#BFFF00]" />
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Your Orders */}
        {tab === "orders" && (
          <section className="rounded-3xl border border-white/85 bg-white/80 p-8 text-center shadow-[0_20px_56px_rgba(20,16,12,0.1)] backdrop-blur-2xl">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FF6700]/15 text-[#FF6700]">
              <Package className="h-8 w-8" />
            </span>
            <h2 className="mt-4 font-serif text-3xl font-bold text-[#14100C]">No Orders Yet</h2>
            <p className="mx-auto mt-2 max-w-sm font-sans text-sm font-medium text-[#14100C]/65">
              Once you place an order, you can track its shipping status and view receipts right
              here.
            </p>
            <Link
              href="/shop"
              className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-[#14100C] px-7 font-sans text-xs font-extrabold uppercase tracking-[0.14em] text-white shadow-md transition-colors hover:bg-[#FF6700]"
            >
              Browse Pottery
              <ArrowRight className="h-4 w-4 text-[#BFFF00]" />
            </Link>
          </section>
        )}

        {/* Tab 3: Saved / Wishlist */}
        {tab === "wishlist" && (
          <section className="rounded-3xl border border-white/85 bg-white/80 p-6 shadow-[0_20px_56px_rgba(20,16,12,0.1)] backdrop-blur-2xl">
            {savedProducts.length === 0 ? (
              <div className="py-10 text-center">
                <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FF1493]/15 text-[#FF1493]">
                  <Heart className="h-8 w-8" />
                </span>
                <h2 className="mt-4 font-serif text-3xl font-bold text-[#14100C]">
                  Your Wishlist is Empty
                </h2>
                <p className="mt-2 font-sans text-sm font-medium text-[#14100C]/65">
                  Tap the heart icon on any piece in the shop to save it here.
                </p>
                <Link
                  href="/shop"
                  className="mt-6 inline-flex h-11 items-center rounded-full bg-[#14100C] px-7 font-sans text-xs font-extrabold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#FF6700]"
                >
                  Explore Shop
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {savedProducts.map((product) => (
                  <div
                    key={product.id}
                    className="flex gap-3.5 rounded-2xl border border-[#14100C]/[0.08] bg-white/90 p-3 shadow-sm"
                  >
                    <img
                      src={product.image}
                      alt={product.name.en}
                      className="h-24 w-20 shrink-0 rounded-xl bg-[#E6FFF9] object-cover"
                    />
                    <div className="flex min-w-0 flex-1 flex-col">
                      <p className="truncate font-sans text-sm font-extrabold text-[#14100C]">
                        {product.name.en}
                      </p>
                      <p className="text-xs font-bold text-[#FF6700]">
                        {formatInr(product.priceInr)}
                      </p>
                      <div className="mt-auto flex items-center gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => {
                            const v = product.variants[0];
                            addItem({
                              productId: product.id,
                              variantId: v?.id ?? `${product.id}-default`,
                              name: product.name.en,
                              variantLabel: v ? v.label : product.material,
                              priceInr: product.priceInr,
                              image: product.image,
                            });
                            openCart();
                          }}
                          className="inline-flex h-8 flex-1 items-center justify-center rounded-full bg-[#14100C] px-3 font-sans text-[10px] font-extrabold uppercase tracking-[0.12em] text-white hover:bg-[#FF6700]"
                        >
                          Add to Bag
                        </button>
                        <button
                          type="button"
                          aria-label="Remove from wishlist"
                          onClick={() => toggleWishlist(product.id)}
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-[#14100C]/15 text-[#14100C]/60 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Tab 4: Edit Profile & Saved Delivery Address (Neon PostgreSQL backed) */}
        {tab === "profile" && (
          <form
            onSubmit={handleSaveProfile}
            className="space-y-4 rounded-3xl border border-white/85 bg-white/80 p-6 shadow-[0_20px_56px_rgba(20,16,12,0.1)] backdrop-blur-2xl sm:p-7"
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-serif text-2xl font-bold text-[#14100C]">
                  Edit Profile &amp; Delivery Address
                </h2>
                <p className="text-xs font-medium text-[#14100C]/65">
                  Auto-filled during checkout for faster ordering.
                </p>
              </div>
              {loadingProfile && (
                <span className="text-xs font-bold text-[#14100C]/55">Loading…</span>
              )}
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2">
              <label className="block space-y-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#14100C]/80">
                Full Name *
                <input
                  required
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  placeholder="Your full name"
                  className={inputCls}
                />
              </label>
              <label className="block space-y-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#14100C]/80">
                Mobile Number *
                <input
                  required
                  type="tel"
                  inputMode="numeric"
                  value={profile.phone}
                  onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                  placeholder="10-digit mobile number"
                  className={inputCls}
                />
              </label>
              <label className="block space-y-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#14100C]/80 sm:col-span-2">
                Complete Street Address *
                <input
                  required
                  value={profile.address}
                  onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                  placeholder="Door no, street, area"
                  className={inputCls}
                />
              </label>
              <label className="block space-y-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#14100C]/80">
                City / District *
                <input
                  required
                  value={profile.city}
                  onChange={(e) => setProfile({ ...profile, city: e.target.value })}
                  placeholder="e.g. Villupuram"
                  className={inputCls}
                />
              </label>
              <label className="block space-y-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#14100C]/80">
                PIN Code *
                <input
                  required
                  inputMode="numeric"
                  maxLength={6}
                  value={profile.pincode}
                  onChange={(e) => setProfile({ ...profile, pincode: e.target.value })}
                  placeholder="6-digit PIN code"
                  className={inputCls}
                />
              </label>
              <label className="block space-y-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#14100C]/80">
                State
                <input
                  value={profile.state}
                  onChange={(e) => setProfile({ ...profile, state: e.target.value })}
                  placeholder="Tamil Nadu"
                  className={inputCls}
                />
              </label>
              <label className="block space-y-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#14100C]/80">
                Landmark (Optional)
                <input
                  value={profile.landmark}
                  onChange={(e) => setProfile({ ...profile, landmark: e.target.value })}
                  placeholder="Near temple, bus stop..."
                  className={inputCls}
                />
              </label>
            </div>

            {profileMsg && (
              <p className="flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2.5 text-xs font-bold text-emerald-800">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                {profileMsg}
              </p>
            )}
            {profileErr && (
              <p className="rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs font-bold text-red-700">
                {profileErr}
              </p>
            )}

            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex h-11 items-center justify-center rounded-full bg-[#14100C] px-7 font-sans text-xs font-extrabold uppercase tracking-[0.16em] text-white shadow-md transition-colors hover:bg-[#FF6700] disabled:opacity-50"
            >
              {savingProfile ? "Saving…" : "Save Profile & Address"}
            </button>
          </form>
        )}

        {/* Tab 5: Settings & Support */}
        {tab === "settings" && (
          <section className="space-y-3 rounded-3xl border border-white/85 bg-white/80 p-6 shadow-[0_20px_56px_rgba(20,16,12,0.1)] backdrop-blur-2xl">
            <h2 className="font-serif text-2xl font-bold text-[#14100C]">Settings &amp; Support</h2>

            <button
              type="button"
              onClick={handlePasswordReset}
              className="flex w-full items-center justify-between rounded-2xl border border-[#14100C]/[0.08] bg-white/90 px-4 py-3.5 text-left transition-colors hover:bg-white"
            >
              <span className="flex items-center gap-3 font-sans text-sm font-bold text-[#14100C]">
                <KeyRound className="h-4 w-4 text-[#FF6700]" />
                Send Password Reset Email
              </span>
              <ChevronRight className="h-4 w-4 text-[#14100C]/40" />
            </button>

            {resetMsg && (
              <p className="rounded-xl bg-[#BFFF00]/30 px-3.5 py-2 text-xs font-bold text-[#14100C]">
                {resetMsg}
              </p>
            )}

            <Link
              href="/wholesale"
              className="flex w-full items-center justify-between rounded-2xl border border-[#14100C]/[0.08] bg-white/90 px-4 py-3.5 transition-colors hover:bg-white"
            >
              <span className="flex items-center gap-3 font-sans text-sm font-bold text-[#14100C]">
                <Warehouse className="h-4 w-4 text-[#7A2EC4]" />
                Bulk &amp; Wholesale Enquiries
              </span>
              <ChevronRight className="h-4 w-4 text-[#14100C]/40" />
            </Link>

            <a
              href="https://wa.me/919791508658"
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-between rounded-2xl bg-[#25D366] px-4 py-3.5 text-white shadow-sm transition-colors hover:bg-[#1EBE5D]"
            >
              <span className="flex items-center gap-3 font-sans text-sm font-extrabold">
                <MessageCircle className="h-4 w-4" />
                Chat with ZAHRA on WhatsApp
              </span>
              <ChevronRight className="h-4 w-4" />
            </a>

            <button
              type="button"
              onClick={onSignOut}
              className="flex w-full items-center justify-center gap-2 rounded-full border border-red-200 bg-red-50/90 py-3 font-sans text-xs font-extrabold uppercase tracking-[0.16em] text-red-700 transition-colors hover:bg-red-100"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </section>
        )}
      </div>
    </main>
  );
}
