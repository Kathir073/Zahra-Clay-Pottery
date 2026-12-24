"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Eye, EyeOff, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setStatusMessage(
      "Firebase client SDK wiring is next. Once connected, signing in will unlock checkout — and show the Admin Dashboard exclusively for the verified owner account."
    );
  };

  return (
    <main className="flex min-h-[calc(100svh-4.5rem)] items-center justify-center bg-ivory px-4 py-14">
      <div className="w-full max-w-md rounded-sm border border-sand/70 bg-porcelain p-8 shadow-soft sm:p-10">
        <div className="flex flex-col items-center text-center">
          <img src="/branding/zahra-logo.png" alt="ZAHRA" className="h-14 w-auto object-contain" />
          <h1 className="mt-4 font-serif text-3xl font-medium text-earth">Sign In</h1>
          <p className="mt-2 text-xs leading-relaxed text-muted">
            Sign in to complete your order, track deliveries, and manage your saved pieces.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label
              htmlFor="login-email"
              className="block text-xs font-medium uppercase tracking-[0.16em] text-earth"
            >
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 w-full rounded-sm border border-sand bg-ivory/60 px-3.5 py-2.5 text-sm text-earth placeholder:text-muted/70 focus:border-clay focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-xs font-medium uppercase tracking-[0.16em] text-earth"
            >
              Password
            </label>
            <div className="relative mt-1.5">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-sm border border-sand bg-ivory/60 py-2.5 pl-3.5 pr-10 text-sm text-earth focus:border-clay focus:outline-none"
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-earth"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                setStatusMessage("Password reset emails will be enabled once Firebase is linked.")
              }
              className="text-xs text-muted underline-offset-2 hover:text-clay hover:underline"
            >
              Forgot password?
            </button>
          </div>

          {statusMessage && (
            <div
              role="status"
              className="rounded-sm border border-gold/50 bg-ivory px-3.5 py-3 text-xs leading-relaxed text-earth"
            >
              {statusMessage}
            </div>
          )}

          <Button type="submit" variant="primary" size="lg" className="w-full gap-2">
            <Lock className="h-3.5 w-3.5" />
            <span>Sign In</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={() =>
              setStatusMessage("Google Sign-In will activate once the Firebase web config is added.")
            }
            className="w-full"
          >
            Continue with Google
          </Button>
        </form>

        <div className="mt-6 border-t border-sand/60 pt-5 text-center text-xs text-muted">
          <Link href="/shop" className="font-medium text-clay hover:text-earth">
            &larr; Continue Shopping as Guest
          </Link>
        </div>
      </div>
    </main>
  );
}
