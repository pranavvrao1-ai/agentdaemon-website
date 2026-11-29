"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { useAdminAuth } from "@/hooks/useAdminAuth";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, loading, isAdmin, configured, signOut } = useAdminAuth();

  useEffect(() => {
    if (!loading && configured && !user) {
      router.replace("/admin/login");
    }
  }, [loading, configured, user, router]);

  if (!configured) {
    return (
      <div className="admin-guard-center">
        <div className="admin-login__card">
          <ShieldAlert
            size={32}
            color="var(--gold)"
            style={{ margin: "0 auto 1rem" }}
            aria-hidden="true"
          />
          <h1 className="admin-login__title">Supabase Not Configured</h1>
          <p className="admin-login__subtitle" style={{ marginTop: "0.75rem" }}>
            Set <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
            <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in your environment to
            enable the Admin Support Dashboard.
          </p>
          <div style={{ marginTop: "1.5rem" }}>
            <Link href="/" className="admin-btn admin-btn--secondary">
              Return Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (loading || !user) {
    return (
      <div className="admin-guard-center">
        <div className="admin-spinner" aria-label="Checking authentication" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="admin-guard-center">
        <div className="admin-login__card">
          <ShieldAlert
            size={32}
            color="var(--crimson)"
            style={{ margin: "0 auto 1rem" }}
            aria-hidden="true"
          />
          <h1 className="admin-login__title">Access Denied</h1>
          <p className="admin-login__subtitle" style={{ marginTop: "0.75rem" }}>
            Your account does not have administrator privileges.
          </p>
          <div style={{ marginTop: "1.5rem", display: "flex", gap: "0.75rem", justifyContent: "center" }}>
            <button
              type="button"
              className="admin-btn admin-btn--secondary"
              onClick={() => signOut().then(() => router.replace("/admin/login"))}
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
