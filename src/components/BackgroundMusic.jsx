import { useEffect, useRef, useState } from "react";
import backgroundMusic from "../bgm/Floating Dream.ogg";

export default function BackgroundMusic() {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = 0.25;
    }
  }, []);

  function togglePlayback() {
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.paused) {
      audio.play().catch((error) => {
        if (error.name !== "NotAllowedError") {
          setHasError(true);
        }
      });
    } else {
      audio.pause();
    }
  }

  return (
    <>
      <audio
        ref={audioRef}
        src={backgroundMusic}
        autoPlay
        loop
        preload="auto"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onError={() => setHasError(true)}
      />
      <button
        className="background-music-control"
        type="button"
        onClick={togglePlayback}
        disabled={hasError}
        aria-label={
          hasError
            ? "Background music unavailable"
            : `${isPlaying ? "Pause" : "Play"} background music`
        }
        aria-pressed={isPlaying}
        title={hasError ? "Background music unavailable" : "Floating Dream"}
      >
        {hasError ? "MUSIC UNAVAILABLE" : isPlaying ? "MUSIC ON" : "PLAY MUSIC"}
      </button>
    </>
  );
}
