"use client";

import { useEffect, useRef, useState } from "react";

const youtubeId = (url?: string) => url?.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/)?.[1];
const isFile = (url?: string) => !!url && /\.(mp4|webm|mov)(\?|#|$)/i.test(url);

/** Wait for the page to finish loading (and, on phones, a moment more) so the video never competes with the banner photo. */
function useStartWhenIdle(enabled: boolean) {
  const [go, setGo] = useState(false);
  useEffect(() => {
    if (!enabled || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (conn && (conn.saveData === true || /(^|\b)(slow-2g|2g)\b/.test(conn.effectiveType ?? ""))) return;
    // Start as soon as the page is interactive (not after every image has loaded): the banner photo is preloaded.
    const delay = window.matchMedia("(min-width: 768px)").matches ? 0 : 400;
    let t = 0;
    const arm = () => (t = window.setTimeout(() => setGo(true), delay));
    if (document.readyState !== "loading") arm();
    else window.addEventListener("DOMContentLoaded", arm, { once: true });
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("DOMContentLoaded", arm);
    };
  }, [enabled]);
  return go;
}

/**
 * Background video for the home banner, on phones, tablets and computers.
 *
 * The real banner photo is always underneath. The video only fades in once
 * the browser reports that it is actually playing; if it fails, stalls or
 * never starts, it is removed and the photo stays (no black box, no spinner).
 *
 * Order of preference:
 * 1. `files`: self-hosted video (WebM and/or MP4 in /public). Plays natively
 *    everywhere, muted, looping and inline, and is what we can verify.
 * 2. `url` as a video file (.mp4/.webm link, e.g. from the CMS): same player.
 * 3. `url` as a YouTube link: YouTube's player, shown only while YouTube
 *    reports "playing" (so its spinner and buttons never cover the headline),
 *    removed if YouTube reports an error. YouTube can refuse to play (bot
 *    checks, ad blockers, autoplay rules), so a file is preferred.
 */
export function HeroVideo({ url, files, onPlaying }: { url?: string; files?: { mp4?: string; webm?: string }; onPlaying?: () => void }) {
  const sources = files?.mp4 || files?.webm ? files : isFile(url) ? { [url!.toLowerCase().includes(".webm") ? "webm" : "mp4"]: url } : undefined;
  if (sources) return <FileVideo sources={sources as { mp4?: string; webm?: string }} onPlaying={onPlaying} />;
  if (youtubeId(url)) return <YouTubeVideo id={youtubeId(url)!} onPlaying={onPlaying} />;
  return null;
}

function FileVideo({ sources, onPlaying }: { sources: { mp4?: string; webm?: string }; onPlaying?: () => void }) {
  const go = useStartWhenIdle(true);
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!go || !v) return;
    // Muted must be set as a property before play() for autoplay to be allowed (React does not reliably set the attribute).
    v.muted = true;
    v.defaultMuted = true;
    v.playsInline = true;
    v.play().catch(() => {
      // Autoplay refused (e.g. iPhone low power mode): keep the photo.
      setFailed(true);
    });
    // Nothing after 12 s: give up quietly.
    const t = window.setTimeout(() => {
      if (v.currentTime === 0) setFailed(true);
    }, 12000);
    // Pause while the banner is off screen.
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => {});
      else v.pause();
    });
    io.observe(v);
    return () => {
      window.clearTimeout(t);
      io.disconnect();
    };
  }, [go]);

  if (!go || failed) return null;
  return (
    <video
      ref={ref}
      aria-hidden="true"
      tabIndex={-1}
      muted
      loop
      playsInline
      preload="auto"
      disablePictureInPicture
      onPlaying={() => {
        setPlaying(true);
        onPlaying?.();
      }}
      onError={() => setFailed(true)}
      data-hero-video={playing ? "playing" : "loading"}
      className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-[1.2s] ${playing ? "opacity-100" : "opacity-0"}`}
    >
      {sources.webm ? <source src={sources.webm} type="video/webm" onError={() => !sources.mp4 && setFailed(true)} /> : null}
      {sources.mp4 ? <source src={sources.mp4} type="video/mp4" onError={() => setFailed(true)} /> : null}
    </video>
  );
}

/* The YouTube banner film opens on black and a logo/statue shot, and ends on a white logo card: play 2 s to 47 s. */
const YT_START = 2;
const YT_END = 47;

function YouTubeVideo({ id, onPlaying }: { id: string; onPlaying?: () => void }) {
  const go = useStartWhenIdle(true);
  const frame = useRef<HTMLIFrameElement>(null);
  // Shown only while YouTube reports "playing" (state 1). While loading, buffering, paused or looping, YouTube draws
  // its own spinner/buttons in the centre, so the player is hidden then and the banner photo shows.
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!go) return;
    const send = (func: string, args: unknown[] = []) =>
      frame.current?.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args, id: 1, channel: "widget" }), "*");
    const onMessage = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow || typeof e.data !== "string") return;
      try {
        const d = JSON.parse(e.data) as { event?: string; info?: number | { playerState?: number } | null };
        if (d.event === "onError") return setFailed(true);
        const state = typeof d.info === "number" ? d.info : d.info && typeof d.info === "object" ? d.info.playerState : undefined;
        if (state === undefined) return;
        if (state === 0) {
          // Ended (at YT_END): loop without a playlist, so YouTube never shows its previous/next buttons.
          send("seekTo", [YT_START, true]);
          send("playVideo");
        }
        setPlaying(state === 1);
      } catch {
        /* not a player message */
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [go]);

  useEffect(() => {
    if (playing) onPlaying?.();
  }, [playing, onPlaying]);

  const listen = () => {
    // Ask the player for state updates (repeated: it ignores messages until it is ready).
    let n = 0;
    const ping = () => {
      frame.current?.contentWindow?.postMessage(JSON.stringify({ event: "listening", id: 1, channel: "widget" }), "*");
      if (++n < 20) window.setTimeout(ping, 400);
    };
    ping();
  };

  if (!go || failed) return null;
  const origin = encodeURIComponent(window.location.origin);
  const src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&controls=0&rel=0&playsinline=1&modestbranding=1&disablekb=1&iv_load_policy=3&fs=0&cc_load_policy=0&start=${YT_START}&end=${YT_END}&enablejsapi=1&origin=${origin}`;
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden [container-type:size] transition-opacity duration-700 ${playing ? "visible opacity-100" : "invisible opacity-0"}`}>
      <iframe
        ref={frame}
        src={src}
        title="Jiveh Aesthetics video"
        tabIndex={-1}
        allow="autoplay; encrypted-media; picture-in-picture"
        referrerPolicy="strict-origin-when-cross-origin"
        onLoad={listen}
        // The YouTube video is a widescreen film (about 2.39:1) with black bars baked into its 16:9 frame. Sizing the
        // player so its 2.4:1 picture area covers the banner pushes those bars outside the clipped box.
        className="pointer-events-none absolute left-1/2 top-1/2 h-[max(56.25cqw,135cqh)] w-[max(100cqw,240cqh)] -translate-x-1/2 -translate-y-1/2 border-0"
      />
      {/* A transparent layer over the player, so it can never be hovered or clicked. */}
      <div className="absolute inset-0" />
    </div>
  );
}
