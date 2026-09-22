"use client";

import { useEffect, useRef, useState } from "react";

interface ErrorPageVideoProps {
  mediaLabel: string;
  playLabel: string;
  pauseLabel: string;
}

export default function ErrorPageVideo({
  mediaLabel,
  playLabel,
  pauseLabel,
}: ErrorPageVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");

    if (!video) return;

    const updateState = () => setIsPaused(video.paused);
    const respectMotionPreference = ({ matches }: MediaQueryListEvent | MediaQueryList) => {
      if (matches) video.pause();
      updateState();
    };

    video.addEventListener("play", updateState);
    video.addEventListener("pause", updateState);
    motionPreference.addEventListener("change", respectMotionPreference);
    respectMotionPreference(motionPreference);

    return () => {
      video.removeEventListener("play", updateState);
      video.removeEventListener("pause", updateState);
      motionPreference.removeEventListener("change", respectMotionPreference);
    };
  }, []);

  const togglePlayback = async () => {
    const video = videoRef.current;

    if (!video) return;

    if (video.paused) {
      try {
        await video.play();
      } catch {
        setIsPaused(true);
      }
    } else {
      video.pause();
    }
  };

  return (
    <div className="error-video__media">
      <video
        ref={videoRef}
        muted
        loop
        playsInline
        autoPlay
        preload="metadata"
        aria-label={mediaLabel}
      >
        <source
          src="/media/themes/maruderm/assets/campaign-popup/videos/section-clean-skin.webm"
          type="video/webm"
        />
      </video>
      <button
        className="error-video__control"
        type="button"
        aria-label={isPaused ? playLabel : pauseLabel}
        aria-pressed={isPaused}
        onClick={togglePlayback}
      >
        <span aria-hidden="true">{isPaused ? "▶" : "Ⅱ"}</span>
      </button>
    </div>
  );
}
