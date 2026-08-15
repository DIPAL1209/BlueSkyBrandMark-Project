"use client";

import { useState } from "react";
import { Loader2, CheckCircle2 } from "lucide-react";

export default function AdminPage() {
  const [password, setPassword] = useState("");
  const [videoLink, setVideoLink] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess(false);

    if (!password.trim() || !videoLink.trim()) {
      setError("Password aur video link/ID dono daalo");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/update-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password, videoId: videoLink }),
      });
      const data = await res.json();

      if (data.success) {
        setSuccess(true);
        setVideoLink("");
      } else {
        setError(data.error || "Kuch galat ho gaya");
      }
    } catch {
      setError("Kuch galat ho gaya, dubara try karo");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-bg-soft px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border border-line bg-white p-7 shadow-xl shadow-blue/5 sm:p-8">
        <h1 className="font-display text-2xl font-extrabold text-ink">
          Seminar video update karo
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          YouTube pe Unlisted upload karne ke baad, uska link ya ID yahan
          paste karo.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-3">
          <div>
            <label className="text-xs font-semibold text-ink-muted">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-xl border border-line bg-bg-soft px-4 py-2.5 text-sm text-ink outline-none focus:border-blue focus:bg-white"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-ink-muted">
              YouTube link ya video ID
            </label>
            <input
              value={videoLink}
              onChange={(e) => setVideoLink(e.target.value)}
              placeholder="https://youtu.be/abc123XYZ ya sirf abc123XYZ"
              className="mt-1 w-full rounded-xl border border-line bg-bg-soft px-4 py-2.5 text-sm text-ink outline-none focus:border-blue focus:bg-white"
            />
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
              {error}
            </p>
          )}
          {success && (
            <p className="flex items-center gap-2 rounded-lg bg-green-50 px-3 py-2 text-xs font-medium text-green-700">
              <CheckCircle2 className="h-4 w-4" />
              Video update ho gaya! Ab /watch page pe ye video dikhega.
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
                Saving...
              </>
            ) : (
              "Save video"
            )}
          </button>
        </form>
      </div>
    </main>
  );
}
