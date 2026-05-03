"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { ThemeToggle } from "@/components/theme-toggle";

type Mode = "login" | "register";

type AuthState = {
  fullName: string;
  email: string;
  password: string;
};

const initialState: AuthState = {
  fullName: "",
  email: "",
  password: "",
};

const productHighlights = [
  ["Dynamic routing", "Transit-aware trip flow with route assistance built in."],
  ["Scam intelligence", "Warnings stay attached to neighborhoods, not buried in blogs."],
  ["Trusted picks", "Hotels, guides, and local services stay visible while planning."],
];

export default function HomePage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("login");
  const [form, setForm] = useState<AuthState>(initialState);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/auth/session")
      .then(async (response) => {
        if (!response.ok) {
          return null;
        }

        return (await response.json()) as { user: { id: number } | null };
      })
      .then((payload) => {
        if (payload?.user) {
          router.replace("/dashboard");
        }
      })
      .catch(() => null);
  }, [router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(payload.error ?? "Authentication failed.");
      }

      router.push("/dashboard");
      router.refresh();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Authentication failed.");
    } finally {
      setLoading(false);
    }
  }

  function updateField(field: keyof AuthState, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  return (
    <main className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col gap-8 px-6 py-8 lg:grid lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:px-10">
        <section className="aurora-panel hero-grid relative overflow-hidden rounded-[36px] border border-[var(--line)] bg-[var(--panel)] p-8 shadow-[0_34px_120px_rgba(40,18,65,0.28)] lg:p-12">
          <div className="relative">
            <div className="inline-flex items-center gap-2 rounded-full border border-[rgba(255,255,255,0.16)] bg-white/40 px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-[var(--accent-deep)] backdrop-blur">
              SafeNav
              <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />
              AI Travel Planner
            </div>

            <div className="mt-8 max-w-4xl">
              <p className="font-[family-name:var(--font-display)] text-sm uppercase tracking-[0.34em] text-[var(--accent-deep)]">
                Plan Smarter. Travel Safer.
              </p>
              <h1 className="mt-5 max-w-4xl text-5xl font-semibold leading-[0.92] text-[var(--headline)] sm:text-6xl xl:text-7xl">
                Build a trip plan that knows where scams, transport risks, and safety gaps appear.
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-[var(--copy)]">
                SafeNav combines itinerary building with location-aware safety intelligence so travelers can
                sequence days, discover trusted services, and avoid common tourist traps before they happen.
              </p>
            </div>

            <div className="mt-10 flex flex-wrap gap-3">
              <div className="rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white shadow-[0_14px_30px_rgba(255,122,89,0.28)]">
                Safety-aware itineraries
              </div>
              <div className="rounded-full bg-[var(--accent-alt)] px-4 py-2 text-sm font-semibold text-[#042f2c] shadow-[0_14px_30px_rgba(14,183,164,0.22)]">
                Route guidance
              </div>
              <div className="rounded-full bg-[var(--accent-glow)] px-4 py-2 text-sm font-semibold text-[#4a2c02] shadow-[0_14px_30px_rgba(255,209,102,0.22)]">
                Destination intelligence
              </div>
            </div>

            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {productHighlights.map(([title, detail]) => (
                <article
                  key={title}
                  className="surface-card rounded-[26px] border border-[var(--line)] p-5 shadow-[0_16px_40px_rgba(32,18,57,0.08)] backdrop-blur"
                >
                  <div className="text-xs uppercase tracking-[0.26em] text-[var(--accent-deep)]">{title}</div>
                  <p className="mt-3 text-sm leading-6 text-[var(--copy)]">{detail}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="relative overflow-hidden rounded-[36px] border border-[var(--line)] bg-[var(--panel)] p-8 shadow-[0_30px_100px_rgba(33,16,62,0.24)] backdrop-blur lg:p-10">
          <div className="absolute inset-x-0 top-0 h-40 bg-[linear-gradient(135deg,rgba(255,122,89,0.18),transparent_40%,rgba(14,183,164,0.16))]" />
          <div className="flex items-center justify-between">
            <div className="relative z-10">
              <p className="font-[family-name:var(--font-display)] text-sm uppercase tracking-[0.3em] text-[var(--accent-deep)]">
                Launch Workspace
              </p>
              <h2 className="mt-2 text-3xl font-semibold text-[var(--headline)] sm:text-4xl">
                {mode === "login" ? "Sign in to your planner" : "Create your account"}
              </h2>
            </div>
            <div className="relative z-10 flex items-center gap-3">
              <div className="rounded-full bg-[var(--card)] px-3 py-2 text-xs text-[var(--muted)]">Adaptive routing</div>
              <ThemeToggle />
            </div>
          </div>

          <form className="relative z-10 mt-8 space-y-5" onSubmit={handleSubmit}>
            {mode === "register" ? (
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-[var(--copy)]">Full name</span>
                <input
                  className="auth-input"
                  value={form.fullName}
                  onChange={(event) => updateField("fullName", event.target.value)}
                  placeholder="Aarav Sharma"
                  required
                />
              </label>
            ) : null}

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-[var(--copy)]">Email</span>
              <input
                className="auth-input"
                type="email"
                value={form.email}
                onChange={(event) => updateField("email", event.target.value)}
                placeholder="traveler@example.com"
                required
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-[var(--copy)]">Password</span>
              <input
                className="auth-input"
                type="password"
                value={form.password}
                onChange={(event) => updateField("password", event.target.value)}
                minLength={6}
                placeholder="Minimum 6 characters"
                required
              />
            </label>

            {error ? (
              <div className="rounded-[20px] border border-[rgba(167,63,34,0.18)] bg-[rgba(255,235,228,0.92)] px-4 py-3 text-sm text-[var(--danger)]">
                {error}
              </div>
            ) : null}

            <button className="primary-button w-full" disabled={loading} type="submit">
              {loading ? "Please wait..." : mode === "login" ? "Enter SafeNav" : "Create account and continue"}
            </button>
          </form>

          <div className="relative z-10 mt-6 flex items-center justify-between text-sm text-[var(--muted)]">
            <button
              className="font-medium text-[var(--accent-deep)]"
              onClick={() => {
                setMode(mode === "login" ? "register" : "login");
                setError("");
              }}
              type="button"
            >
              {mode === "login" ? "Need an account?" : "Already have an account?"}
            </button>
            <span className="font-medium text-[var(--accent-alt-deep)]">Travel intelligence inside</span>
          </div>
        </section>
      </div>
    </main>
  );
}
