"use client";

import { useState } from "react";
import Image from "next/image";
import { Loader2, PlayCircle } from "lucide-react";

export default function WatchPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [videoId, setVideoId] = useState<string | null>(null);

  async function handleCheck(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!email.trim()) {
      setError("Email daalna zaroori hai");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/check-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();

      if (data.access) {
        setVideoId(data.videoId);
      } else {
        setError(data.error || "Access nahi mila");
      }
    } catch {
      setError("Kuch galat ho gaya, dubara try karo");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-bg-soft px-4 py-10">
      <div className="w-full max-w-lg rounded-3xl border border-line bg-white p-7 shadow-xl shadow-blue/5 sm:p-8">
        <Image
          src="/bluesky.png"
          alt="BlueSky Brandmark"
          width={70}
          height={28}
          priority
          className="h-7 w-auto"
        />

        <h1 className="mt-6 font-display text-2xl font-extrabold text-ink sm:text-3xl">
          Watch the recorded seminar
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          Wahi email daalo jo registration ke time use kiya tha.
        </p>

        {!videoId ? (
          <form onSubmit={handleCheck} className="mt-6 space-y-3">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-line bg-bg-soft px-4 py-2.5 text-sm text-ink outline-none transition focus:border-blue focus:bg-white"
            />

            {error && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-blue px-6 py-3 font-display text-sm font-bold uppercase tracking-wide text-white transition hover:bg-blue-deep disabled:opacity-70"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Checking...
                </>
              ) : (
                <>
                  <PlayCircle className="h-4 w-4" />
                  Watch video
                </>
              )}
            </button>
          </form>
        ) : (
          <div className="mt-6 aspect-video w-full overflow-hidden rounded-2xl border border-line">
            <iframe
              src={`https://www.youtube.com/embed/${videoId}`}
              title="Seminar recording"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="h-full w-full"
            />
          </div>
        )}
      </div>
    </main>
  );
}
