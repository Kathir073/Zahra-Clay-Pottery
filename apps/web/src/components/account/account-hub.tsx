"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { sendPasswordResetEmail, type User } from "firebase/auth";
import {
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
        // Keep Firebase user info visible if offline.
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
      setProfileMsg("Saved successfully.");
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
      setResetMsg("Could not send reset email right now. Please try again.");
    }
  };

  const inputCls =
    "h-10 w-full rounded-lg border border-[#D4CFC7] bg-white px-3 text-sm text-[#1A1510] placeholder:text-[#8E877D] outline-none transition-colors focus:border-[#1A1510]";

  const tabs: Array<{ id: AccountTab; label: string }> = [
    { id: "overview", label: "Account" },
    { id: "orders", label: "Orders" },
    { id: "wishlist", label: `Wishlist (${savedProducts.length})` },
    { id: "profile", label: "Addresses" },
    { id: "settings", label: "Settings" },
  ];

  return (
    <main className="min-h-[calc(100svh-4.5rem)] bg-[#F6F5F2] pb-24">
      {/* Clean white header band */}
      <div className="border-b border-[#E5E2DC] bg-white">
        <div className="mx-auto max-w-4xl px-4 pt-6 sm:px-6 sm:pt-8">
          <div className="flex items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#1A1510] text-lg font-semibold text-white">
                {initial}
              </div>
              <div className="min-w-0">
                <h1 className="truncate font-sans text-lg font-semibold text-[#1A1510] sm:text-xl">
                  {profile.name || "My Account"}
                </h1>
                <p className="truncate text-xs text-[#6B655D] sm:text-sm">{user.email}</p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {isVerifiedAdmin && (
                <Link
                  href="/admin/dashboard"
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#1A1510] px-3.5 text-xs font-medium text-white hover:bg-[#332B23]"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Admin</span>
                </Link>
              )}
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D4CFC7] bg-white px-3 text-xs font-medium text-[#1A1510] transition-colors hover:bg-[#F6F5F2]"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          </div>

          {/* Crisp underline tabs (Myntra / Flipkart / Stripe pattern) */}
          <nav
            aria-label="Account sections"
            className="mt-6 flex gap-6 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {tabs.map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`shrink-0 border-b-2 pb-3 text-sm font-medium transition-colors ${
                    active
                      ? "border-[#1A1510] text-[#1A1510]"
                      : "border-transparent text-[#6B655D] hover:text-[#1A1510]"
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Main content container */}
      <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
        {/* Account Overview — clean unified list card */}
        {tab === "overview" && (
          <div className="space-y-5">
            {/* Compact stats row */}
            <div className="grid grid-cols-3 divide-x divide-[#E5E2DC] rounded-xl border border-[#E5E2DC] bg-white">
              <button
                type="button"
                onClick={() => setTab("orders")}
                className="px-3 py-4 text-center transition-colors hover:bg-[#FAF9F7]"
              >
                <p className="text-lg font-semibold tabular-nums text-[#1A1510]">0</p>
                <p className="text-xs text-[#6B655D]">Orders</p>
              </button>
              <button
                type="button"
                onClick={() => setTab("wishlist")}
                className="px-3 py-4 text-center transition-colors hover:bg-[#FAF9F7]"
              >
                <p className="text-lg font-semibold tabular-nums text-[#1A1510]">
                  {savedProducts.length}
                </p>
                <p className="text-xs text-[#6B655D]">Wishlist</p>
              </button>
              <button
                type="button"
                onClick={openCart}
                className="px-3 py-4 text-center transition-colors hover:bg-[#FAF9F7]"
              >
                <p className="text-lg font-semibold tabular-nums text-[#1A1510]">{cartCount}</p>
                <p className="text-xs text-[#6B655D]">In Bag</p>
              </button>
            </div>

            {/* Clean divided account menu */}
            <div className="overflow-hidden rounded-xl border border-[#E5E2DC] bg-white divide-y divide-[#ECEAE4]">
              <button
                type="button"
                onClick={() => setTab("orders")}
                className="flex w-full items-center justify-between px-5 py-4 text-left transition-colors hover:bg-[#FAF9F7]"
              >
                <div className="flex items-center gap-3.5">
                  <Package className="h-5 w-5 text-[#1A1510]" strokeWidth={1.7} />
                  <div>
                    <p className="text-sm font-medium text-[#1A1510]">Your Orders</p>
                    <p className="text-xs text-[#6B655D]">Track packages and view order history</p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-[#9B9489]" />
              </button>

              <button
                type="button"
                onClick={() => setTab("wishlist")}
                className="flex w-full items-center justify-between px-5 py-4 text-left transition-colors hover:bg-[#FAF9F7]"
              >
                <div className="flex items-center gap-3.5">
                  <Heart className="h-5 w-5 text-[#1A1510]" strokeWidth={1.7} />
                  <div>
                    <p className="text-sm font-medium text-[#1A1510]">Wishlist</p>
                    <p className="text-xs text-[#6B655D]">
                      {savedProducts.length > 0
                        ? `${savedProducts.length} saved item(s)`
                        : "Save pottery you love for later"}
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-[#9B9489]" />
              </button>

              <button
                type="button"
                onClick={() => setTab("profile")}
                className="flex w-full items-center justify-between px-5 py-4 text-left transition-colors hover:bg-[#FAF9F7]"
              >
                <div className="flex items-center gap-3.5">
                  <MapPin className="h-5 w-5 text-[#1A1510]" strokeWidth={1.7} />
                  <div>
                    <p className="text-sm font-medium text-[#1A1510]">
                      Profile &amp; Saved Addresses
                    </p>
                    <p className="text-xs text-[#6B655D]">
                      {hasSavedAddress
                        ? `${profile.city}, ${profile.state} – ${profile.pincode}`
                        : "Add your phone number and shipping address"}
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-[#9B9489]" />
              </button>

              <button
                type="button"
                onClick={() => setTab("settings")}
                className="flex w-full items-center justify-between px-5 py-4 text-left transition-colors hover:bg-[#FAF9F7]"
              >
                <div className="flex items-center gap-3.5">
                  <Settings className="h-5 w-5 text-[#1A1510]" strokeWidth={1.7} />
                  <div>
                    <p className="text-sm font-medium text-[#1A1510]">Settings &amp; Support</p>
                    <p className="text-xs text-[#6B655D]">Password, WhatsApp help and wholesale</p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-[#9B9489]" />
              </button>
            </div>

            {/* Subtle Shopping Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5E2DC] bg-white px-5 py-4">
              <div className="flex items-center gap-3">
                <ShoppingBag className="h-5 w-5 text-[#1A1510]" strokeWidth={1.7} />
                <p className="text-sm font-medium text-[#1A1510]">
                  {cartCount > 0
                    ? `You have ${cartCount} item(s) waiting in your bag`
                    : "Explore handcrafted Tamil Nadu clay pottery"}
                </p>
              </div>
              <Link
                href="/shop"
                className="inline-flex h-9 items-center rounded-lg bg-[#1A1510] px-4 text-xs font-medium text-white transition-colors hover:bg-[#332B23]"
              >
                Shop Now
              </Link>
            </div>
          </div>
        )}

        {/* Orders Tab */}
        {tab === "orders" && (
          <div className="rounded-xl border border-[#E5E2DC] bg-white px-6 py-14 text-center">
            <Package className="mx-auto h-8 w-8 text-[#9B9489]" strokeWidth={1.5} />
            <h2 className="mt-3 text-base font-semibold text-[#1A1510]">No orders yet</h2>
            <p className="mx-auto mt-1 max-w-sm text-sm text-[#6B655D]">
              When you place an order, its status, tracking details, and invoice will appear here.
            </p>
            <Link
              href="/shop"
              className="mt-5 inline-flex h-10 items-center rounded-lg bg-[#1A1510] px-5 text-xs font-medium text-white hover:bg-[#332B23]"
            >
              Start Shopping
            </Link>
          </div>
        )}

        {/* Wishlist Tab */}
        {tab === "wishlist" && (
          <div className="rounded-xl border border-[#E5E2DC] bg-white p-5">
            {savedProducts.length === 0 ? (
              <div className="py-10 text-center">
                <Heart className="mx-auto h-8 w-8 text-[#9B9489]" strokeWidth={1.5} />
                <h2 className="mt-3 text-base font-semibold text-[#1A1510]">
                  Your wishlist is empty
                </h2>
                <p className="mt-1 text-sm text-[#6B655D]">
                  Save items you like by tapping the heart icon in the shop.
                </p>
                <Link
                  href="/shop"
                  className="mt-5 inline-flex h-10 items-center rounded-lg bg-[#1A1510] px-5 text-xs font-medium text-white hover:bg-[#332B23]"
                >
                  Browse Shop
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-[#ECEAE4]">
                {savedProducts.map((product) => (
                  <div
                    key={product.id}
                    className="flex items-center gap-4 py-4 first:pt-0 last:pb-0"
                  >
                    <img
                      src={product.image}
                      alt={product.name.en}
                      className="h-20 w-16 shrink-0 rounded-lg bg-[#F6F5F2] object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-[#1A1510]">
                        {product.name.en}
                      </p>
                      <p className="mt-0.5 text-sm font-semibold tabular-nums text-[#1A1510]">
                        {formatInr(product.priceInr)}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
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
                        className="h-9 rounded-lg bg-[#1A1510] px-3.5 text-xs font-medium text-white hover:bg-[#332B23]"
                      >
                        Add
                      </button>
                      <button
                        type="button"
                        aria-label="Remove from wishlist"
                        onClick={() => toggleWishlist(product.id)}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E2DC] text-[#6B655D] hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Profile & Address Form */}
        {tab === "profile" && (
          <form
            onSubmit={handleSaveProfile}
            className="space-y-5 rounded-xl border border-[#E5E2DC] bg-white p-5 sm:p-6"
          >
            <div className="flex items-center justify-between border-b border-[#ECEAE4] pb-4">
              <div>
                <h2 className="text-base font-semibold text-[#1A1510]">
                  Profile &amp; Delivery Address
                </h2>
                <p className="text-xs text-[#6B655D]">
                  Used to pre-fill your checkout details automatically.
                </p>
              </div>
              {loadingProfile && <span className="text-xs text-[#6B655D]">Loading…</span>}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block space-y-1.5 text-xs font-medium text-[#4A443C]">
                Full Name *
                <input
                  required
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  placeholder="Enter your full name"
                  className={inputCls}
                />
              </label>
              <label className="block space-y-1.5 text-xs font-medium text-[#4A443C]">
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
              <label className="block space-y-1.5 text-xs font-medium text-[#4A443C] sm:col-span-2">
                Street Address *
                <input
                  required
                  value={profile.address}
                  onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                  placeholder="Door no, street name, locality"
                  className={inputCls}
                />
              </label>
              <label className="block space-y-1.5 text-xs font-medium text-[#4A443C]">
                City / District *
                <input
                  required
                  value={profile.city}
                  onChange={(e) => setProfile({ ...profile, city: e.target.value })}
                  placeholder="e.g. Villupuram"
                  className={inputCls}
                />
              </label>
              <label className="block space-y-1.5 text-xs font-medium text-[#4A443C]">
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
              <label className="block space-y-1.5 text-xs font-medium text-[#4A443C]">
                State
                <input
                  value={profile.state}
                  onChange={(e) => setProfile({ ...profile, state: e.target.value })}
                  placeholder="Tamil Nadu"
                  className={inputCls}
                />
              </label>
              <label className="block space-y-1.5 text-xs font-medium text-[#4A443C]">
                Landmark (optional)
                <input
                  value={profile.landmark}
                  onChange={(e) => setProfile({ ...profile, landmark: e.target.value })}
                  placeholder="Nearby landmark"
                  className={inputCls}
                />
              </label>
            </div>

            {profileMsg && (
              <p className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                {profileMsg}
              </p>
            )}
            {profileErr && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                {profileErr}
              </p>
            )}

            <div className="flex justify-end border-t border-[#ECEAE4] pt-4">
              <button
                type="submit"
                disabled={savingProfile}
                className="h-10 rounded-lg bg-[#1A1510] px-6 text-xs font-medium text-white transition-colors hover:bg-[#332B23] disabled:opacity-50"
              >
                {savingProfile ? "Saving…" : "Save Changes"}
              </button>
            </div>
          </form>
        )}

        {/* Settings & Support Tab */}
        {tab === "settings" && (
          <div className="space-y-4">
            <div className="overflow-hidden rounded-xl border border-[#E5E2DC] bg-white divide-y divide-[#ECEAE4]">
              <div className="flex items-center justify-between px-5 py-4">
                <div className="flex items-center gap-3.5">
                  <UserIcon className="h-5 w-5 text-[#1A1510]" strokeWidth={1.7} />
                  <div>
                    <p className="text-sm font-medium text-[#1A1510]">Email Address</p>
                    <p className="text-xs text-[#6B655D]">{user.email}</p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handlePasswordReset}
                className="flex w-full items-center justify-between px-5 py-4 text-left transition-colors hover:bg-[#FAF9F7]"
              >
                <div className="flex items-center gap-3.5">
                  <KeyRound className="h-5 w-5 text-[#1A1510]" strokeWidth={1.7} />
                  <div>
                    <p className="text-sm font-medium text-[#1A1510]">Reset Password</p>
                    <p className="text-xs text-[#6B655D]">Send a reset link to your email</p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-[#9B9489]" />
              </button>

              {resetMsg && (
                <p className="bg-[#FAF9F7] px-5 py-3 text-xs font-medium text-emerald-700">
                  {resetMsg}
                </p>
              )}

              <Link
                href="/wholesale"
                className="flex w-full items-center justify-between px-5 py-4 transition-colors hover:bg-[#FAF9F7]"
              >
                <div className="flex items-center gap-3.5">
                  <Warehouse className="h-5 w-5 text-[#1A1510]" strokeWidth={1.7} />
                  <div>
                    <p className="text-sm font-medium text-[#1A1510]">
                      Wholesale &amp; Bulk Orders
                    </p>
                    <p className="text-xs text-[#6B655D]">Request a custom trade quotation</p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-[#9B9489]" />
              </Link>

              <a
                href="https://wa.me/919791508658"
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-between px-5 py-4 transition-colors hover:bg-[#FAF9F7]"
              >
                <div className="flex items-center gap-3.5">
                  <MessageCircle className="h-5 w-5 text-[#25D366]" strokeWidth={1.8} />
                  <div>
                    <p className="text-sm font-medium text-[#1A1510]">WhatsApp Support</p>
                    <p className="text-xs text-[#6B655D]">+91 97915 08658</p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-[#9B9489]" />
              </a>
            </div>

            <button
              type="button"
              onClick={onSignOut}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#E5E2DC] bg-white text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
