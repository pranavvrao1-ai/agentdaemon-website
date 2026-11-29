"use client";

import { useState, useEffect, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, ShieldCheck } from "lucide-react";

type FounderForm = {
  name: string;
  email: string;
  password: string;
};

export default function AdminSetupPage() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [setupRequired, setSetupRequired] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [setupSecret, setSetupSecret] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const [founder1, setFounder1] = useState<FounderForm>({
    name: "Abhay Samuel H",
    email: "",
    password: "",
  });

  const [founder2, setFounder2] = useState<FounderForm>({
    name: "Pranav V Rao",
    email: "",
    password: "",
  });

  useEffect(() => {
    let active = true;
    async function checkSetupStatus() {
      try {
        const res = await fetch("/api/admin/setup");
        if (!res.ok) {
          if (active) {
            setError("Unable to verify setup status. Please check server configuration.");
            setChecking(false);
          }
          return;
        }
        const data = await res.json();
        if (active) {
          if (data.hasAdmins || data.configured === false) {
            setSetupRequired(false);
            if (data.hasAdmins) {
              router.replace("/admin/login");
            }
          } else {
            setSetupRequired(true);
          }
          setChecking(false);
        }
      } catch {
        if (active) {
          setError("Could not reach /api/admin/setup.");
          setChecking(false);
        }
      }
    }
    checkSetupStatus();
    return () => {
      active = false;
    };
  }, [router]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (
      !setupSecret.trim() ||
      !founder1.name.trim() ||
      !founder1.email.trim() ||
      founder1.password.length < 8 ||
      !founder2.name.trim() ||
      !founder2.email.trim() ||
      founder2.password.length < 8
    ) {
      setError(
        "Please enter the bootstrap secret and all fields for both founders. Passwords must be at least 8 characters.",
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          setupSecret: setupSecret.trim(),
          admins: [
            {
              name: founder1.name.trim(),
              email: founder1.email.trim(),
              password: founder1.password,
            },
            {
              name: founder2.name.trim(),
              email: founder2.email.trim(),
              password: founder2.password,
            },
          ],
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Failed to create admin accounts.");
        return;
      }

      setSuccess(true);
      setTimeout(() => {
        router.replace("/admin/login");
      }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Setup request failed.");
    } finally {
      setSubmitting(false);
    }
  }

  if (checking) {
    return (
      <div className="admin-login">
        <div className="admin-spinner" aria-label="Checking setup status" />
      </div>
    );
  }

  if (!setupRequired && !error && !success) {
    return (
      <div className="admin-login">
        <div className="admin-login__card">
          <div className="admin-login__logo">
            <ShieldCheck size={28} color="var(--gold)" aria-hidden="true" />
            <span className="admin-login__brand">AGENT DAEMON</span>
          </div>
          <h1 className="admin-login__title">Setup Complete</h1>
          <p className="admin-login__subtitle">
            Admin accounts already exist. Redirecting to login...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-setup">
      <div className="admin-setup__card">
        <div className="admin-login__logo">
          <img
            src="/images/crest.webp"
            alt="Agent Daemon"
            width={36}
            height={36}
          />
          <span className="admin-login__brand">AGENT DAEMON</span>
        </div>

        <h1 className="admin-login__title">Initial Admin Setup</h1>
        <p className="admin-login__subtitle">
          Create the two founder admin accounts to initialize the Support
          Dashboard. This page is disabled once accounts exist.
        </p>

        {error && (
          <div className="admin-login__error" role="alert">
            <AlertCircle size={16} aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="admin-setup__success" role="status">
            <CheckCircle2 size={16} aria-hidden="true" />
            <span>Admin accounts created! Redirecting to login...</span>
          </div>
        )}

        <form className="admin-login__form" onSubmit={handleSubmit}>
          <div className="admin-setup__section">
            <h2 className="admin-setup__section-title">Bootstrap Authorization</h2>
            <div className="admin-login__field">
              <label htmlFor="setup-secret" className="admin-login__label">
                Bootstrap Secret (ADMIN_SETUP_SECRET)
              </label>
              <input
                id="setup-secret"
                type="password"
                className="admin-login__input"
                placeholder="Enter server-configured bootstrap secret"
                value={setupSecret}
                onChange={(e) => setSetupSecret(e.target.value)}
                required
                autoComplete="off"
              />
            </div>
          </div>

          <div className="admin-setup__section">
            <h2 className="admin-setup__section-title">Admin 1 (CTO)</h2>
            <div className="admin-login__field">
              <label htmlFor="f1-name" className="admin-login__label">
                Name
              </label>
              <input
                id="f1-name"
                type="text"
                required
                value={founder1.name}
                onChange={(e) =>
                  setFounder1((prev) => ({ ...prev, name: e.target.value }))
                }
                className="admin-login__input"
                disabled={submitting || success}
              />
            </div>
            <div className="admin-login__field">
              <label htmlFor="f1-email" className="admin-login__label">
                Email
              </label>
              <input
                id="f1-email"
                type="email"
                required
                placeholder="abhay@agentdaemon.xyz"
                value={founder1.email}
                onChange={(e) =>
                  setFounder1((prev) => ({ ...prev, email: e.target.value }))
                }
                className="admin-login__input"
                disabled={submitting || success}
              />
            </div>
            <div className="admin-login__field">
              <label htmlFor="f1-password" className="admin-login__label">
                Password (min 8 chars)
              </label>
              <input
                id="f1-password"
                type="password"
                required
                minLength={8}
                placeholder="••••••••"
                value={founder1.password}
                onChange={(e) =>
                  setFounder1((prev) => ({ ...prev, password: e.target.value }))
                }
                className="admin-login__input"
                disabled={submitting || success}
              />
            </div>
          </div>

          <div className="admin-setup__section">
            <h2 className="admin-setup__section-title">
              Admin 2 (Systems Architect)
            </h2>
            <div className="admin-login__field">
              <label htmlFor="f2-name" className="admin-login__label">
                Name
              </label>
              <input
                id="f2-name"
                type="text"
                required
                value={founder2.name}
                onChange={(e) =>
                  setFounder2((prev) => ({ ...prev, name: e.target.value }))
                }
                className="admin-login__input"
                disabled={submitting || success}
              />
            </div>
            <div className="admin-login__field">
              <label htmlFor="f2-email" className="admin-login__label">
                Email
              </label>
              <input
                id="f2-email"
                type="email"
                required
                placeholder="pranav@agentdaemon.xyz"
                value={founder2.email}
                onChange={(e) =>
                  setFounder2((prev) => ({ ...prev, email: e.target.value }))
                }
                className="admin-login__input"
                disabled={submitting || success}
              />
            </div>
            <div className="admin-login__field">
              <label htmlFor="f2-password" className="admin-login__label">
                Password (min 8 chars)
              </label>
              <input
                id="f2-password"
                type="password"
                required
                minLength={8}
                placeholder="••••••••"
                value={founder2.password}
                onChange={(e) =>
                  setFounder2((prev) => ({ ...prev, password: e.target.value }))
                }
                className="admin-login__input"
                disabled={submitting || success}
              />
            </div>
          </div>

          <button
            type="submit"
            className="admin-login__submit"
            disabled={submitting || success}
          >
            {submitting ? "Creating Accounts..." : "Complete Setup"}
          </button>
        </form>
      </div>
    </div>
  );
}
