"use client";

import { useState, useEffect, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AlertCircle, Lock, Mail } from "lucide-react";
import { useAdminAuth } from "@/hooks/useAdminAuth";

export default function AdminLoginPage() {
  const router = useRouter();
  const { user, isAdmin, loading: authLoading, signIn } = useAdminAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const supabaseConfigured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );

  useEffect(() => {
    if (!authLoading && user && isAdmin) {
      router.replace("/admin");
    }
  }, [authLoading, user, isAdmin, router]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError("Please enter both email and password.");
      return;
    }

    if (!supabaseConfigured) {
      setError(
        "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
      );
      return;
    }

    setSubmitting(true);
    try {
      const result = await signIn(email.trim(), password);
      if (result?.error) {
        setError(result.error);
        return;
      }
      router.replace("/admin");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to sign in. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="admin-login">
      <div className="admin-login__card">
        <div className="admin-login__logo">
          <img
            src="/images/crest.webp"
            alt="Agent Daemon"
            width={40}
            height={40}
          />
          <span className="admin-login__brand">AGENT DAEMON</span>
        </div>

        <h1 className="admin-login__title">Support Dashboard</h1>
        <p className="admin-login__subtitle">
          Sign in to manage live conversations and support settings.
        </p>

        {!supabaseConfigured && (
          <div className="admin-login__error" role="alert">
            <AlertCircle size={16} aria-hidden="true" />
            <span>
              Supabase environment variables are not configured. Admin login is
              unavailable.
            </span>
          </div>
        )}

        {error && (
          <div className="admin-login__error" role="alert">
            <AlertCircle size={16} aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <form className="admin-login__form" onSubmit={handleSubmit} noValidate>
          <div className="admin-login__field">
            <label htmlFor="admin-email" className="admin-login__label">
              Email
            </label>
            <div className="admin-login__input-wrap">
              <Mail size={16} className="admin-login__input-icon" aria-hidden="true" />
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                required
                placeholder="you@agentdaemon.xyz"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="admin-login__input"
                disabled={submitting}
              />
            </div>
          </div>

          <div className="admin-login__field">
            <label htmlFor="admin-password" className="admin-login__label">
              Password
            </label>
            <div className="admin-login__input-wrap">
              <Lock size={16} className="admin-login__input-icon" aria-hidden="true" />
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="admin-login__input"
                disabled={submitting}
              />
            </div>
          </div>

          <button
            type="submit"
            className="admin-login__submit"
            disabled={submitting || !supabaseConfigured}
          >
            {submitting ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="admin-login__footer">
          <Link href="/" className="admin-login__back">
            Back to agentdaemon.xyz
          </Link>
        </div>
      </div>
    </div>
  );
}
