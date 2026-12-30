"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import { Eye, EyeOff, Lock, LogOut, ShieldCheck } from "lucide-react";
import { getApiBaseUrl } from "@/lib/api";
import { getFirebaseAuth, googleProvider, isFirebaseWebConfigured } from "@/lib/firebase";
import { Button } from "@/components/ui/button";

function getFriendlyAuthError(err: unknown, mode: "signin" | "signup"): string {
  const code =
    typeof err === "object" && err !== null && "code" in err
      ? String((err as { code?: unknown }).code)
      : "";

  switch (code) {
    case "auth/invalid-credential":
    case "auth/user-not-found":
    case "auth/wrong-password":
      return mode === "signin"
        ? "Account not found or wrong password. New here? Create an account first."
        : "Check your email and password and try again.";
    case "auth/email-already-in-use":
      return "Email already registered. Please sign in instead.";
    case "auth/weak-password":
      return "Password must be at least 6 characters.";
    case "auth/invalid-email":
      return "Enter a valid email address.";
    case "auth/too-many-requests":
      return "Too many attempts. Wait a minute and try again.";
    case "auth/network-request-failed":
      return "No connection. Check your internet and try again.";
    case "auth/popup-closed-by-user":
      return "Google sign-in cancelled.";
    case "auth/popup-blocked":
      return "Pop-up blocked. Allow pop-ups and try again.";
    case "auth/operation-not-allowed":
      return "This sign-in method is unavailable.";
    default:
      return "Sign-in failed. Please try again.";
  }
}

export default function LoginPage() {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isVerifiedAdmin, setIsVerifiedAdmin] = useState(false);
  const [videoEnded, setVideoEnded] = useState(false);

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) return;

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setIsVerifiedAdmin(false);
      if (!currentUser) return;

      try {
        const token = await currentUser.getIdToken();
        const res = await fetch(`${getApiBaseUrl()}/api/v1/admin/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setIsVerifiedAdmin(res.ok);
      } catch {
        setIsVerifiedAdmin(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);

    const auth = getFirebaseAuth();
    if (!auth) {
      setErrorMessage("Firebase web configuration is missing in this environment.");
      return;
    }

    setBusy(true);
    try {
      if (mode === "signin") {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      } else {
        await createUserWithEmailAndPassword(auth, email.trim(), password);
      }
    } catch (err: unknown) {
      setErrorMessage(getFriendlyAuthError(err, mode));
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMessage(null);
    setStatusMessage(null);

    const auth = getFirebaseAuth();
    if (!auth) {
      setErrorMessage("Firebase web configuration is missing in this environment.");
      return;
    }

    setBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: unknown) {
      setErrorMessage(getFriendlyAuthError(err, "signin"));
    } finally {
      setBusy(false);
    }
  };

  const handleForgotPassword = async () => {
    setErrorMessage(null);
    setStatusMessage(null);
    const auth = getFirebaseAuth();
    if (!auth) {
      setErrorMessage("Sign-in is temporarily unavailable. Please try again later.");
      return;
    }
    if (!email.trim()) {
      setErrorMessage("Please enter your email address first, then click 'Forgot password?'.");
      return;
    }
    setBusy(true);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setStatusMessage("Password reset link sent! Please check your inbox (and spam folder).");
    } catch (err: unknown) {
      setErrorMessage(getFriendlyAuthError(err, "signin"));
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    const auth = getFirebaseAuth();
    if (auth) await signOut(auth);
  };

  if (user) {
    return (
      <main className="relative flex min-h-[calc(100svh-4.5rem)] items-center justify-center overflow-hidden bg-[linear-gradient(135deg,#D8FF8A_0%,#FFE3B3_45%,#A8FFF0_100%)] px-4 py-14 pb-28">
        <div
          className="pointer-events-none absolute -left-24 top-8 h-80 w-80 rounded-full bg-[#BFFF00]/60 blur-[95px]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-24 bottom-8 h-80 w-80 rounded-full bg-[#00F5D4]/60 blur-[100px]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FF6700]/20 blur-[110px]"
          aria-hidden="true"
        />

        <div className="relative z-10 w-full max-w-md rounded-3xl border border-white/85 bg-white/80 p-8 text-center shadow-[0_28px_72px_rgba(20,16,12,0.14)] backdrop-blur-2xl sm:p-10">
          <img
            src="/branding/zahra-logo.png"
            alt="ZAHRA"
            className="mx-auto h-14 w-auto object-contain"
          />
          <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#BFFF00] px-3 py-1 font-sans text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#14100C] shadow-sm">
            Signed In
          </span>
          <h1 className="mt-3 font-serif text-3xl font-bold text-[#14100C] sm:text-4xl">
            Welcome Back
          </h1>
          <p className="mt-1.5 break-all font-sans text-sm font-semibold text-[#14100C]/65">
            {user.email}
          </p>

          <div className="mt-7 flex flex-col gap-2.5">
            {isVerifiedAdmin && (
              <Link
                href="/admin/dashboard"
                className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#14100C] px-6 font-sans text-xs font-extrabold uppercase tracking-[0.16em] text-white shadow-lg transition-all hover:bg-[#FF6700]"
              >
                <ShieldCheck className="h-4 w-4 text-[#BFFF00]" />
                <span>Open Admin Dashboard</span>
              </Link>
            )}

            <Link
              href="/shop"
              className={`flex h-12 w-full items-center justify-center rounded-full px-6 font-sans text-xs font-extrabold uppercase tracking-[0.16em] transition-all ${
                isVerifiedAdmin
                  ? "border border-[#14100C]/20 bg-white/90 text-[#14100C] shadow-sm hover:border-[#14100C] hover:bg-white"
                  : "bg-[#14100C] text-white shadow-lg hover:bg-[#FF6700]"
              }`}
            >
              Continue Shopping
            </Link>

            <button
              type="button"
              onClick={handleSignOut}
              className="mt-1 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full font-sans text-xs font-bold uppercase tracking-[0.16em] text-[#14100C]/70 transition-colors hover:bg-red-50 hover:text-red-600"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </main>
    );
  }

  const configured = isFirebaseWebConfigured();

  return (
    <main className="grid grid-cols-1 bg-ivory lg:h-[calc(100svh-4.5rem)] lg:grid-cols-[1.15fr_0.85fr] lg:overflow-hidden">
      {/* Cinematic clay logo formation panel — plays once and stays on final full logo */}
      <div className="relative h-56 w-full overflow-hidden bg-[#F9EBCD] sm:h-72 lg:h-full">
        <video
          src="/branding/zahra-logo-intro.mp4"
          autoPlay
          muted
          playsInline
          preload="auto"
          onEnded={() => setVideoEnded(true)}
          aria-label="ZAHRA clay logo formation animation"
          className={`h-full w-full object-contain transition-opacity duration-500 ${
            videoEnded ? "opacity-0" : "opacity-100"
          }`}
        />
        {videoEnded && (
          <img
            src="/branding/zahra-logo.png"
            alt="ZAHRA — Shaped by Earth. Crafted with Soul."
            className="absolute inset-0 h-full w-full object-contain p-6 sm:p-10"
          />
        )}
      </div>

      {/* Clean vibrant frosted-glass sign-in form panel — fits completely in one viewport */}
      <div className="relative flex items-center justify-center overflow-hidden bg-[linear-gradient(135deg,#D8FF8A_0%,#FFE3B3_45%,#A8FFF0_100%)] px-4 py-6 pb-28 sm:px-6 lg:h-full lg:overflow-y-auto lg:py-4 lg:pb-4">
        <div
          className="pointer-events-none absolute -left-20 top-6 h-72 w-72 rounded-full bg-[#BFFF00]/55 blur-[90px]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-20 bottom-6 h-72 w-72 rounded-full bg-[#00F5D4]/55 blur-[95px]"
          aria-hidden="true"
        />
        <div className="relative z-10 w-full max-w-sm rounded-3xl border border-white/85 bg-white/80 p-6 shadow-[0_24px_64px_rgba(20,16,12,0.14)] backdrop-blur-2xl sm:p-7">
          <div className="flex flex-col items-center text-center">
            <img
              src="/branding/zahra-logo.png"
              alt="ZAHRA"
              className="hidden h-10 w-auto object-contain sm:h-11 lg:block"
            />
            <h1 className="font-serif text-3xl font-bold text-[#14100C] lg:mt-2.5">
              {mode === "signin" ? "Sign In" : "Create Account"}
            </h1>
            <p className="mt-1 font-sans text-xs font-medium leading-snug text-[#14100C]/65">
              Sign in to complete your order and manage your saved pieces.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
            <div>
              <label
                htmlFor="login-email"
                className="block font-sans text-[11px] font-bold uppercase tracking-[0.14em] text-[#14100C]/80"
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
                className="mt-1.5 h-11 w-full rounded-xl border border-[#14100C]/15 bg-white/90 px-3.5 text-sm font-medium text-[#14100C] placeholder:text-[#14100C]/40 focus:border-[#14100C] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block font-sans text-[11px] font-bold uppercase tracking-[0.14em] text-[#14100C]/80"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  autoComplete={mode === "signin" ? "current-password" : "new-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[#14100C]/15 bg-white/90 pl-3.5 pr-10 text-sm font-medium text-[#14100C] focus:border-[#14100C] focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#14100C]/55 hover:text-[#14100C]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {mode === "signin" && (
              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleForgotPassword}
                  className="text-xs text-muted underline-offset-2 hover:text-clay hover:underline"
                >
                  Forgot password?
                </button>
              </div>
            )}

            {!configured && (
              <div
                role="status"
                className="rounded-sm border border-gold/50 bg-ivory px-3.5 py-3 text-xs leading-relaxed text-earth"
              >
                Add <code>NEXT_PUBLIC_FIREBASE_*</code> variables to activate live sign-in.
              </div>
            )}

            {errorMessage && (
              <div
                role="alert"
                className="rounded-sm border border-error/40 bg-error/5 px-3.5 py-3 text-xs text-error"
              >
                {errorMessage}
              </div>
            )}

            {statusMessage && (
              <div
                role="status"
                className="rounded-sm border border-gold/50 bg-ivory px-3.5 py-3 text-xs text-earth"
              >
                {statusMessage}
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={busy}
              className="h-11 w-full gap-2 rounded-full bg-[#14100C] font-sans text-xs font-extrabold uppercase tracking-[0.16em] text-white shadow-md transition-colors hover:bg-[#FF6700]"
            >
              <Lock className="h-3.5 w-3.5 text-[#BFFF00]" />
              <span>{mode === "signin" ? "Sign In" : "Create Account"}</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              size="md"
              disabled={busy}
              onClick={handleGoogleSignIn}
              className="h-11 w-full rounded-full border-[#14100C]/20 bg-white/90 font-sans text-xs font-bold text-[#14100C] shadow-sm hover:border-[#14100C] hover:bg-white"
            >
              Continue with Google
            </Button>
          </form>

          <div className="mt-6 space-y-2 border-t border-sand/60 pt-5 text-center text-xs text-muted">
            <button
              type="button"
              onClick={() => {
                setMode((m) => (m === "signin" ? "signup" : "signin"));
                setErrorMessage(null);
                setStatusMessage(null);
              }}
              className="font-medium text-earth hover:text-clay"
            >
              {mode === "signin"
                ? "New to ZAHRA? Create an account"
                : "Already have an account? Sign in"}
            </button>
            <div>
              <Link href="/shop" className="text-clay hover:text-earth">
                &larr; Continue Shopping as Guest
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
