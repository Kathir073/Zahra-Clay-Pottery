"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { getFirebaseAuth } from "@/lib/firebase";
import { formatInr } from "@/lib/catalogue";
import { useCartStore } from "@/stores/cart-store";
import {
  DeliveryDetailsForm,
  type DeliveryDetails,
} from "@/components/checkout/delivery-details-form";

export default function CheckoutPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);
  const [readyDetails, setReadyDetails] = useState<DeliveryDetails | null>(null);
  const items = useCartStore((s) => s.items);
  const subtotal = items.reduce((sum, i) => sum + i.priceInr * i.quantity, 0);

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) {
      setChecking(false);
      return;
    }
    const unsub = onAuthStateChanged(auth, (current) => {
      if (!current) {
        router.replace("/login?next=/checkout");
        return;
      }
      setUser(current);
      setChecking(false);
    });
    return () => unsub();
  }, [router]);

  if (checking || !user) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-ivory text-sm text-muted">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        Preparing checkout…
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-ivory px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-muted hover:text-earth"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Shop
        </Link>

        <div>
          <h1 className="font-serif text-3xl text-earth sm:text-4xl">Checkout</h1>
          <p className="mt-1 text-sm text-muted">
            Enter your mobile number and delivery address with PIN code to continue.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          <DeliveryDetailsForm
            user={user}
            submitLabel="Save & Confirm Address"
            onSaved={(d) => setReadyDetails(d)}
          />

          <aside className="h-fit space-y-4 border border-border bg-porcelain p-5">
            <h2 className="border-b border-border/70 pb-3 font-serif text-xl text-earth">
              Order Summary
            </h2>
            {items.length === 0 ? (
              <p className="text-sm text-muted">Your bag is empty.</p>
            ) : (
              <ul className="divide-y divide-border/50 text-sm">
                {items.map((item) => (
                  <li key={item.productId} className="flex justify-between py-2.5">
                    <span className="pr-3 text-earth">
                      {item.name} &times; {item.quantity}
                    </span>
                    <span className="font-medium text-earth">
                      {formatInr(item.priceInr * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <div className="flex items-center justify-between border-t border-border pt-3">
              <span className="text-sm text-muted">Subtotal</span>
              <span className="font-serif text-2xl font-semibold text-earth">
                {formatInr(subtotal)}
              </span>
            </div>
            {readyDetails && (
              <div className="border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
                Delivering to <strong>{readyDetails.name}</strong>, {readyDetails.city} –{" "}
                {readyDetails.pincode} ({readyDetails.phone}).
              </div>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}
