"use client";

import { useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, Loader2, MapPin } from "lucide-react";
import { type User } from "firebase/auth";
import { getApiBaseUrl } from "@/lib/api";
import { Button } from "@/components/ui/button";

export interface DeliveryDetails {
  name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  landmark: string;
}

const INDIAN_STATES = [
  "Tamil Nadu",
  "Kerala",
  "Karnataka",
  "Andhra Pradesh",
  "Telangana",
  "Maharashtra",
  "Gujarat",
  "Delhi",
  "Uttar Pradesh",
  "West Bengal",
  "Rajasthan",
  "Madhya Pradesh",
  "Punjab",
  "Haryana",
  "Bihar",
  "Odisha",
  "Assam",
  "Goa",
  "Puducherry",
];

const PHONE_RE = /^[6-9]\d{9}$/;
const PINCODE_RE = /^[1-9]\d{5}$/;
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

function normalizePhone(raw: string): string {
  let digits = raw.replace(/\D+/g, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  return digits;
}

function validate(d: DeliveryDetails): Partial<Record<keyof DeliveryDetails, string>> {
  const errs: Partial<Record<keyof DeliveryDetails, string>> = {};
  if (d.name.trim().length < 2) errs.name = "Enter your full name.";
  if (!PHONE_RE.test(normalizePhone(d.phone))) errs.phone = "Enter a valid 10-digit mobile number.";
  if (!EMAIL_RE.test(d.email.trim())) errs.email = "Enter a valid email address.";
  if (d.address.trim().length < 10) errs.address = "Enter your complete street address.";
  if (d.city.trim().length < 2) errs.city = "Enter your city or district.";
  if (!PINCODE_RE.test(d.pincode.replace(/\D+/g, "")))
    errs.pincode = "Enter a valid 6-digit PIN code.";
  return errs;
}

interface DeliveryDetailsFormProps {
  user: User;
  submitLabel?: string;
  onSaved?: (details: DeliveryDetails) => void;
}

export function DeliveryDetailsForm({
  user,
  submitLabel = "Save Delivery Details",
  onSaved,
}: DeliveryDetailsFormProps) {
  const [form, setForm] = useState<DeliveryDetails>({
    name: user.displayName || "",
    phone: "",
    email: user.email || "",
    address: "",
    city: "",
    state: "Tamil Nadu",
    pincode: "",
    landmark: "",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof DeliveryDetails, string>>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const token = await user.getIdToken();
        const res = await fetch(`${getApiBaseUrl()}/api/v1/profile/delivery`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok && active) {
          const data = await res.json();
          const d = data.delivery || {};
          setForm({
            name: d.name || user.displayName || "",
            phone: d.phone || "",
            email: d.email || user.email || "",
            address: d.address || "",
            city: d.city || "",
            state: d.state || "Tamil Nadu",
            pincode: d.pincode || "",
            landmark: d.landmark || "",
          });
        }
      } catch {
        // Keep Firebase defaults if API is unreachable
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [user]);

  const update = (key: keyof DeliveryDetails, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
    setSavedMsg(null);
    setApiError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const nextErrors = validate(form);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSaving(true);
    setApiError(null);
    setSavedMsg(null);
    try {
      const token = await user.getIdToken();
      const payload = {
        ...form,
        phone: normalizePhone(form.phone),
        pincode: form.pincode.replace(/\D+/g, ""),
      };
      const res = await fetch(`${getApiBaseUrl()}/api/v1/profile/delivery`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (json?.error?.fields) setErrors(json.error.fields);
        setApiError(json?.error?.message || "Could not save delivery details. Try again.");
        return;
      }
      setSavedMsg("Delivery details saved.");
      onSaved?.(payload);
    } catch {
      setApiError("Network error. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center border border-border bg-porcelain p-10 text-sm text-muted">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        Loading your delivery details…
      </div>
    );
  }

  const inputCls = (hasErr?: string) =>
    `min-h-[44px] w-full border bg-ivory px-3.5 py-2.5 text-sm text-earth outline-none transition-colors ${
      hasErr ? "border-red-600 focus:border-red-700" : "border-border focus:border-clay"
    }`;

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 border border-border bg-porcelain p-5 sm:p-6"
    >
      <div className="flex items-center gap-2 border-b border-border/70 pb-3">
        <MapPin className="h-4 w-4 text-clay" />
        <h2 className="font-serif text-xl text-earth">Delivery Details</h2>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1">
          <label className="block text-xs font-medium uppercase tracking-wider text-muted">
            Full Name <span className="text-red-700">*</span>
          </label>
          <input
            type="text"
            autoComplete="name"
            placeholder="Your full name"
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            className={inputCls(errors.name)}
          />
          {errors.name && <p className="text-xs text-red-700">{errors.name}</p>}
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-medium uppercase tracking-wider text-muted">
            Mobile Number <span className="text-red-700">*</span>
          </label>
          <input
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            maxLength={13}
            placeholder="10-digit mobile number"
            value={form.phone}
            onChange={(e) => update("phone", e.target.value)}
            className={inputCls(errors.phone)}
          />
          {errors.phone && <p className="text-xs text-red-700">{errors.phone}</p>}
        </div>
      </div>

      <div className="space-y-1">
        <label className="block text-xs font-medium uppercase tracking-wider text-muted">
          Email Address <span className="text-red-700">*</span>
        </label>
        <input
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={form.email}
          onChange={(e) => update("email", e.target.value)}
          className={inputCls(errors.email)}
        />
        {errors.email && <p className="text-xs text-red-700">{errors.email}</p>}
      </div>

      <div className="space-y-1">
        <label className="block text-xs font-medium uppercase tracking-wider text-muted">
          Delivery Address <span className="text-red-700">*</span>
        </label>
        <textarea
          rows={2}
          autoComplete="street-address"
          placeholder="House / Flat No., Street, Area"
          value={form.address}
          onChange={(e) => update("address", e.target.value)}
          className={inputCls(errors.address)}
        />
        {errors.address && <p className="text-xs text-red-700">{errors.address}</p>}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1">
          <label className="block text-xs font-medium uppercase tracking-wider text-muted">
            City / District <span className="text-red-700">*</span>
          </label>
          <input
            type="text"
            autoComplete="address-level2"
            placeholder="City"
            value={form.city}
            onChange={(e) => update("city", e.target.value)}
            className={inputCls(errors.city)}
          />
          {errors.city && <p className="text-xs text-red-700">{errors.city}</p>}
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-medium uppercase tracking-wider text-muted">
            State <span className="text-red-700">*</span>
          </label>
          <select
            value={form.state}
            onChange={(e) => update("state", e.target.value)}
            className={inputCls()}
          >
            {INDIAN_STATES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-medium uppercase tracking-wider text-muted">
            PIN Code <span className="text-red-700">*</span>
          </label>
          <input
            type="text"
            inputMode="numeric"
            autoComplete="postal-code"
            maxLength={6}
            placeholder="6-digit PIN"
            value={form.pincode}
            onChange={(e) => update("pincode", e.target.value.replace(/\D+/g, "").slice(0, 6))}
            className={inputCls(errors.pincode)}
          />
          {errors.pincode && <p className="text-xs text-red-700">{errors.pincode}</p>}
        </div>
      </div>

      <div className="space-y-1">
        <label className="block text-xs font-medium uppercase tracking-wider text-muted">
          Landmark <span className="text-[10px] font-normal normal-case">(optional)</span>
        </label>
        <input
          type="text"
          placeholder="Near temple, school, or main road"
          value={form.landmark}
          onChange={(e) => update("landmark", e.target.value)}
          className={inputCls()}
        />
      </div>

      {apiError && (
        <div className="border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          {apiError}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <Button type="submit" disabled={saving} className="min-h-[44px] px-6">
          {saving ? "Saving…" : submitLabel}
        </Button>
        {savedMsg && (
          <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-700">
            <CheckCircle2 className="h-4 w-4" />
            {savedMsg}
          </span>
        )}
      </div>
    </form>
  );
}
