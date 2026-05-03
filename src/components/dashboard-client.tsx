"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useMemo, useState } from "react";
import type { DashboardPayload } from "@/lib/auth";
import { RouteAssistantMap } from "@/components/route-assistant-map";
import { ThemeToggle } from "@/components/theme-toggle";

type TripForm = {
  destination: string;
  durationDays: string;
  interests: string;
  budget: string;
};

const initialTripForm: TripForm = {
  destination: "",
  durationDays: "3",
  interests: "food, culture, neighborhoods",
  budget: "mid-range",
};

export function DashboardClient() {
  const router = useRouter();
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [form, setForm] = useState(initialTripForm);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    refreshDashboard();
  }, []);

  const groupedStops = useMemo(() => {
    if (!data) {
      return {};
    }

    return data.itinerary.reduce<Record<number, typeof data.itinerary>>((accumulator, stop) => {
      accumulator[stop.dayNumber] = accumulator[stop.dayNumber] ?? [];
      accumulator[stop.dayNumber].push(stop);
      return accumulator;
    }, {});
  }, [data]);

  async function refreshDashboard() {
    setLoading(true);

    try {
      const response = await fetch("/api/dashboard", { cache: "no-store" });
      if (response.status === 401) {
        router.replace("/");
        return;
      }

      const payload = (await response.json()) as DashboardPayload | { error?: string };
      if (!response.ok || !("user" in payload)) {
        throw new Error("Could not load dashboard.");
      }

      setData(payload);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not load dashboard.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateTrip(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setMessage("");

    try {
      const response = await fetch("/api/trips", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destination: form.destination,
          durationDays: Number(form.durationDays),
          interests: form.interests,
          budget: form.budget,
        }),
      });

      const payload = (await response.json()) as { error?: string };
      if (!response.ok) {
        throw new Error(payload.error ?? "Could not create trip.");
      }

      const destination = form.destination;
      await refreshDashboard();
      setForm(initialTripForm);
      setMessage(`Itinerary generated for ${destination}.`);
    } catch (submitError) {
      setMessage(submitError instanceof Error ? submitError.message : "Could not create trip.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  if (loading && !data) {
    return (
      <main className="min-h-screen px-5 py-6 text-[var(--ink)] sm:px-8 lg:px-10">
        <div className="mx-auto max-w-4xl rounded-[30px] border border-[var(--line)] bg-[var(--panel)] p-10">
          <div className="text-sm uppercase tracking-[0.24em] text-[var(--muted)]">SafeNav</div>
          <h1 className="mt-3 text-4xl font-semibold text-[var(--headline)]">Loading your dashboard...</h1>
          <p className="mt-4 text-base leading-7 text-[var(--copy)]">
            Pulling your saved itineraries, safety alerts, and trusted recommendations.
          </p>
        </div>
      </main>
    );
  }

  if (!data) {
    return (
      <main className="min-h-screen px-5 py-6 text-[var(--ink)] sm:px-8 lg:px-10">
        <div className="mx-auto max-w-4xl rounded-[30px] border border-[var(--line)] bg-[var(--panel)] p-10">
          <h1 className="text-3xl font-semibold text-[var(--headline)]">Dashboard unavailable</h1>
          <p className="mt-4 text-base leading-7 text-[var(--copy)]">{message || "Please try again."}</p>
          <div className="mt-6">
            <button className="secondary-button" onClick={() => router.push("/")} type="button">
              Back to login
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen px-5 py-6 text-[var(--ink)] sm:px-8 lg:px-10">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="grid gap-4 rounded-[30px] border border-[var(--line)] bg-[var(--panel)] p-6 shadow-[0_22px_80px_rgba(13,31,46,0.12)] lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <div className="text-sm uppercase tracking-[0.28em] text-[var(--accent-deep)]">Traveler cockpit</div>
            <h1 className="mt-3 text-4xl font-semibold text-[var(--headline)] sm:text-5xl">
              Welcome back, {data.user.fullName.split(" ")[0]}.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-[var(--copy)]">
              This workspace keeps trip design, scam warnings, and trusted travel services in one place so you
              can move from idea to ready-to-book plan without switching tools.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-[1fr_1fr_1fr_1fr_auto]">
            {[
              ["Trips planned", String(data.stats.tripsPlanned)],
              ["Safety alerts", String(data.stats.safetyAlerts)],
              ["Trusted picks", String(data.stats.trustedServices)],
              ["Next focus", data.stats.nextDestination],
            ].map(([label, value]) => (
              <article key={label} className="surface-card rounded-[24px] p-5">
                <div className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">{label}</div>
                <div className="mt-3 text-3xl font-semibold text-[var(--headline)]">{value}</div>
              </article>
            ))}
            <article className="surface-card rounded-[24px] p-5 flex flex-col justify-center items-center bg-[var(--accent)] text-[var(--panel)]">
              <div className="text-xs uppercase tracking-[0.2em] opacity-80 text-black">Upgrade</div>
              <button 
                onClick={async () => {
                  const res = await fetch("/api/checkout", { method: "POST" });
                  const { url } = await res.json();
                  window.location.href = url;
                }}
                className="mt-2 rounded-full bg-black text-white px-5 py-2 font-medium text-sm hover:scale-105 transition-transform shadow-lg"
              >
                SafeNav+
              </button>
            </article>
          </div>
        </header>

        <section className="flex items-center justify-between gap-4 rounded-[26px] border border-[var(--line)] bg-[var(--panel)] px-6 py-4">
          <div>
            <div className="text-xs uppercase tracking-[0.24em] text-[var(--muted)]">Workspace controls</div>
            <div className="mt-2 text-sm text-[var(--copy)]">Switch theme or sign out without leaving the planner.</div>
          </div>
          <div className="flex gap-3">
            <ThemeToggle />
            <button className="secondary-button" onClick={handleLogout} type="button">
              Log out
            </button>
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-[0.92fr_1.08fr]">
          <div className="space-y-6">
            <article className="rounded-[28px] border border-[var(--line)] bg-[var(--panel)] p-6">
              <div>
                <div className="text-xs uppercase tracking-[0.24em] text-[var(--muted)]">Generate itinerary</div>
                <h2 className="mt-2 text-2xl font-semibold text-[var(--headline)]">Create a new trip</h2>
              </div>

              <form className="mt-6 grid gap-4" onSubmit={handleCreateTrip}>
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-[var(--copy)]">Destination</span>
                  <input
                    className="auth-input"
                    value={form.destination}
                    onChange={(event) => setForm((current) => ({ ...current, destination: event.target.value }))}
                    placeholder="Seoul"
                    required
                  />
                </label>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-2 block text-sm font-medium text-[var(--copy)]">Days</span>
                    <input
                      className="auth-input"
                      type="number"
                      min={1}
                      max={10}
                      value={form.durationDays}
                      onChange={(event) => setForm((current) => ({ ...current, durationDays: event.target.value }))}
                      required
                    />
                  </label>

                  <label className="block">
                    <span className="mb-2 block text-sm font-medium text-[var(--copy)]">Budget</span>
                    <select
                      className="auth-input"
                      value={form.budget}
                      onChange={(event) => setForm((current) => ({ ...current, budget: event.target.value }))}
                    >
                      <option value="budget">Budget</option>
                      <option value="mid-range">Mid-range</option>
                      <option value="premium">Premium</option>
                    </select>
                  </label>
                </div>

                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-[var(--copy)]">Interests</span>
                  <textarea
                    className="auth-input min-h-28 resize-y"
                    value={form.interests}
                    onChange={(event) => setForm((current) => ({ ...current, interests: event.target.value }))}
                    placeholder="street food, architecture, museums, markets"
                    required
                  />
                </label>

                <button className="primary-button" disabled={submitting} type="submit">
                  {submitting ? "Building itinerary..." : "Generate trip plan"}
                </button>
              </form>

              {message ? (
                <div className="surface-card-strong mt-4 rounded-[20px] px-4 py-3 text-sm text-[var(--copy)]">
                  {message}
                </div>
              ) : null}
            </article>

            <article className="rounded-[28px] border border-[var(--line)] bg-[var(--panel)] p-6">
              <div className="text-xs uppercase tracking-[0.24em] text-[var(--muted)]">Safety briefing</div>
              <h2 className="mt-2 text-2xl font-semibold text-[var(--headline)]">Live risk signals</h2>
              <div className="mt-5 space-y-3">
                {data.alerts.length ? (
                  data.alerts.map((alert) => (
                    <div key={alert.id} className="surface-card rounded-[22px] p-4">
                      <div className="flex items-center justify-between gap-3">
                        <div className="font-semibold text-[var(--headline)]">{alert.title}</div>
                        <div className="rounded-full bg-[rgba(239,159,72,0.16)] px-3 py-1 text-xs uppercase tracking-[0.2em] text-[var(--accent-deep)]">
                          {alert.severity}
                        </div>
                      </div>
                      <p className="mt-2 text-sm leading-6 text-[var(--copy)]">{alert.details}</p>
                      <div className="mt-3 text-xs uppercase tracking-[0.22em] text-[var(--muted)]">{alert.city}</div>
                    </div>
                  ))
                ) : (
                  <div className="surface-card rounded-[22px] p-4 text-sm text-[var(--copy)]">
                    Create a trip to load destination-specific alerts.
                  </div>
                )}
              </div>
            </article>

            <article className="rounded-[28px] border border-[var(--line)] bg-[var(--panel)] p-6">
              <div className="text-xs uppercase tracking-[0.24em] text-[var(--muted)]">Trusted network</div>
              <h2 className="mt-2 text-2xl font-semibold text-[var(--headline)]">Verified recommendations</h2>
              <div className="mt-5 grid gap-3">
                {data.services.map((service) => (
                  <div key={service.id} className="surface-card rounded-[22px] p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="font-semibold text-[var(--headline)]">{service.name}</div>
                      <div className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">{service.category}</div>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-[var(--copy)]">{service.notes}</p>
                    <div className="mt-3 text-xs uppercase tracking-[0.22em] text-[var(--accent-deep)]">{service.city}</div>
                  </div>
                ))}
              </div>
            </article>
          </div>

          <div className="space-y-6">
            <article className="rounded-[28px] border border-[var(--line)] bg-[var(--panel)] p-6">
              <div className="text-xs uppercase tracking-[0.24em] text-[var(--muted)]">Map routing</div>
              <h2 className="mt-2 text-2xl font-semibold text-[var(--headline)]">Route assistance</h2>
              <div className="mt-5">
                <RouteAssistantMap destination={data.stats.nextDestination} itinerary={data.itinerary} />
              </div>
            </article>

            <article className="rounded-[28px] border border-[var(--line)] bg-[var(--panel)] p-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs uppercase tracking-[0.24em] text-[var(--muted)]">Trip portfolio</div>
                  <h2 className="mt-2 text-2xl font-semibold text-[var(--headline)]">Saved itineraries</h2>
                </div>
                <div className="surface-card rounded-full px-4 py-2 text-sm text-[var(--copy)]">
                  {data.trips.length} active
                </div>
              </div>

              <div className="mt-5 grid gap-3">
                {data.trips.map((trip) => (
                  <div key={trip.id} className="surface-card rounded-[22px] p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="text-xl font-semibold text-[var(--headline)]">{trip.destination}</div>
                        <div className="mt-1 text-sm text-[var(--muted)]">
                          {trip.durationDays} days / {trip.budget}
                        </div>
                      </div>
                      <div className="text-xs uppercase tracking-[0.2em] text-[var(--accent-deep)]">
                        {new Date(trip.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                    <p className="mt-3 text-sm leading-6 text-[var(--copy)]">{trip.interests}</p>
                  </div>
                ))}
              </div>
            </article>

            <article className="rounded-[28px] border border-[var(--line)] bg-[var(--panel)] p-6">
              <div className="text-xs uppercase tracking-[0.24em] text-[var(--muted)]">Generated itinerary</div>
              <h2 className="mt-2 text-2xl font-semibold text-[var(--headline)]">Day-by-day plan</h2>
              <div className="mt-5 space-y-5">
                {Object.entries(groupedStops).map(([dayNumber, stops]) => (
                  <div key={dayNumber} className="surface-card rounded-[24px] p-5">
                    <div className="text-sm font-semibold uppercase tracking-[0.22em] text-[var(--accent-deep)]">
                      Day {dayNumber}
                    </div>
                    <div className="mt-4 space-y-4">
                      {stops.map((stop) => (
                        <div key={stop.id} className="surface-card-strong rounded-[20px] border border-[rgba(16,40,63,0.08)] p-4">
                          <div className="flex items-center justify-between gap-4">
                            <div className="text-lg font-semibold text-[var(--headline)]">{stop.title}</div>
                            <div className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">{stop.timeSlot}</div>
                          </div>
                          <p className="mt-2 text-sm leading-6 text-[var(--copy)]">{stop.notes}</p>
                          <div className="mt-3 text-sm text-[var(--muted)]">{stop.area}</div>
                          <div className="mt-3 rounded-[18px] border border-[rgba(239,159,72,0.22)] bg-[rgba(255,238,224,0.92)] px-4 py-3 text-sm text-[var(--danger)]">
                            Safety note: {stop.safetyNote}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </article>
          </div>
        </section>
      </div>
    </main>
  );
}
