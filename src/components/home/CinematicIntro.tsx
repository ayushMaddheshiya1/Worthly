"use client";

import React, { useRef, useState, useEffect } from "react";
import { ChevronDown, Pause, Play, Volume2, VolumeX, RotateCcw } from "lucide-react";

export default function CinematicIntro() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Ensure autoplay initiates cleanly
    const attemptPlay = () => {
      video.play().catch((err) => {
        console.log("Autoplay was prevented by browser policy:", err);
        setIsPlaying(false);
      });
    };

    attemptPlay();
  }, []);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      video.play();
      setIsPlaying(true);
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const handleRestart = () => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = 0;
    video.play();
    setIsPlaying(true);
  };

  const scrollToContent = () => {
    const el = document.getElementById("explore");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section
      className="w-full h-[calc(100vh-4rem)] min-h-[580px] max-h-[860px] relative overflow-hidden bg-transparent flex items-center justify-center select-none"
      aria-label="Worthly Cinematic Reveal Video"
    >
      {/* Background artwork layer for seamless continuity with body */}
      <div
        className="absolute inset-0 bg-cover bg-right-top md:bg-center bg-no-repeat pointer-events-none"
        style={{
          backgroundImage: "url('/images/bg-metallic.jpg')",
          filter: "contrast(1.15) brightness(0.88)",
          opacity: 0.48,
        }}
      />

      {/* Cinematic Video Element with screen blend and zero-edge bottom gradient mask */}
      <video
        ref={videoRef}
        src="/videos/WORTHLY_reveal_1440p_120fps_small.mp4"
        autoPlay
        loop
        muted={isMuted}
        playsInline
        preload="auto"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        className="absolute inset-0 w-full h-full object-cover mix-blend-screen"
        style={{
          maskImage: "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 75%, rgba(0,0,0,0) 100%)",
          WebkitMaskImage: "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 75%, rgba(0,0,0,0) 100%)",
        }}
      />

      {/* Seamless Ambient Lighting & Transition with Zero Line of Demarcation */}
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-[#0a0b0d] via-transparent to-black/30" />
      <div className="absolute inset-x-0 bottom-0 h-44 pointer-events-none bg-gradient-to-b from-transparent via-[#0a0b0d]/70 to-[#0a0b0d]" />

      {/* Top Banner Status & Controls */}
      <div className="absolute top-5 left-6 right-6 flex items-center justify-between z-20 pointer-events-auto">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-pill bg-black/60 border border-white/10 backdrop-blur-md shadow-lg">
          <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
          <span className="text-2xs font-semibold uppercase tracking-widest text-text-muted">
            Worthly • Cinematic Reveal
          </span>
        </div>

        {/* Video Player Action Bar */}
        <div className="flex items-center gap-2">
          {/* Mute / Unmute */}
          <button
            onClick={toggleMute}
            className="px-3 py-1.5 rounded-pill bg-black/60 hover:bg-black/80 border border-white/10 hover:border-white/20 text-xs text-text-secondary hover:text-white transition-all backdrop-blur-md flex items-center gap-1.5 shadow-lg"
            title={isMuted ? "Unmute Audio" : "Mute Audio"}
            aria-label={isMuted ? "Unmute Audio" : "Mute Audio"}
          >
            {isMuted ? (
              <>
                <VolumeX className="h-3.5 w-3.5 text-text-muted" />
                <span className="text-2xs">Muted</span>
              </>
            ) : (
              <>
                <Volume2 className="h-3.5 w-3.5 text-primary" />
                <span className="text-2xs text-white">Audio On</span>
              </>
            )}
          </button>

          {/* Restart */}
          <button
            onClick={handleRestart}
            className="p-1.5 rounded-pill bg-black/60 hover:bg-black/80 border border-white/10 hover:border-white/20 text-text-secondary hover:text-white transition-all backdrop-blur-md shadow-lg"
            title="Replay from start"
            aria-label="Replay from start"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          {/* Pause / Resume */}
          <button
            onClick={togglePlay}
            className="px-3 py-1.5 rounded-pill bg-black/60 hover:bg-black/80 border border-white/10 hover:border-white/20 text-xs text-text-secondary hover:text-white transition-all backdrop-blur-md flex items-center gap-1.5 shadow-lg"
            title={isPlaying ? "Pause Video" : "Play Video"}
            aria-label={isPlaying ? "Pause Video" : "Play Video"}
          >
            {isPlaying ? (
              <>
                <Pause className="h-3.5 w-3.5" />
                <span className="text-2xs">Pause</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 fill-white text-white" />
                <span className="text-2xs">Play</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Bottom Scroll Prompt */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 pointer-events-auto">
        <button
          onClick={scrollToContent}
          className="group flex flex-col items-center gap-1 text-2xs font-medium uppercase tracking-widest text-text-muted hover:text-primary transition-colors focus:outline-none"
        >
          <span>Scroll to explore platform</span>
          <ChevronDown className="h-4 w-4 animate-bounce text-primary" />
        </button>
      </div>
    </section>
  );
}
