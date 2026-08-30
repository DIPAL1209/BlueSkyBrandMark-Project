


"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Loader2,
  PlayCircle,
  Lock,
  Mail,
  ChevronRight,
  CalendarDays,
  CalendarSearch,
  CalendarX2,
  X,
  LogOut,
  Video,
} from "lucide-react";
import ProtectedPlayer from "../components/ProtectedPlayer";

interface VideoItem {
  id: string;
  title: string;
  youtubeId: string | null;
  expired: boolean;
}
interface Session {
  id: string;
  title: string;
  date: string | null;
  videos: VideoItem[];
}

export default function WatchPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sessions, setSessions] = useState<Session[] | null>(null);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState("");
  const [modalVideo, setModalVideo] = useState<VideoItem | null>(null);
  const [checkingSaved, setCheckingSaved] = useState(true);
  const dateInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const savedEmail = sessionStorage.getItem("watchEmail");
    if (savedEmail) {
      checkAccess(savedEmail).finally(() => setCheckingSaved(false));
    } else {
      setCheckingSaved(false);
    }
  }, []);

  async function checkAccess(emailToCheck: string) {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/check-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailToCheck }),
      });
      const data = await res.json();
      if (data.access && data.sessions?.length) {
        setSessions(data.sessions);
        setActiveSessionId(data.sessions[0].id);
        setSelectedDate(data.sessions[0].date || "");
        setEmail(emailToCheck);
        sessionStorage.setItem("watchEmail", emailToCheck);
      } else if (data.access) {
        setError("No seminar registration found for this email");
        sessionStorage.removeItem("watchEmail");
      } else {
        sessionStorage.removeItem("watchEmail");
        router.push("/");
      }
    } catch {
      setError("Something went wrong, please try again");
    } finally {
      setLoading(false);
    }
  }

  function handleCheck(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) {
      setError("Please enter your email");
      return;
    }
    checkAccess(email);
  }

  function handleLogout() {
    sessionStorage.removeItem("watchEmail");
    setSessions(null);
    setEmail("");
    setModalVideo(null);
  }

  function selectSession(s: Session) {
    setActiveSessionId(s.id);
    setSelectedDate(s.date || "");
  }

  function openDatePicker() {
    const input = dateInputRef.current;
    if (!input) return;
    // showPicker() opens the native calendar on click in modern browsers.
    // Fall back to focus() for browsers that don't support it.
    if (typeof (input as any).showPicker === "function") {
      try {
        (input as any).showPicker();
        return;
      } catch {
        /* fall through */
      }
    }
    input.focus();
  }

  function handleDateChange(e: React.ChangeEvent<HTMLInputElement>) {
    const value = e.target.value;
    setSelectedDate(value);
    const match = sessions?.find((s) => s.date === value);
    setActiveSessionId(match ? match.id : null);
  }

  function resetDateFilter() {
    if (!sessions?.length) return;
    selectSession(sessions[0]);
  }

  const activeSession = sessions?.find((s) => s.id === activeSessionId) || null;
  const noVideosForDate = !activeSession && Boolean(selectedDate);

  if (checkingSaved) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-bg-soft">
        <Loader2 className="h-6 w-6 animate-spin text-blue" />
      </main>
    );
  }

  if (!sessions) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-bg-soft px-4 py-10">
        <div className="w-full max-w-md rounded-3xl border border-line bg-white p-7 shadow-xl shadow-blue/5 sm:p-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-soft">
            <PlayCircle className="h-7 w-7 text-blue" strokeWidth={1.8} />
          </div>
          <h1 className="mt-5 text-center font-display text-2xl font-extrabold text-ink sm:text-3xl">
            Watch your seminars
          </h1>
          <p className="mt-2 text-center text-sm text-ink-muted">Enter the same email you used at the time of registration.</p>

          <form onSubmit={handleCheck} className="mt-6 space-y-3">
            <div className="flex items-center rounded-xl border border-line bg-bg-soft px-3.5 focus-within:border-blue focus-within:bg-white">
              <Mail className="h-4 w-4 shrink-0 text-ink-muted" strokeWidth={1.8} />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-transparent px-3 py-3 text-sm text-ink outline-none placeholder:text-ink-muted/60"
              />
            </div>
            {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-blue px-6 py-3.5 font-display text-sm font-bold uppercase tracking-wide text-white shadow-lg shadow-blue/25 transition hover:-translate-y-0.5 hover:bg-blue-deep disabled:pointer-events-none disabled:opacity-70"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Checking...
                </>
              ) : (
                <>
                  Watch videos <ChevronRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-bg-soft px-4 py-8 sm:py-10">
      <div className="mx-auto max-w-6xl">
        {/* Page header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-extrabold text-ink sm:text-3xl">Your seminars</h1>
            <p className="mt-1 text-sm text-ink-muted">
              {sessions.length} seminar{sessions.length > 1 ? "s" : ""} found for this email
            </p>
          </div>
          <button onClick={handleLogout} className="flex shrink-0 items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-ink">
            <LogOut className="h-3.5 w-3.5" /> Logout
          </button>
        </div>

        {/* Filter bar: seminar tabs + date picker */}
        <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-line bg-white p-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 flex-wrap gap-2">
            {sessions.map((s) => (
              <button
                key={s.id}
                onClick={() => selectSession(s)}
                className={`flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition ${
                  s.id === activeSessionId
                    ? "border-blue bg-blue text-white shadow-sm shadow-blue/30"
                    : "border-line bg-bg-soft text-ink-muted hover:border-blue/40 hover:text-ink"
                }`}
              >
                {s.title}
                {s.date && (
                  <span className={`flex items-center gap-1 text-[10px] ${s.id === activeSessionId ? "text-white/80" : "text-ink-muted/70"}`}>
                    <CalendarDays className="h-3 w-3" /> {s.date}
                  </span>
                )}
              </button>
            ))}
          </div>

          <div
            onClick={openDatePicker}
            className="relative flex shrink-0 cursor-pointer items-center gap-2 rounded-full border border-line bg-bg-soft px-4 py-2 text-xs font-semibold text-ink-muted transition hover:border-blue/40 hover:text-ink"
          >
            <CalendarSearch className="h-3.5 w-3.5" strokeWidth={1.8} />
            {selectedDate || "Pick a date"}
            <input
              ref={dateInputRef}
              type="date"
              value={selectedDate}
              onChange={handleDateChange}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />
          </div>
        </div>

        {/* Content: video grid or empty state */}
        {noVideosForDate ? (
          <div className="mt-6 flex flex-col items-center justify-center gap-3 rounded-3xl border border-line bg-white px-6 py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-bg-soft">
              <CalendarX2 className="h-7 w-7 text-ink-muted" strokeWidth={1.6} />
            </div>
            <p className="font-display text-base font-bold text-ink">Sorry, no videos here</p>
            <p className="max-w-xs text-sm text-ink-muted">
              There's no seminar registered for {selectedDate}. Try a different date, or pick a seminar above.
            </p>
            <button
              onClick={resetDateFilter}
              className="mt-1 rounded-full bg-blue px-5 py-2 text-xs font-bold text-white transition hover:bg-blue-deep"
            >
              Back to your seminars
            </button>
          </div>
        ) : (
          <div className="mt-6 rounded-3xl border border-line bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Video className="h-4 w-4 text-blue" strokeWidth={1.8} />
                <h2 className="font-display text-base font-bold text-ink">{activeSession?.title}</h2>
              </div>
              <span className="text-xs font-medium text-ink-muted">
                {activeSession?.videos.length || 0} video{(activeSession?.videos.length || 0) !== 1 ? "s" : ""}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {activeSession?.videos.length === 0 && (
                <p className="col-span-full rounded-2xl border border-dashed border-line bg-bg-soft px-4 py-8 text-center text-sm text-ink-muted">
                  Videos for this seminar haven't been uploaded yet.
                </p>
              )}
              {activeSession?.videos.map((v) => (
                <button
                  key={v.id}
                  onClick={() => v.youtubeId && setModalVideo(v)}
                  disabled={!v.youtubeId}
                  className="group overflow-hidden rounded-2xl border border-line bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-70"
                >
                  <div className="relative flex aspect-video items-center justify-center bg-ink/90">
                    {v.youtubeId ? (
                    <img
  src={`https://drive.google.com/thumbnail?id=${v.youtubeId}&sz=w500`}
  alt={v.title}
  className="h-full w-full object-cover"
  onError={(e) => {
    (e.target as HTMLImageElement).style.display = "none";
  }}
/>
                    ) : (
                      <Lock className="h-6 w-6 text-white/70" />
                    )}
                    {v.youtubeId && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 transition group-hover:opacity-100">
                        <PlayCircle className="h-9 w-9 text-white drop-shadow" />
                      </div>
                    )}
                  </div>
                  <div className="p-3">
                    <p className="truncate text-xs font-semibold text-ink">{v.title}</p>
                    <p className="mt-0.5 text-[10px] font-medium text-ink-muted">
                      {v.expired ? "Access expired" : v.youtubeId ? "Ready to watch" : "Pending"}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Modal player */}
      {modalVideo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4 py-8" onClick={() => setModalVideo(null)}>
          <div className="w-full max-w-3xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-white">{modalVideo.title}</h2>
              <button onClick={() => setModalVideo(null)} className="rounded-full bg-white/10 p-1.5 text-white hover:bg-white/20">
                <X className="h-4 w-4" />
              </button>
            </div>
            {modalVideo.youtubeId && <ProtectedPlayer driveUrlOrId={modalVideo.youtubeId} />}
          </div>
        </div>
      )}
    </main>
  );
}