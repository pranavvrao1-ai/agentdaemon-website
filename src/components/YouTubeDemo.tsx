"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { Picture } from "./Picture";

/**
 * Shows the video's thumbnail (hosted here) and only loads YouTube — via youtube-nocookie.com — after a click,
 * so visitors who never press play make no request to Google.
 */
export function YouTubeDemo({ id, thumb, title }: { id: string; thumb: string; title: string }) {
  const [playing, setPlaying] = useState(false);

  if (playing) {
    return (
      <iframe
        className="yt"
        src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
        title={title}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
      />
    );
  }

  return (
    <button type="button" className="yt yt--facade" onClick={() => setPlaying(true)} aria-label={`Play video: ${title}`}>
      <Picture src={thumb} width={1280} height={577} alt="" sizes="(min-width: 60rem) 680px, 92vw" />
      <span className="yt__play" aria-hidden="true">
        <Play size={22} fill="currentColor" />
      </span>
      <span className="yt__label" aria-hidden="true">Play walkthrough</span>
    </button>
  );
}
