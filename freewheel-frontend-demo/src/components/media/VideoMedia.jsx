import { useEffect, useState } from "react";
import { Play } from "lucide-react";
import "./video-media.css";

/* =================================
   REUSABLE VIDEO MEDIA

   source = { type: "youtube" | "instagram" | "file" | null, url, poster, title }
   variant:
     "background" — muted, looping, no controls, sits behind content (hero)
     "inline"     — normal player with controls (sections, modals)

   - Always muted when autoplaying (no autoplay audio).
   - Poster is always rendered underneath and stays if the video fails
     to load, the type is unsupported, or the visitor prefers reduced motion.
   - Instagram embeds cannot be used as silent backgrounds, so in
     "background" mode they show the poster with a play button that
     opens the embed inline.
================================= */

export function parseYouTubeId(url = "") {
  const m = url.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/);
  return m ? m[1] : null;
}

export function parseInstagram(url = "") {
  const m = url.match(/instagram\.com\/(p|reel|tv)\/([\w-]+)/);
  return m ? { kind: m[1], code: m[2] } : null;
}

function embedUrl(source, background) {
  if (source.type === "youtube") {
    const id = parseYouTubeId(source.url);
    if (!id) return null;
    const p = background
      ? `autoplay=1&mute=1&loop=1&playlist=${id}&controls=0&playsinline=1&rel=0&modestbranding=1&disablekb=1`
      : `rel=0&modestbranding=1&playsinline=1`;
    return `https://www.youtube-nocookie.com/embed/${id}?${p}`;
  }
  if (source.type === "instagram") {
    const ig = parseInstagram(source.url);
    return ig ? `https://www.instagram.com/${ig.kind}/${ig.code}/embed` : null;
  }
  return null;
}

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function VideoMedia({ source, variant = "inline", className = "" }) {
  const background = variant === "background";
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [activated, setActivated] = useState(false); // instagram-in-background click to play
  const reduced = prefersReducedMotion();

  const type = source?.type;
  const canBackground = type === "youtube" || type === "file";
  const showVideo = type && !failed && (!background || (canBackground && !reduced) || activated);
  const src = type === "file" ? source.url : embedUrl(source || {}, background && !activated);

  // Treat a video that never becomes ready as failed (poster remains)
  useEffect(() => {
    if (!showVideo || ready) return;
    const t = setTimeout(() => setFailed(true), 12000);
    return () => clearTimeout(t);
  }, [showVideo, ready]);

  return (
    <div className={`vm vm--${variant} ${ready ? "is-ready" : ""} ${className}`}>
      {source?.poster && <img className="vm-poster" src={source.poster} alt="" aria-hidden={background || undefined} />}

      {showVideo && src && type === "file" && (
        <video
          className="vm-media"
          src={src}
          poster={source.poster}
          muted
          loop={background}
          autoPlay={background}
          playsInline
          controls={!background}
          preload={background ? "auto" : "metadata"}
          onCanPlay={() => setReady(true)}
          onError={() => setFailed(true)}
          aria-hidden={background || undefined}
          title={source.title}
        />
      )}

      {showVideo && src && type !== "file" && (
        <iframe
          className={`vm-media vm-frame vm-frame--${type}`}
          src={src}
          title={source.title || "Video"}
          loading={background ? "eager" : "lazy"}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          referrerPolicy="strict-origin-when-cross-origin"
          onLoad={() => setReady(true)}
          tabIndex={background ? -1 : 0}
          aria-hidden={background || undefined}
          allowFullScreen={!background}
        />
      )}

      {background && type === "instagram" && !activated && !failed && (
        <button type="button" className="vm-play" onClick={() => setActivated(true)}>
          <Play size={18} /> WATCH VIDEO
        </button>
      )}
    </div>
  );
}

export default VideoMedia;
