

// "use client";

// import { useEffect, useState } from "react";
// import {
//   Loader2,
//   CheckCircle2,
//   KeyRound,
//   CalendarPlus,
//   UploadCloud,
//   History,
//   Radio,
//   Eye,
//   EyeOff,
//   Trash2,
//   LogOut,
//   AlertTriangle,
//   X,
// } from "lucide-react";

// interface VideoItem {
//   id: string;
//   title: string;
//   youtubeId: string;
//   uploadedAt: string;
// }
// interface Session {
//   id: string;
//   title: string;
//   date: string | null;
//   videos: VideoItem[];
// }

// export default function AdminPage() {
//   const [password, setPassword] = useState("");
//   const [showPassword, setShowPassword] = useState(false);
//   const [unlocked, setUnlocked] = useState(false);
//   const [loginLoading, setLoginLoading] = useState(false);
//   const [loginError, setLoginError] = useState("");
//   const [checkingSaved, setCheckingSaved] = useState(true);

//   const [sessions, setSessions] = useState<Session[]>([]);

//   const [newTitle, setNewTitle] = useState("");
//   const [newDate, setNewDate] = useState("");
//   const [creating, setCreating] = useState(false);
//   const [createMsg, setCreateMsg] = useState("");

//   const [selectedSession, setSelectedSession] = useState("");
//   const [videoTitle, setVideoTitle] = useState("");
//   const [videoLink, setVideoLink] = useState("");
//   const [savingVideo, setSavingVideo] = useState(false);
//   const [videoMsg, setVideoMsg] = useState("");

//   const [backfillMsg, setBackfillMsg] = useState("");
//   const [backfilling, setBackfilling] = useState(false);

//   // Video pending delete confirmation (shown in the custom popup instead of window.confirm)
//   const [deleteTarget, setDeleteTarget] = useState<VideoItem | null>(null);
//   const [deletingVideo, setDeletingVideo] = useState(false);

//   // Seminar (session) pending delete confirmation
//   const [deleteSessionTarget, setDeleteSessionTarget] = useState<Session | null>(null);
//   const [deletingSession, setDeletingSession] = useState(false);

//   // If already logged in before a refresh, go straight in instead of asking to log in again
//   useEffect(() => {
//     const savedPw = sessionStorage.getItem("adminPw");
//     if (savedPw) {
//       loadSessions(savedPw).finally(() => setCheckingSaved(false));
//     } else {
//       setCheckingSaved(false);
//     }
//   }, []);

//   async function loadSessions(pw: string) {
//     const res = await fetch("/api/admin/list-sessions", {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({ password: pw }),
//     });
//     const data = await res.json();
//     if (data.success) {
//       setSessions(data.sessions);
//       setUnlocked(true);
//       setPassword(pw);
//       sessionStorage.setItem("adminPw", pw);
//     } else {
//       sessionStorage.removeItem("adminPw");
//     }
//     return data;
//   }

//   async function handleUnlock(e: React.FormEvent) {
//     e.preventDefault();
//     setLoginError("");
//     if (!password.trim()) {
//       setLoginError("Please enter a password");
//       return;
//     }
//     setLoginLoading(true);
//     try {
//       const data = await loadSessions(password);
//       if (!data.success) setLoginError(data.error || "Login failed");
//     } catch {
//       setLoginError("Could not connect to the server. Check that the dev server is running.");
//     } finally {
//       setLoginLoading(false);
//     }
//   }

//   function handleLogout() {
//     sessionStorage.removeItem("adminPw");
//     setUnlocked(false);
//     setPassword("");
//   }

//   async function handleCreateSession(e: React.FormEvent) {
//     e.preventDefault();
//     setCreateMsg("");
//     setCreating(true);
//     try {
//       const res = await fetch("/api/admin/create-session", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ password, title: newTitle, date: newDate }),
//       });
//       const data = await res.json();
//       if (data.success) {
//         setCreateMsg("New seminar opened for registration!");
//         setNewTitle("");
//         setNewDate("");
//         loadSessions(password);
//       } else {
//         setCreateMsg(data.error || "Something went wrong");
//       }
//     } finally {
//       setCreating(false);
//     }
//   }

//   async function handleAddVideo(e: React.FormEvent) {
//     e.preventDefault();
//     setVideoMsg("");
//     setSavingVideo(true);
//     try {
//       const res = await fetch("/api/admin/update-video", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ password, sessionId: selectedSession, videoId: videoLink, videoTitle }),
//       });
//       const data = await res.json();
//       if (data.success) {
//         setVideoMsg("Video added!");
//         setVideoLink("");
//         setVideoTitle("");
//         loadSessions(password);
//       } else {
//         setVideoMsg(data.error || "Something went wrong");
//       }
//     } finally {
//       setSavingVideo(false);
//     }
//   }

//   // Opens the custom confirmation popup instead of the browser's window.confirm
//   function requestDeleteVideo(video: VideoItem) {
//     setVideoMsg("");
//     setDeleteTarget(video);
//   }

//   function cancelDeleteVideo() {
//     if (deletingVideo) return;
//     setDeleteTarget(null);
//   }

//   async function confirmDeleteVideo() {
//     if (!deleteTarget) return;
//     setDeletingVideo(true);
//     try {
//       const res = await fetch("/api/admin/delete-video", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ password, sessionId: selectedSession, videoId: deleteTarget.id }),
//       });
//       const data = await res.json();
//       if (data.success) {
//         setVideoMsg("Video deleted.");
//         loadSessions(password);
//       } else {
//         setVideoMsg(data.error || "Something went wrong");
//       }
//     } catch {
//       setVideoMsg("Something went wrong");
//     } finally {
//       setDeletingVideo(false);
//       setDeleteTarget(null);
//     }
//   }

//   // Opens the custom confirmation popup for deleting an entire seminar
//   function requestDeleteSession(session: Session) {
//     setCreateMsg("");
//     setDeleteSessionTarget(session);
//   }

//   function cancelDeleteSession() {
//     if (deletingSession) return;
//     setDeleteSessionTarget(null);
//   }

//   async function confirmDeleteSession() {
//     if (!deleteSessionTarget) return;
//     setDeletingSession(true);
//     try {
//       const res = await fetch("/api/admin/delete-session", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ password, sessionId: deleteSessionTarget.id }),
//       });
//       const data = await res.json();
//       if (data.success) {
//         setCreateMsg("Seminar deleted.");
//         if (selectedSession === deleteSessionTarget.id) setSelectedSession("");
//         loadSessions(password);
//       } else {
//         setCreateMsg(data.error || "Something went wrong");
//       }
//     } catch {
//       setCreateMsg("Something went wrong");
//     } finally {
//       setDeletingSession(false);
//       setDeleteSessionTarget(null);
//     }
//   }

//   async function handleBackfill() {
//     setBackfillMsg("");
//     setBackfilling(true);
//     try {
//       const res = await fetch("/api/admin/backfill-registrations", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ password, sessionId: selectedSession }),
//       });
//       const data = await res.json();
//       setBackfillMsg(data.success ? `${data.updated} old registrations linked!` : data.error);
//     } finally {
//       setBackfilling(false);
//     }
//   }

//   if (checkingSaved) {
//     return (
//       <main className="flex min-h-screen items-center justify-center bg-bg-soft">
//         <Loader2 className="h-6 w-6 animate-spin text-blue" />
//       </main>
//     );
//   }

//   if (!unlocked) {
//     return (
//       <main className="flex min-h-screen items-center justify-center bg-bg-soft px-4">
//         <form onSubmit={handleUnlock} className="w-full max-w-sm rounded-3xl border border-line bg-white p-7 shadow-xl shadow-blue/5">
//           <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-soft">
//             <KeyRound className="h-7 w-7 text-blue" strokeWidth={1.8} />
//           </div>
//           <h1 className="mt-5 text-center font-display text-xl font-extrabold text-ink">Admin Login</h1>

//           <div className="mt-5 flex items-center rounded-xl border border-line bg-bg-soft px-3.5 focus-within:border-blue focus-within:bg-white">
//             <input
//               type={showPassword ? "text" : "password"}
//               value={password}
//               onChange={(e) => setPassword(e.target.value)}
//               placeholder="Password"
//               className="w-full bg-transparent py-3 text-sm text-ink outline-none placeholder:text-ink-muted/60"
//             />
//             <button type="button" onClick={() => setShowPassword((v) => !v)} className="shrink-0 text-ink-muted">
//               {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
//             </button>
//           </div>

//           {loginError && <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600">{loginError}</p>}

//           <button
//             type="submit"
//             disabled={loginLoading}
//             className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-blue px-6 py-3 font-display text-sm font-bold uppercase tracking-wide text-white transition hover:bg-blue-deep disabled:opacity-70"
//           >
//             {loginLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Login"}
//           </button>
//         </form>
//       </main>
//     );
//   }

//   return (
//     <main className="min-h-screen bg-bg-soft px-4 py-8 sm:py-10">
//       <div className="mx-auto max-w-3xl space-y-6">
//         <div className="flex items-center justify-between">
//           <h1 className="font-display text-2xl font-extrabold text-ink sm:text-3xl">Seminar Admin</h1>
//           <button onClick={handleLogout} className="flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-ink">
//             <LogOut className="h-3.5 w-3.5" /> Logout
//           </button>
//         </div>

//         <div className="rounded-3xl border border-line bg-white p-6">
//           <div className="flex items-center gap-2">
//             <Radio className="h-4 w-4 text-blue" strokeWidth={1.8} />
//             <h2 className="font-display text-base font-bold text-ink">All seminars</h2>
//           </div>
//           <div className="mt-4 space-y-2">
//             {sessions.length === 0 && <p className="text-xs text-ink-muted">No seminar created yet.</p>}
//             {sessions.map((s) => (
//               <div key={s.id} className="flex items-center justify-between gap-3 rounded-xl border border-line bg-bg-soft px-4 py-3">
//                 <div className="min-w-0">
//                   <p className="truncate text-sm font-semibold text-ink">{s.title}</p>
//                   <p className="text-[11px] text-ink-muted">{s.date || "date not set"}</p>
//                 </div>
//                 <div className="flex shrink-0 items-center gap-2">
//                   <span className="flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-1 text-[11px] font-semibold text-green-700">
//                     <CheckCircle2 className="h-3 w-3" /> {s.videos?.length || 0} video{(s.videos?.length || 0) !== 1 ? "s" : ""}
//                   </span>
//                   <button
//                     type="button"
//                     onClick={() => requestDeleteSession(s)}
//                     title="Delete seminar"
//                     className="text-red-500 hover:text-red-600"
//                   >
//                     <Trash2 className="h-4 w-4" />
//                   </button>
//                 </div>
//               </div>
//             ))}
//           </div>
//         </div>

//         <form onSubmit={handleCreateSession} className="space-y-3 rounded-3xl border border-line bg-white p-6">
//           <div className="flex items-center gap-2">
//             <CalendarPlus className="h-4 w-4 text-blue" strokeWidth={1.8} />
//             <h2 className="font-display text-base font-bold text-ink">Create new seminar</h2>
//           </div>
//           <input
//             value={newTitle}
//             onChange={(e) => setNewTitle(e.target.value)}
//             placeholder="Seminar name (e.g. Seminar 1 — 30 Aug)"
//             className="w-full rounded-xl border border-line bg-bg-soft px-4 py-2.5 text-sm outline-none focus:border-blue"
//           />
//           <input
//             type="date"
//             value={newDate}
//             onChange={(e) => setNewDate(e.target.value)}
//             className="w-full rounded-xl border border-line bg-bg-soft px-4 py-2.5 text-sm outline-none focus:border-blue"
//           />
//           {createMsg && (
//             <p className="flex items-center gap-2 rounded-lg bg-green-50 px-3 py-2 text-xs font-medium text-green-700">
//               <CheckCircle2 className="h-4 w-4" /> {createMsg}
//             </p>
//           )}
//           <button type="submit" disabled={creating} className="flex w-full items-center justify-center gap-2 rounded-full bg-blue px-6 py-3 text-sm font-bold text-white disabled:opacity-70">
//             {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : "Open registration"}
//           </button>
//           <p className="text-xs text-ink-muted">This will become the "active" seminar — new registrations will automatically link to it.</p>
//         </form>

//         <form onSubmit={handleAddVideo} className="space-y-3 rounded-3xl border border-line bg-white p-6">
//           <div className="flex items-center gap-2">
//             <UploadCloud className="h-4 w-4 text-blue" strokeWidth={1.8} />
//             <h2 className="font-display text-base font-bold text-ink">Add video to seminar</h2>
//           </div>
//           <select
//             value={selectedSession}
//             onChange={(e) => setSelectedSession(e.target.value)}
//             className="w-full rounded-xl border border-line bg-bg-soft px-4 py-2.5 text-sm outline-none focus:border-blue"
//           >
//             <option value="">Select seminar</option>
//             {sessions.map((s) => (
//               <option key={s.id} value={s.id}>{s.title} ({s.videos?.length || 0} video)</option>
//             ))}
//           </select>

//           {selectedSession && (
//             <div className="space-y-2">
//               {sessions.find((s) => s.id === selectedSession)?.videos?.map((v) => (
//                 <div key={v.id} className="flex items-center justify-between gap-2 rounded-xl border border-line bg-bg-soft px-3 py-2">
//                   <span className="truncate text-xs font-medium text-ink">{v.title}</span>
//                   <button type="button" onClick={() => requestDeleteVideo(v)} className="shrink-0 text-red-500 hover:text-red-600">
//                     <Trash2 className="h-4 w-4" />
//                   </button>
//                 </div>
//               ))}
//               {sessions.find((s) => s.id === selectedSession)?.videos?.length === 0 && (
//                 <p className="text-xs text-ink-muted">No videos in this seminar yet.</p>
//               )}
//             </div>
//           )}

//           <input
//             value={videoTitle}
//             onChange={(e) => setVideoTitle(e.target.value)}
//             placeholder="Video title (e.g. Part 1 — Intro)"
//             className="w-full rounded-xl border border-line bg-bg-soft px-4 py-2.5 text-sm outline-none focus:border-blue"
//           />
//           <input
//             value={videoLink}
//             onChange={(e) => setVideoLink(e.target.value)}
//             placeholder="https://youtu.be/abc123XYZ or just the ID"
//             className="w-full rounded-xl border border-line bg-bg-soft px-4 py-2.5 text-sm outline-none focus:border-blue"
//           />
//           {videoMsg && (
//             <p className="flex items-center gap-2 rounded-lg bg-green-50 px-3 py-2 text-xs font-medium text-green-700">
//               <CheckCircle2 className="h-4 w-4" /> {videoMsg}
//             </p>
//           )}
//           <button type="submit" disabled={savingVideo || !selectedSession} className="flex w-full items-center justify-center gap-2 rounded-full bg-blue px-6 py-3 text-sm font-bold text-white disabled:opacity-70">
//             {savingVideo ? <Loader2 className="h-4 w-4 animate-spin" /> : "Add video"}
//           </button>
//           <p className="text-xs text-ink-muted">Keep using this same form to add the 2nd, 3rd, 4th video to the same seminar.</p>
//         </form>

//         <div className="space-y-3 rounded-3xl border border-line bg-white p-6">
//           <div className="flex items-center gap-2">
//             <History className="h-4 w-4 text-blue" strokeWidth={1.8} />
//             <h2 className="font-display text-base font-bold text-ink">Link old registrations</h2>
//           </div>
//           <p className="text-xs text-ink-muted">Only needs to be run once — for people who registered before the new system.</p>
//           {backfillMsg && (
//             <p className="flex items-center gap-2 rounded-lg bg-green-50 px-3 py-2 text-xs font-medium text-green-700">
//               <CheckCircle2 className="h-4 w-4" /> {backfillMsg}
//             </p>
//           )}
//           <button onClick={handleBackfill} disabled={backfilling || !selectedSession} className="flex w-full items-center justify-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-bold text-white disabled:opacity-50">
//             {backfilling ? <Loader2 className="h-4 w-4 animate-spin" /> : "Link old registrations"}
//           </button>
//         </div>
//       </div>

//       {/* Custom in-app popup for video delete confirmation (replaces window.confirm) */}
//       {deleteTarget && (
//         <div
//           className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
//           onClick={cancelDeleteVideo}
//         >
//           <div
//             className="w-full max-w-sm rounded-3xl border border-line bg-white p-6 shadow-2xl"
//             onClick={(e) => e.stopPropagation()}
//           >
//             <div className="flex items-start justify-between">
//               <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-red-50">
//                 <AlertTriangle className="h-5 w-5 text-red-500" strokeWidth={1.8} />
//               </div>
//               <button onClick={cancelDeleteVideo} className="text-ink-muted hover:text-ink">
//                 <X className="h-4 w-4" />
//               </button>
//             </div>

//             <h3 className="mt-4 font-display text-base font-bold text-ink">Delete this video?</h3>
//             <p className="mt-1 text-sm text-ink-muted">
//               {deleteTarget.title ? (
//                 <>
//                   <span className="font-medium text-ink">{deleteTarget.title}</span> will be removed. This cannot be undone.
//                 </>
//               ) : (
//                 "This cannot be undone."
//               )}
//             </p>

//             <div className="mt-5 flex gap-3">
//               <button
//                 type="button"
//                 onClick={cancelDeleteVideo}
//                 disabled={deletingVideo}
//                 className="flex-1 rounded-full border border-line px-4 py-2.5 text-sm font-semibold text-ink hover:bg-bg-soft disabled:opacity-60"
//               >
//                 Cancel
//               </button>
//               <button
//                 type="button"
//                 onClick={confirmDeleteVideo}
//                 disabled={deletingVideo}
//                 className="flex flex-1 items-center justify-center gap-2 rounded-full bg-red-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-600 disabled:opacity-70"
//               >
//                 {deletingVideo ? <Loader2 className="h-4 w-4 animate-spin" /> : "Delete"}
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Custom in-app popup for seminar delete confirmation */}
//       {deleteSessionTarget && (
//         <div
//           className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
//           onClick={cancelDeleteSession}
//         >
//           <div
//             className="w-full max-w-sm rounded-3xl border border-line bg-white p-6 shadow-2xl"
//             onClick={(e) => e.stopPropagation()}
//           >
//             <div className="flex items-start justify-between">
//               <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-red-50">
//                 <AlertTriangle className="h-5 w-5 text-red-500" strokeWidth={1.8} />
//               </div>
//               <button onClick={cancelDeleteSession} className="text-ink-muted hover:text-ink">
//                 <X className="h-4 w-4" />
//               </button>
//             </div>

//             <h3 className="mt-4 font-display text-base font-bold text-ink">Delete this seminar?</h3>
//             <p className="mt-1 text-sm text-ink-muted">
//               <span className="font-medium text-ink">{deleteSessionTarget.title}</span> aur iske{" "}
//               {deleteSessionTarget.videos?.length || 0} video{(deleteSessionTarget.videos?.length || 0) !== 1 ? "s" : ""} delete ho jayenge.
//               Registered users bhi is seminar se unlink ho sakte hain. This cannot be undone.
//             </p>

//             <div className="mt-5 flex gap-3">
//               <button
//                 type="button"
//                 onClick={cancelDeleteSession}
//                 disabled={deletingSession}
//                 className="flex-1 rounded-full border border-line px-4 py-2.5 text-sm font-semibold text-ink hover:bg-bg-soft disabled:opacity-60"
//               >
//                 Cancel
//               </button>
//               <button
//                 type="button"
//                 onClick={confirmDeleteSession}
//                 disabled={deletingSession}
//                 className="flex flex-1 items-center justify-center gap-2 rounded-full bg-red-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-600 disabled:opacity-70"
//               >
//                 {deletingSession ? <Loader2 className="h-4 w-4 animate-spin" /> : "Delete"}
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </main>
//   );
// }




"use client";

import { useEffect, useState } from "react";
import {
  Loader2,
  CheckCircle2,
  KeyRound,
  CalendarPlus,
  UploadCloud,
  History,
  Radio,
  Eye,
  EyeOff,
  Trash2,
  LogOut,
  AlertTriangle,
  X,
} from "lucide-react";

interface VideoItem {
  id: string;
  title: string;
  youtubeId: string;
  uploadedAt: string;
}
interface Session {
  id: string;
  title: string;
  date: string | null;
  videos: VideoItem[];
}

export default function AdminPage() {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [checkingSaved, setCheckingSaved] = useState(true);

  const [sessions, setSessions] = useState<Session[]>([]);

  const [newTitle, setNewTitle] = useState("");
  const [newDate, setNewDate] = useState("");
  const [creating, setCreating] = useState(false);
  const [createMsg, setCreateMsg] = useState("");

  const [selectedSession, setSelectedSession] = useState("");
  const [videoTitle, setVideoTitle] = useState("");
  const [videoLink, setVideoLink] = useState("");
  const [savingVideo, setSavingVideo] = useState(false);
  const [videoMsg, setVideoMsg] = useState("");

  const [backfillMsg, setBackfillMsg] = useState("");
  const [backfilling, setBackfilling] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<VideoItem | null>(null);
  const [deletingVideo, setDeletingVideo] = useState(false);

  const [deleteSessionTarget, setDeleteSessionTarget] = useState<Session | null>(null);
  const [deletingSession, setDeletingSession] = useState(false);

  useEffect(() => {
    const savedPw = sessionStorage.getItem("adminPw");
    if (savedPw) {
      loadSessions(savedPw).finally(() => setCheckingSaved(false));
    } else {
      setCheckingSaved(false);
    }
  }, []);

  async function loadSessions(pw: string) {
    const res = await fetch("/api/admin/list-sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: pw }),
    });
    const data = await res.json();
    if (data.success) {
      setSessions(data.sessions);
      setUnlocked(true);
      setPassword(pw);
      sessionStorage.setItem("adminPw", pw);
    } else {
      sessionStorage.removeItem("adminPw");
    }
    return data;
  }

  async function handleUnlock(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    if (!password.trim()) {
      setLoginError("Please enter a password");
      return;
    }
    setLoginLoading(true);
    try {
      const data = await loadSessions(password);
      if (!data.success) setLoginError(data.error || "Login failed");
    } catch {
      setLoginError("Could not connect to the server. Check that the dev server is running.");
    } finally {
      setLoginLoading(false);
    }
  }

  function handleLogout() {
    sessionStorage.removeItem("adminPw");
    setUnlocked(false);
    setPassword("");
  }

  async function handleCreateSession(e: React.FormEvent) {
    e.preventDefault();
    setCreateMsg("");
    setCreating(true);
    try {
      const res = await fetch("/api/admin/create-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password, title: newTitle, date: newDate }),
      });
      const data = await res.json();
      if (data.success) {
        setCreateMsg("New seminar opened for registration!");
        setNewTitle("");
        setNewDate("");
        loadSessions(password);
      } else {
        setCreateMsg(data.error || "Something went wrong");
      }
    } finally {
      setCreating(false);
    }
  }

  async function handleAddVideo(e: React.FormEvent) {
    e.preventDefault();
    setVideoMsg("");
    setSavingVideo(true);
    try {
      const res = await fetch("/api/admin/update-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password, sessionId: selectedSession, videoId: videoLink, videoTitle }),
      });
      const data = await res.json();
      if (data.success) {
        setVideoMsg("Video added!");
        setVideoLink("");
        setVideoTitle("");
        loadSessions(password);
      } else {
        setVideoMsg(data.error || "Something went wrong");
      }
    } finally {
      setSavingVideo(false);
    }
  }

  function requestDeleteVideo(video: VideoItem) {
    setVideoMsg("");
    setDeleteTarget(video);
  }

  function cancelDeleteVideo() {
    if (deletingVideo) return;
    setDeleteTarget(null);
  }

  async function confirmDeleteVideo() {
    if (!deleteTarget) return;
    setDeletingVideo(true);
    try {
      const res = await fetch("/api/admin/delete-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password, sessionId: selectedSession, videoId: deleteTarget.id }),
      });
      const data = await res.json();
      if (data.success) {
        setVideoMsg("Video deleted.");
        loadSessions(password);
      } else {
        setVideoMsg(data.error || "Something went wrong");
      }
    } catch {
      setVideoMsg("Something went wrong");
    } finally {
      setDeletingVideo(false);
      setDeleteTarget(null);
    }
  }

  function requestDeleteSession(session: Session) {
    setCreateMsg("");
    setDeleteSessionTarget(session);
  }

  function cancelDeleteSession() {
    if (deletingSession) return;
    setDeleteSessionTarget(null);
  }

  async function confirmDeleteSession() {
    if (!deleteSessionTarget) return;
    setDeletingSession(true);
    try {
      const res = await fetch("/api/admin/delete-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password, sessionId: deleteSessionTarget.id }),
      });
      const data = await res.json();
      if (data.success) {
        setCreateMsg("Seminar deleted.");
        if (selectedSession === deleteSessionTarget.id) setSelectedSession("");
        loadSessions(password);
      } else {
        setCreateMsg(data.error || "Something went wrong");
      }
    } catch {
      setCreateMsg("Something went wrong");
    } finally {
      setDeletingSession(false);
      setDeleteSessionTarget(null);
    }
  }

  async function handleBackfill() {
    setBackfillMsg("");
    setBackfilling(true);
    try {
      const res = await fetch("/api/admin/backfill-registrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password, sessionId: selectedSession }),
      });
      const data = await res.json();
      setBackfillMsg(data.success ? `${data.updated} old registrations linked!` : data.error);
    } finally {
      setBackfilling(false);
    }
  }

  if (checkingSaved) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-bg-soft">
        <Loader2 className="h-6 w-6 animate-spin text-blue" />
      </main>
    );
  }

  if (!unlocked) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-bg-soft px-4 py-10 sm:px-6">
        <form
          onSubmit={handleUnlock}
          className="w-full max-w-[22rem] rounded-2xl border border-line bg-white p-6 shadow-xl shadow-blue/5 sm:max-w-sm sm:rounded-3xl sm:p-7"
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-soft sm:h-14 sm:w-14">
            <KeyRound className="h-6 w-6 text-blue sm:h-7 sm:w-7" strokeWidth={1.8} />
          </div>
          <h1 className="mt-4 text-center font-display text-lg font-extrabold text-ink sm:mt-5 sm:text-xl">
            Admin Login
          </h1>

          <div className="mt-4 flex items-center rounded-xl border border-line bg-bg-soft px-3.5 transition focus-within:border-blue focus-within:bg-white sm:mt-5">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full min-w-0 bg-transparent py-3 text-sm text-ink outline-none placeholder:text-ink-muted/60"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="shrink-0 cursor-pointer p-1 text-ink-muted transition hover:text-ink"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          {loginError && (
            <p className="mt-2 break-words rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
              {loginError}
            </p>
          )}

          <button
            type="submit"
            disabled={loginLoading}
            className="mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-blue px-6 py-3 font-display text-sm font-bold uppercase tracking-wide text-white transition hover:bg-blue-deep disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loginLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Login"}
          </button>
        </form>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-bg-soft px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
      <div className="mx-auto max-w-3xl space-y-5 sm:space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-display text-xl font-extrabold text-ink sm:text-2xl lg:text-3xl">Seminar Admin</h1>
          <button
            onClick={handleLogout}
            className="flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold text-ink-muted transition hover:bg-white hover:text-ink"
          >
            <LogOut className="h-3.5 w-3.5" /> Logout
          </button>
        </div>

        {/* All seminars */}
        <div className="rounded-2xl border border-line bg-white p-4 sm:rounded-3xl sm:p-6">
          <div className="flex items-center gap-2">
            <Radio className="h-4 w-4 shrink-0 text-blue" strokeWidth={1.8} />
            <h2 className="font-display text-sm font-bold text-ink sm:text-base">All seminars</h2>
          </div>
          <div className="mt-3 space-y-2 sm:mt-4">
            {sessions.length === 0 && <p className="text-xs text-ink-muted">No seminar created yet.</p>}
            {sessions.map((s) => (
              <div
                key={s.id}
                className="flex flex-col gap-2 rounded-xl border border-line bg-bg-soft px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-4"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">{s.title}</p>
                  <p className="text-[11px] text-ink-muted">{s.date || "date not set"}</p>
                </div>
                <div className="flex shrink-0 items-center justify-between gap-2 sm:justify-end">
                  <span className="flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-1 text-[11px] font-semibold text-green-700">
                    <CheckCircle2 className="h-3 w-3" /> {s.videos?.length || 0} video{(s.videos?.length || 0) !== 1 ? "s" : ""}
                  </span>
                  <button
                    type="button"
                    onClick={() => requestDeleteSession(s)}
                    title="Delete seminar"
                    className="cursor-pointer rounded-full p-1.5 text-red-500 transition hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Create seminar */}
        <form onSubmit={handleCreateSession} className="space-y-3 rounded-2xl border border-line bg-white p-4 sm:rounded-3xl sm:p-6">
          <div className="flex items-center gap-2">
            <CalendarPlus className="h-4 w-4 shrink-0 text-blue" strokeWidth={1.8} />
            <h2 className="font-display text-sm font-bold text-ink sm:text-base">Create new seminar</h2>
          </div>
          <input
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Seminar name (e.g. Seminar 1 — 30 Aug)"
            className="w-full rounded-xl border border-line bg-bg-soft px-4 py-2.5 text-sm outline-none transition focus:border-blue"
          />
          <input
            type="date"
            value={newDate}
            onChange={(e) => setNewDate(e.target.value)}
            className="w-full rounded-xl border border-line bg-bg-soft px-4 py-2.5 text-sm outline-none transition focus:border-blue"
          />
          {createMsg && (
            <p className="flex items-start gap-2 rounded-lg bg-green-50 px-3 py-2 text-xs font-medium text-green-700">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> <span>{createMsg}</span>
            </p>
          )}
          <button
            type="submit"
            disabled={creating}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-blue px-6 py-3 text-sm font-bold text-white transition hover:bg-blue-deep disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-70"
          >
            {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : "Open registration"}
          </button>
          <p className="text-xs text-ink-muted">
            This will become the "active" seminar — new registrations will automatically link to it.
          </p>
        </form>

        {/* Add video */}
        <form onSubmit={handleAddVideo} className="space-y-3 rounded-2xl border border-line bg-white p-4 sm:rounded-3xl sm:p-6">
          <div className="flex items-center gap-2">
            <UploadCloud className="h-4 w-4 shrink-0 text-blue" strokeWidth={1.8} />
            <h2 className="font-display text-sm font-bold text-ink sm:text-base">Add video to seminar</h2>
          </div>
          <select
            value={selectedSession}
            onChange={(e) => setSelectedSession(e.target.value)}
            className="w-full cursor-pointer rounded-xl border border-line bg-bg-soft px-4 py-2.5 text-sm outline-none transition focus:border-blue"
          >
            <option value="">Select seminar</option>
            {sessions.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title} ({s.videos?.length || 0} video)
              </option>
            ))}
          </select>

          {selectedSession && (
            <div className="space-y-2">
              {sessions
                .find((s) => s.id === selectedSession)
                ?.videos?.map((v) => (
                  <div
                    key={v.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-line bg-bg-soft px-3 py-2"
                  >
                    <span className="min-w-0 truncate text-xs font-medium text-ink">{v.title}</span>
                    <button
                      type="button"
                      onClick={() => requestDeleteVideo(v)}
                      className="shrink-0 cursor-pointer rounded-full p-1.5 text-red-500 transition hover:bg-red-100 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              {sessions.find((s) => s.id === selectedSession)?.videos?.length === 0 && (
                <p className="text-xs text-ink-muted">No videos in this seminar yet.</p>
              )}
            </div>
          )}

          <input
            value={videoTitle}
            onChange={(e) => setVideoTitle(e.target.value)}
            placeholder="Give title to your video"
            className="w-full rounded-xl border border-line bg-bg-soft px-4 py-2.5 text-sm outline-none transition focus:border-blue"
          />
          <input
            value={videoLink}
            onChange={(e) => setVideoLink(e.target.value)}
            placeholder="Paste your link here"
            className="w-full rounded-xl border border-line bg-bg-soft px-4 py-2.5 text-sm outline-none transition focus:border-blue"
          />
          {videoMsg && (
            <p className="flex items-start gap-2 rounded-lg bg-green-50 px-3 py-2 text-xs font-medium text-green-700">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> <span>{videoMsg}</span>
            </p>
          )}
          <button
            type="submit"
            disabled={savingVideo || !selectedSession}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-blue px-6 py-3 text-sm font-bold text-white transition hover:bg-blue-deep disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-70"
          >
            {savingVideo ? <Loader2 className="h-4 w-4 animate-spin" /> : "Add video"}
          </button>
          <p className="text-xs text-ink-muted">
            Keep using this same form to add more videos to the same seminar.
          </p>
        </form>

        {/* Backfill */}
        <div className="space-y-3 rounded-2xl border border-line bg-white p-4 sm:rounded-3xl sm:p-6">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 shrink-0 text-blue" strokeWidth={1.8} />
            <h2 className="font-display text-sm font-bold text-ink sm:text-base">Link old registrations</h2>
          </div>
          <p className="text-xs text-ink-muted">
            Only needs to be run once — for people who registered before the new system.
          </p>
          {backfillMsg && (
            <p className="flex items-start gap-2 rounded-lg bg-green-50 px-3 py-2 text-xs font-medium text-green-700">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> <span>{backfillMsg}</span>
            </p>
          )}
          <button
            onClick={handleBackfill}
            disabled={backfilling || !selectedSession}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-bold text-white transition hover:opacity-90 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50"
          >
            {backfilling ? <Loader2 className="h-4 w-4 animate-spin" /> : "Link old registrations"}
          </button>
        </div>
      </div>

      {/* Delete video popup */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
          onClick={cancelDeleteVideo}
        >
          <div
            className="w-full max-w-[22rem] rounded-2xl border border-line bg-white p-5 shadow-2xl sm:max-w-sm sm:rounded-3xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-red-50 sm:h-11 sm:w-11">
                <AlertTriangle className="h-5 w-5 text-red-500" strokeWidth={1.8} />
              </div>
              <button
                onClick={cancelDeleteVideo}
                className="cursor-pointer rounded-full p-1 text-ink-muted transition hover:bg-bg-soft hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <h3 className="mt-3 font-display text-base font-bold text-ink sm:mt-4">Delete this video?</h3>
            <p className="mt-1 break-words text-sm text-ink-muted">
              {deleteTarget.title ? (
                <>
                  <span className="font-medium text-ink">{deleteTarget.title}</span> will be removed. This cannot be undone.
                </>
              ) : (
                "This cannot be undone."
              )}
            </p>

            <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:gap-3">
              <button
                type="button"
                onClick={cancelDeleteVideo}
                disabled={deletingVideo}
                className="flex-1 cursor-pointer rounded-full border border-line px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-bg-soft disabled:cursor-not-allowed disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeleteVideo}
                disabled={deletingVideo}
                className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-red-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-600 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-70"
              >
                {deletingVideo ? <Loader2 className="h-4 w-4 animate-spin" /> : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete seminar popup */}
      {deleteSessionTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
          onClick={cancelDeleteSession}
        >
          <div
            className="w-full max-w-[22rem] rounded-2xl border border-line bg-white p-5 shadow-2xl sm:max-w-sm sm:rounded-3xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-red-50 sm:h-11 sm:w-11">
                <AlertTriangle className="h-5 w-5 text-red-500" strokeWidth={1.8} />
              </div>
              <button
                onClick={cancelDeleteSession}
                className="cursor-pointer rounded-full p-1 text-ink-muted transition hover:bg-bg-soft hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <h3 className="mt-3 font-display text-base font-bold text-ink sm:mt-4">Delete this seminar?</h3>
            <p className="mt-1 break-words text-sm text-ink-muted">
              <span className="font-medium text-ink">{deleteSessionTarget.title}</span> aur iske{" "}
              {deleteSessionTarget.videos?.length || 0} video{(deleteSessionTarget.videos?.length || 0) !== 1 ? "s" : ""} delete ho jayenge.
              Registered users bhi is seminar se unlink ho sakte hain. This cannot be undone.
            </p>

            <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:gap-3">
              <button
                type="button"
                onClick={cancelDeleteSession}
                disabled={deletingSession}
                className="flex-1 cursor-pointer rounded-full border border-line px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-bg-soft disabled:cursor-not-allowed disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeleteSession}
                disabled={deletingSession}
                className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-red-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-600 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-70"
              >
                {deletingSession ? <Loader2 className="h-4 w-4 animate-spin" /> : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}