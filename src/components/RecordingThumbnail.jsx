import React, { useCallback, useEffect, useRef, useState } from "react";
import { Film } from "lucide-react";
import { api } from "../services/api";
import { isVimeoPlayer } from "../services/videoSource";

export function vimeoOembedUrl(playerUrl) {
  if (!isVimeoPlayer(playerUrl)) return null;
  const player = new URL(playerUrl);
  const id = player.pathname.split("/").pop();
  const hash = player.searchParams.get("h");
  if (hash && !/^[a-zA-Z0-9]+$/.test(hash)) return null;
  const videoUrl = `https://vimeo.com/${id}${hash ? `/${hash}` : ""}`;
  return `https://vimeo.com/api/oembed.json?${new URLSearchParams({ url: videoUrl, width: "640" })}`;
}

export function useRecordingDurations() {
  const [durations, setDurations] = useState({});
  const onDuration = useCallback((id, seconds) => {
    if (!Number.isFinite(seconds) || seconds <= 0) return;
    setDurations(current => current[id] === seconds ? current : { ...current, [id]: seconds });
  }, []);
  return [durations, onDuration];
}

export function RecordingThumbnail({ videoId, onDuration }) {
  const root = useRef(null);
  const [visible, setVisible] = useState(false);
  const [preview, setPreview] = useState(null);
  const [frameReady, setFrameReady] = useState(false);

  useEffect(() => {
    setVisible(false); setPreview(null); setFrameReady(false);
    if (!videoId || !root.current) return;
    if (typeof IntersectionObserver === "undefined") { setVisible(true); return; }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { setVisible(true); observer.disconnect(); }
    }, { rootMargin: "150px" });
    observer.observe(root.current);
    return () => observer.disconnect();
  }, [videoId]);

  useEffect(() => {
    if (!visible || !videoId) return;
    const controller = new AbortController();
    async function load() {
      try {
        const result = await api.videos.playback(videoId, { signal: controller.signal });
        if (controller.signal.aborted || !result?.url) return;
        if (!isVimeoPlayer(result.url)) {
          setPreview({ type: "video", url: result.url });
          return;
        }
        const endpoint = vimeoOembedUrl(result.url);
        if (!endpoint) return;
        const response = await fetch(endpoint, { signal: controller.signal, credentials: "omit" });
        if (!response.ok) return;
        const payload = await response.json();
        if (!controller.signal.aborted && Number.isFinite(payload.duration) && payload.duration > 0) onDuration?.(videoId, payload.duration);
        const imageUrl = new URL(payload.thumbnail_url);
        if (!controller.signal.aborted && imageUrl.protocol === "https:" && (imageUrl.hostname === "vimeocdn.com" || imageUrl.hostname.endsWith(".vimeocdn.com"))) setPreview({ type: "image", url: imageUrl.href });
      } catch { /* Keep the neutral placeholder when a preview is unavailable. */ }
    }
    load();
    return () => controller.abort();
  }, [videoId, visible, onDuration]);

  return <span ref={root} aria-hidden="true" className="absolute inset-0 grid place-items-center overflow-hidden bg-elevated text-subtle/50">
    <Film size={24} />
    {preview?.type === "image" && <img src={preview.url} alt="" loading="lazy" onLoad={() => setFrameReady(true)} onError={() => setPreview(null)} className={`absolute inset-0 size-full object-cover ${frameReady ? "opacity-100" : "opacity-0"}`} />}
    {preview?.type === "video" && <video src={preview.url} muted playsInline preload="metadata" tabIndex={-1} onLoadedMetadata={event => onDuration?.(videoId, event.currentTarget.duration)} onLoadedData={() => setFrameReady(true)} onError={() => setPreview(null)} className={`absolute inset-0 size-full object-cover ${frameReady ? "opacity-100" : "opacity-0"}`} />}
  </span>;
}
