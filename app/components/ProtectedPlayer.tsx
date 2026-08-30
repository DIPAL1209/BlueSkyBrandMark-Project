// "use client";

// import { useEffect, useRef, useState } from "react";
// import { Play, Pause, Volume2, VolumeX, Maximize, Minimize2, Loader2 } from "lucide-react";

// declare global {
//   interface Window {
//     YT: any;
//     onYouTubeIframeAPIReady: () => void;
//   }
// }

// let apiPromise: Promise<void> | null = null;
// function loadYouTubeAPI(): Promise<void> {
//   if (apiPromise) return apiPromise;
//   apiPromise = new Promise((resolve) => {
//     if (window.YT && window.YT.Player) {
//       resolve();
//       return;
//     }
//     const existing = document.getElementById("youtube-iframe-api");
//     if (!existing) {
//       const tag = document.createElement("script");
//       tag.id = "youtube-iframe-api";
//       tag.src = "https://www.youtube.com/iframe_api";
//       document.body.appendChild(tag);
//     }
//     const prev = window.onYouTubeIframeAPIReady;
//     window.onYouTubeIframeAPIReady = () => {
//       prev?.();
//       resolve();
//     };
//   });
//   return apiPromise;
// }

// function formatTime(seconds: number) {
//   if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
//   const m = Math.floor(seconds / 60);
//   const s = Math.floor(seconds % 60);
//   return `${m}:${String(s).padStart(2, "0")}`;
// }

// // YT.PlayerState values
// const STATE = { UNSTARTED: -1, ENDED: 0, PLAYING: 1, PAUSED: 2, BUFFERING: 3, CUED: 5 };

// export default function ProtectedPlayer({ videoId }: { videoId: string }) {
//   const wrapperRef = useRef<HTMLDivElement>(null);
//   const mountRef = useRef<HTMLDivElement>(null);
//   const playerRef = useRef<any>(null);

//   const [ready, setReady] = useState(false);
//   const [playerState, setPlayerState] = useState<number>(STATE.UNSTARTED);
//   const [progress, setProgress] = useState(0);
//   const [duration, setDuration] = useState(0);
//   const [volume, setVolume] = useState(100);
//   const [muted, setMuted] = useState(false);
//   const [speed, setSpeed] = useState(1);
//   const [isFullscreen, setIsFullscreen] = useState(false);
//   const [showVolume, setShowVolume] = useState(false);

//   // "wantPlaying" flips the INSTANT the user clicks, before we even talk to
//   // the YouTube API. This is what drives the cover. If the cover instead
//   // waited for the real onStateChange(PAUSED) event, there's a brief window
//   // where YouTube's own native paused screen (title/channel/"Watch on
//   // YouTube") can flash through before our cover re-appears. Driving the
//   // cover off this optimistic local flag closes that gap completely.
//   const [wantPlaying, setWantPlaying] = useState(false);

//   const buffering = playerState === STATE.BUFFERING;
//   // Full opaque cover: shown whenever we are not confidently playing.
//   const showCover = !ready || !wantPlaying;
//   // Small inline spinner instead of the full cover: only while genuinely
//   // buffering after the user already asked to play (video is underneath,
//   // no native YouTube chrome ever becomes visible at that point).
//   const showBufferingSpinner = ready && wantPlaying && buffering;

//   useEffect(() => {
//     let cancelled = false;
//     let player: any = null;

//     loadYouTubeAPI().then(() => {
//       if (cancelled || !mountRef.current) return;

//       // Guard against React Strict Mode / fast-refresh double-invoking this
//       // effect: always start from a clean, empty mount node.
//       mountRef.current.innerHTML = "";
//       const target = document.createElement("div");
//       mountRef.current.appendChild(target);

//       player = new window.YT.Player(target, {
//         videoId,
//         playerVars: {
//           controls: 0,
//           modestbranding: 1,
//           rel: 0,
//           disablekb: 1,
//           fs: 0,
//           iv_load_policy: 3,
//           playsinline: 1,
//           origin: typeof window !== "undefined" ? window.location.origin : undefined,
//         },
//         events: {
//           onReady: (e: any) => {
//             if (cancelled) return;
//             playerRef.current = e.target;
//             setDuration(e.target.getDuration());
//             setVolume(e.target.getVolume());
//             setReady(true);
//           },
//           onStateChange: (e: any) => {
//             if (cancelled) return;
//             setPlayerState(e.data);
//             if (e.data === STATE.PLAYING) {
//               setDuration(e.target.getDuration());
//               setWantPlaying(true);
//             } else if (e.data === STATE.PAUSED || e.data === STATE.ENDED) {
//               setWantPlaying(false);
//             }
//           },
//         },
//       });
//     });

//     const interval = setInterval(() => {
//       const p = playerRef.current;
//       if (p && typeof p.getCurrentTime === "function") {
//         setProgress(p.getCurrentTime());
//       }
//     }, 400);

//     function onFsChange() {
//       setIsFullscreen(Boolean(document.fullscreenElement));
//     }
//     document.addEventListener("fullscreenchange", onFsChange);

//     return () => {
//       cancelled = true;
//       clearInterval(interval);
//       document.removeEventListener("fullscreenchange", onFsChange);
//       try {
//         player?.destroy?.();
//       } catch {}
//       playerRef.current = null;
//       setReady(false);
//       setPlayerState(STATE.UNSTARTED);
//       setWantPlaying(false);
//       setProgress(0);
//     };
//   }, [videoId]);

//   function togglePlay() {
//     const p = playerRef.current;
//     if (!p || !ready) return;
//     if (wantPlaying) {
//       // Hide immediately — don't wait for YouTube to confirm the pause.
//       setWantPlaying(false);
//       typeof p.pauseVideo === "function" && p.pauseVideo();
//     } else {
//       // Reveal the video immediately on click; onStateChange will confirm.
//       setWantPlaying(true);
//       typeof p.playVideo === "function" && p.playVideo();
//     }
//   }

//   function seek(e: React.ChangeEvent<HTMLInputElement>) {
//     const time = Number(e.target.value);
//     setProgress(time);
//     const p = playerRef.current;
//     if (p && typeof p.seekTo === "function") p.seekTo(time, true);
//   }

//   function changeVolume(e: React.ChangeEvent<HTMLInputElement>) {
//     const v = Number(e.target.value);
//     setVolume(v);
//     setMuted(v === 0);
//     const p = playerRef.current;
//     if (p && typeof p.setVolume === "function") {
//       p.setVolume(v);
//       if (v === 0) p.mute?.();
//       else p.unMute?.();
//     }
//   }

//   function toggleMute() {
//     const p = playerRef.current;
//     if (!p) return;
//     if (muted) {
//       p.unMute?.();
//       p.setVolume?.(volume || 100);
//       if (!volume) setVolume(100);
//       setMuted(false);
//     } else {
//       p.mute?.();
//       setMuted(true);
//     }
//   }

//   function changeSpeed(rate: number) {
//     setSpeed(rate);
//     const p = playerRef.current;
//     if (p && typeof p.setPlaybackRate === "function") p.setPlaybackRate(rate);
//   }

//   function toggleFullscreen() {
//     if (!document.fullscreenElement) {
//       wrapperRef.current?.requestFullscreen();
//     } else {
//       document.exitFullscreen();
//     }
//   }

//   const pct = duration ? Math.min(100, (progress / duration) * 100) : 0;

//   return (
//     <div
//       ref={wrapperRef}
//       className="w-full select-none overflow-hidden rounded-2xl border border-white/10 bg-black shadow-2xl"
//     >
//       {/* Video area */}
//       <div
//         className="relative aspect-video w-full bg-black"
//         onContextMenu={(e) => e.preventDefault()}
//         onDoubleClick={toggleFullscreen}
//       >
//         <div ref={mountRef} className="pointer-events-none absolute inset-0 h-full w-full" />

//         {/* Transparent click-catcher, active even while playing, so no direct
//             interaction ever reaches the underlying YouTube iframe. */}
//         <button
//           type="button"
//           aria-label={wantPlaying ? "Pause" : "Play"}
//           onClick={togglePlay}
//           className="absolute inset-0 h-full w-full cursor-pointer"
//           tabIndex={showCover ? -1 : 0}
//         />

//         {/* Opaque cover: hides YouTube's own idle / paused / ended screen entirely */}
//         {showCover && (
//           <div
//             className="absolute inset-0 flex items-center justify-center bg-black"
//             style={{
//               backgroundImage: `linear-gradient(to top, rgba(0,0,0,0.75), rgba(0,0,0,0.35)), url(https://img.youtube.com/vi/${videoId}/hqdefault.jpg)`,
//               backgroundSize: "cover",
//               backgroundPosition: "center",
//             }}
//           >
//             <button
//               type="button"
//               onClick={togglePlay}
//               disabled={!ready}
//               aria-label="Play"
//               className="flex h-16 w-16 items-center justify-center rounded-full bg-white/95 text-black shadow-xl transition hover:scale-105 hover:bg-white disabled:opacity-60 sm:h-20 sm:w-20"
//             >
//               {!ready ? (
//                 <Loader2 className="h-7 w-7 animate-spin sm:h-8 sm:w-8" />
//               ) : (
//                 <Play className="ml-1 h-7 w-7 sm:h-8 sm:w-8" fill="currentColor" />
//               )}
//             </button>
//           </div>
//         )}

//         {showBufferingSpinner && (
//           <div className="absolute inset-0 flex items-center justify-center bg-black/20">
//             <Loader2 className="h-9 w-9 animate-spin text-white/90" />
//           </div>
//         )}
//       </div>

//       {/* Controls bar */}
//       <div className="flex flex-col gap-1.5 bg-[#0c0c0e] px-4 py-3">
//         {/* Progress row */}
//         <div className="flex items-center gap-2.5">
//           <span className="w-10 shrink-0 text-right text-[11px] tabular-nums text-white/60">
//             {formatTime(progress)}
//           </span>
//           <input
//             type="range"
//             min={0}
//             max={duration || 0}
//             step={0.1}
//             value={progress}
//             onChange={seek}
//             disabled={!ready}
//             className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full outline-none disabled:cursor-default"
//             style={{
//               background: `linear-gradient(to right, #3b82f6 ${pct}%, rgba(255,255,255,0.18) ${pct}%)`,
//             }}
//           />
//           <span className="w-10 shrink-0 text-[11px] tabular-nums text-white/60">
//             {formatTime(duration)}
//           </span>
//         </div>

//         {/* Buttons row */}
//         <div className="flex items-center justify-between">
//           <div className="flex items-center gap-1">
//             <button
//               onClick={togglePlay}
//               disabled={!ready}
//               className="flex h-8 w-8 items-center justify-center rounded-full text-white transition hover:bg-white/10 disabled:opacity-40"
//             >
//               {wantPlaying ? <Pause className="h-4 w-4" fill="currentColor" /> : <Play className="ml-0.5 h-4 w-4" fill="currentColor" />}
//             </button>

//             <div
//               className="flex items-center"
//               onMouseEnter={() => setShowVolume(true)}
//               onMouseLeave={() => setShowVolume(false)}
//             >
//               <button
//                 onClick={toggleMute}
//                 className="flex h-8 w-8 items-center justify-center rounded-full text-white transition hover:bg-white/10"
//               >
//                 {muted || volume === 0 ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
//               </button>
//               <div className={`overflow-hidden transition-all duration-200 ${showVolume ? "w-20 opacity-100" : "w-0 opacity-0"}`}>
//                 <input
//                   type="range"
//                   min={0}
//                   max={100}
//                   value={muted ? 0 : volume}
//                   onChange={changeVolume}
//                   className="h-1.5 w-16 cursor-pointer appearance-none rounded-full accent-blue-500 outline-none"
//                 />
//               </div>
//             </div>
//           </div>

//           <div className="flex items-center gap-2">
//             <select
//               value={speed}
//               onChange={(e) => changeSpeed(Number(e.target.value))}
//               className="cursor-pointer rounded-md border border-white/10 bg-white/5 px-2 py-1 text-[11px] font-medium text-white/80 outline-none transition hover:bg-white/10"
//             >
//               {[0.5, 0.75, 1, 1.25, 1.5, 1.75, 2].map((r) => (
//                 <option key={r} value={r} className="bg-[#111] text-white">
//                   {r}x
//                 </option>
//               ))}
//             </select>
//             <button
//               onClick={toggleFullscreen}
//               className="flex h-8 w-8 items-center justify-center rounded-full text-white transition hover:bg-white/10"
//             >
//               {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
//             </button>
//           </div>
//         </div>
//       </div>

//       <style jsx>{`
//         input[type="range"]::-webkit-slider-thumb {
//           -webkit-appearance: none;
//           appearance: none;
//           width: 12px;
//           height: 12px;
//           border-radius: 9999px;
//           background: #fff;
//           box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.6);
//           cursor: pointer;
//         }
//         input[type="range"]::-moz-range-thumb {
//           width: 12px;
//           height: 12px;
//           border: none;
//           border-radius: 9999px;
//           background: #fff;
//           box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.6);
//           cursor: pointer;
//         }
//       `}</style>
//     </div>
//   );
// }



"use client";

/**
 * Google Drive based video player.
 *
 * In your /admin page: whatever field currently takes the YouTube ID/link,
 * just paste the Google Drive share link there instead (or the file ID directly).
 * This component extracts the file ID automatically, so you don't need to
 * change your admin form at all — just what gets pasted into it.
 *
 * Accepts any of these as `driveUrlOrId`:
 *   - https://drive.google.com/file/d/FILE_ID/view?usp=sharing
 *   - https://drive.google.com/open?id=FILE_ID
 *   - just the FILE_ID itself
 */

function extractDriveFileId(input: string): string | null {
  if (!input) return null;
  const trimmed = input.trim();

  // Pattern: /file/d/FILE_ID/
  const fileMatch = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (fileMatch) return fileMatch[1];

  // Pattern: ?id=FILE_ID or &id=FILE_ID
  const idParamMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (idParamMatch) return idParamMatch[1];

  // Already just a raw ID (Drive IDs are typically 25+ chars, alphanumeric/-/_)
  if (/^[a-zA-Z0-9_-]{10,}$/.test(trimmed)) return trimmed;

  return null;
}

export default function ProtectedPlayer({
  driveUrlOrId,
}: {
  driveUrlOrId: string;
}) {
  const fileId = extractDriveFileId(driveUrlOrId);

  if (!fileId) {
    return (
      <div className="w-full aspect-video rounded-2xl border border-white/10 bg-black flex items-center justify-center text-white/60 text-sm">
        Invalid video link
      </div>
    );
  }

  return (
    <div
      className="relative w-full overflow-hidden rounded-2xl border border-white/10 bg-black shadow-2xl"
      onContextMenu={(e) => e.preventDefault()}
    >
      <div className="relative aspect-video w-full">
        <iframe
          className="h-full w-full"
          src={`https://drive.google.com/file/d/${fileId}/preview`}
          title="Video player"
          allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
          allowFullScreen
        />
        {/*
          Invisible block over Drive's top-right corner where the
          "Open in new window" / popout icon sits, so a stray click
          can't open the video in a separate drive.google.com tab
          (which would expose a shareable link).
          Sized as a % of the player, not fixed px, so it still covers
          the icon at any screen size — small player or big modal.
          Doesn't touch the main play/seek/fullscreen controls below it.
        */}
        <div
          className="pointer-events-auto absolute right-0 top-0 h-[15%] w-[15%] min-h-[44px] min-w-[56px]"
          title="Not accessible"
        />
      </div>
    </div>
  );
}