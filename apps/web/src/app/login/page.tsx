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
        ? "We couldn't sign you in with those details. If you're new to ZAHRA, please click 'Create an account' below to register first — or try 'Continue with Google' or 'Forgot password?'."
        : "Please check your email and password and try again.";
    case "auth/email-already-in-use":
      return "An account with this email already exists. Please switch to 'Sign In' instead (or click 'Forgot password?' if needed).";
    case "auth/weak-password":
      return "Please choose a stronger password with at least 6 characters.";
    case "auth/invalid-email":
      return "Please enter a valid email address (for example, name@example.com).";
    case "auth/too-many-requests":
      return "Too many attempts right now. Please wait a few minutes and try again, or reset your password.";
    case "auth/network-request-failed":
      return "Unable to connect right now. Please check your internet connection and try again.";
    case "auth/popup-closed-by-user":
      return "Google sign-in was cancelled. Click 'Continue with Google' whenever you're ready.";
    case "auth/popup-blocked":
      return "Your browser blocked the Google sign-in window. Please allow pop-ups for this site and try again.";
    case "auth/operation-not-allowed":
      return "This sign-in method is currently unavailable. Please try another option.";
    default:
      return "Something went wrong while signing in. Please try again in a moment.";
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
      <main className="flex min-h-[calc(100svh-4.5rem)] items-center justify-center bg-ivory px-4 py-14">
        <div className="w-full max-w-md rounded-sm border border-sand/70 bg-porcelain p-8 text-center shadow-soft sm:p-10">
          <img
            src="/branding/zahra-logo.png"
            alt="ZAHRA"
            className="mx-auto h-14 w-auto object-contain"
          />
          <h1 className="mt-4 font-serif text-3xl font-medium text-earth">Welcome Back</h1>
          <p className="mt-2 text-sm text-muted">{user.email}</p>

          <div className="mt-8 flex flex-col gap-3">
            {isVerifiedAdmin && (
              <Link href="/admin/dashboard">
                <Button variant="primary" size="lg" className="w-full gap-2">
                  <ShieldCheck className="h-4 w-4" />
                  <span>Open Admin Dashboard</span>
                </Button>
              </Link>
            )}

            <Link href="/shop">
              <Button
                variant={isVerifiedAdmin ? "outline" : "primary"}
                size="lg"
                className="w-full"
              >
                Continue Shopping
              </Button>
            </Link>

            <Button variant="ghost" size="sm" onClick={handleSignOut} className="w-full gap-2">
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </Button>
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

      {/* Clean porcelain sign-in form panel — fits completely in one viewport */}
      <div className="flex items-center justify-center bg-ivory px-4 py-6 pb-24 sm:px-6 lg:h-full lg:overflow-y-auto lg:py-4 lg:pb-4">
        <div className="w-full max-w-sm rounded-sm border border-sand/70 bg-porcelain p-6 shadow-soft sm:p-7">
          <div className="flex flex-col items-center text-center">
            <img
              src="/branding/zahra-logo.png"
              alt="ZAHRA"
              className="hidden h-10 w-auto object-contain sm:h-11 lg:block"
            />
            <h1 className="font-serif text-2xl font-medium text-earth sm:text-3xl lg:mt-2.5">
              {mode === "signin" ? "Sign In" : "Create Account"}
            </h1>
            <p className="mt-1 text-xs leading-snug text-muted">
              Sign in to complete your order and manage your saved pieces.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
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
                  minLength={6}
                  autoComplete={mode === "signin" ? "current-password" : "new-password"}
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
              className="w-full gap-2"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>{mode === "signin" ? "Sign In" : "Create Account"}</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              size="md"
              disabled={busy}
              onClick={handleGoogleSignIn}
              className="w-full"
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
