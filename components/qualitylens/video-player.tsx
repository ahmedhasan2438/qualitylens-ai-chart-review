"use client";

import { Captions, CaptionsOff, Maximize, Minimize, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";

/** Minutes and seconds. */
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const control =
  "grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-white transition-colors duration-150 hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-white";

/**
 * A poster with one Play button, then controls in a bar under the picture, where they never cover the captions.
 * Nothing downloads before a click. `seconds` fills the clock until the video's own length is known.
 */
export function VideoPlayer({ src, poster, captions, title, seconds }: { src: string; poster: string; captions: string; title: string; seconds: number }) {
  const frame = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const playButton = useRef<HTMLButtonElement>(null);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [length, setLength] = useState(seconds);
  const [muted, setMuted] = useState(false);
  const [subtitled, setSubtitled] = useState(true);
  const [line, setLine] = useState("");
  const [full, setFull] = useState(false);

  useEffect(() => {
    const change = () => setFull(document.fullscreenElement === frame.current);
    document.addEventListener("fullscreenchange", change);
    return () => document.removeEventListener("fullscreenchange", change);
  }, []);

  // The browser's own captions are tiny on phones, so the page draws them from the same file.
  useEffect(() => {
    const v = video.current;
    const track = v?.textTracks[0];
    if (!v || !track) return;
    track.mode = "hidden";
    const cue = () => setLine((track.activeCues?.[0] as VTTCue | undefined)?.text ?? "");
    // iPhone's full screen shows only the video, so there the browser draws them.
    const enter = () => void (track.mode = subtitled ? "showing" : "hidden");
    const leave = () => void (track.mode = "hidden");
    track.addEventListener("cuechange", cue);
    v.addEventListener("webkitbeginfullscreen", enter);
    v.addEventListener("webkitendfullscreen", leave);
    return () => {
      track.removeEventListener("cuechange", cue);
      v.removeEventListener("webkitbeginfullscreen", enter);
      v.removeEventListener("webkitendfullscreen", leave);
    };
  }, [subtitled]);

  // The Play button on the poster goes away, so keyboard focus moves to the one in the bar.
  useEffect(() => {
    if (started) playButton.current?.focus({ preventScroll: true });
  }, [started]);

  const toggle = () => {
    const v = video.current;
    if (!v) return;
    setStarted(true);
    // If the browser refuses to play, the button still says Play.
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };

  const toggleFull = () => {
    if (document.fullscreenElement) return void document.exitFullscreen();
    if (frame.current?.requestFullscreen) return void frame.current.requestFullscreen().catch(() => {});
    // iPhone only lets the video itself fill the screen.
    (video.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null)?.webkitEnterFullscreen?.();
  };

  return (
    <div ref={frame} role="group" aria-label={title} className="flex flex-col overflow-hidden rounded-2xl bg-slate-900 ring-1 ring-slate-900/10 sm:rounded-3xl dark:ring-white/15 [&:fullscreen]:rounded-none">
      <div className={full ? "relative min-h-0 flex-1" : "relative aspect-video"}>
        <video
          ref={video}
          src={src}
          poster={poster}
          width={1920}
          height={1080}
          preload="none"
          playsInline
          onClick={toggle}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => setLength(Math.round(e.currentTarget.duration))}
          onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
          className="block size-full object-contain"
        >
          <track kind="captions" src={captions} srcLang="en" label="English" />
        </video>
        {!started && (
          // The whole poster plays it.
          <button type="button" onClick={toggle} className="group absolute inset-0 flex cursor-pointer items-end p-3 focus-visible:-outline-offset-4 sm:p-8">
            <span className="inline-flex min-h-11 items-center gap-2.5 rounded-full bg-teal-700 px-5 font-medium text-white transition-[background-color,transform] duration-150 group-hover:bg-teal-800 group-active:scale-[0.97] motion-reduce:transition-none sm:min-h-14 sm:px-7 sm:text-lg">
              <Play className="size-5 fill-current" aria-hidden />
              Play video
              <span className="tabular-nums">{clock(seconds)}</span>
            </span>
          </button>
        )}
        {started && subtitled && line && (
          <p className="pointer-events-none absolute inset-x-0 bottom-[4%] mx-auto w-fit max-w-[92%] rounded-lg bg-slate-900/95 px-4 py-1.5 text-center text-lg font-medium text-balance text-white max-sm:hidden lg:text-xl">{line}</p>
        )}
      </div>
      {/* On phones the captions sit under the picture, at a size you can read. */}
      {started && subtitled && <p className="grid min-h-16 place-items-center px-4 pt-2 text-center leading-snug font-medium text-balance text-white sm:hidden">{line}</p>}
      <div className="flex items-center gap-1 px-2 py-1 sm:gap-2 sm:px-4 sm:py-2">
        <button ref={playButton} type="button" onClick={toggle} aria-label={playing ? "Pause" : "Play"} className={control}>
          {playing ? <Pause className="size-5 fill-current" aria-hidden /> : <Play className="size-5 fill-current" aria-hidden />}
        </button>
        <input
          type="range"
          min={0}
          max={length}
          step={0.1}
          value={time}
          disabled={!started}
          onChange={(e) => {
            const t = Number(e.target.value);
            setTime(t);
            if (video.current) video.current.currentTime = t;
          }}
          aria-label="Position in the video"
          aria-valuetext={`${clock(time)} of ${clock(length)}`}
          className="h-11 min-w-0 flex-1 cursor-pointer accent-teal-400 focus-visible:outline-2 focus-visible:outline-white disabled:cursor-default"
        />
        <span className="shrink-0 px-1 text-sm text-slate-200 tabular-nums">
          {clock(time)}
          <span className="max-sm:hidden"> / {clock(length)}</span>
        </span>
        <button type="button" onClick={() => setSubtitled(!subtitled)} aria-label="Captions" aria-pressed={subtitled} className={control}>
          {subtitled ? <Captions className="size-5" aria-hidden /> : <CaptionsOff className="size-5" aria-hidden />}
        </button>
        <button type="button" onClick={() => video.current && (video.current.muted = !muted)} aria-label="Mute" aria-pressed={muted} className={control}>
          {muted ? <VolumeX className="size-5" aria-hidden /> : <Volume2 className="size-5" aria-hidden />}
        </button>
        <button type="button" onClick={toggleFull} aria-label={full ? "Leave full screen" : "Full screen"} className={control}>
          {full ? <Minimize className="size-5" aria-hidden /> : <Maximize className="size-5" aria-hidden />}
        </button>
      </div>
    </div>
  );
}
