import { useEffect, useMemo, useRef, useState } from "react";
import memo from "../data/memo.json";
import televisionImage from "../assets/analogue_tv.webp";
import clip12_1 from "../../output/clips_720p/12.1.mp4";
import clip12_2 from "../../output/clips_720p/12.2.mp4";
import clip12_3 from "../../output/clips_720p/12.3.mp4";
import clip12_4 from "../../output/clips_720p/12.4.mp4";
import clip12_5 from "../../output/clips_720p/12.5.mp4";
import clip12_6 from "../../output/clips_720p/12.6.mp4";
import clip12_7 from "../../output/clips_720p/12.7.mp4";
import clip12_8 from "../../output/clips_720p/12.8.mp4";
import clip12_9 from "../../output/clips_720p/12.9.mp4";
import clip12_10 from "../../output/clips_720p/12.10.mp4";
import clip12_11 from "../../output/clips_720p/12.11.mp4";
import "../styles/memo.css";

const MIN_DROP_COUNT = 12;

const VIDEO_CLIPS = [
  { label: "12.1", src: clip12_1 },
  { label: "12.2", src: clip12_2 },
  { label: "12.3", src: clip12_3 },
  { label: "12.4", src: clip12_4 },
  { label: "12.5", src: clip12_5 },
  { label: "12.6", src: clip12_6 },
  { label: "12.7", src: clip12_7 },
  { label: "12.8", src: clip12_8 },
  { label: "12.9", src: clip12_9 },
  { label: "12.10", src: clip12_10 },
  { label: "12.11", src: clip12_11 },
];

const TV_SCREENS = [
  {
    id: "top",
    initialClip: 0,
    style: {
      left: "44%",
      top: "17.7%",
      width: "33.2%",
      height: "22.1%",
      transform: "rotate(1deg)",
    },
  },
  {
    id: "mid-left",
    initialClip: 2,
    style: {
      left: "32.7%",
      top: "48.3%",
      width: "26.4%",
      height: "15.9%",
      transform: "rotate(2deg)",
    },
  },
  {
    id: "mid-right",
    initialClip: 4,
    style: {
      left: "65.4%",
      top: "48.8%",
      width: "21.2%",
      height: "18.5%",
      transform: "rotate(-0.6deg)",
    },
  },
  {
    id: "bot-left",
    initialClip: 7,
    style: {
      left: "20.5%",
      top: "74.1%",
      width: "28.9%",
      height: "20.4%",
      transform: "rotate(-0.4deg)",
    },
  },
  {
    id: "bot-right",
    initialClip: 9,
    style: {
      left: "67.6%",
      top: "74.9%",
      width: "24.4%",
      height: "19.6%",
      transform: "rotate(1deg)",
    },
  },
];

function TvScreen({ initialClip, style, isMuted, onToggleAudio }) {
  const [clipIndex, setClipIndex] = useState(initialClip);
  const videoRef = useRef(null);
  const currentClip = VIDEO_CLIPS[clipIndex];

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;

    video.muted = isMuted;
    let cleanupUnlock = null;

    video.play().catch(() => {
      if (!isMuted) {
        video.muted = true;
        video.play().catch(() => {});

        const unlock = () => {
          video.muted = false;
          video.play().catch(() => {});
          window.removeEventListener("pointerdown", unlock);
          window.removeEventListener("keydown", unlock);
        };
        window.addEventListener("pointerdown", unlock, { once: true });
        window.addEventListener("keydown", unlock, { once: true });
        cleanupUnlock = () => {
          window.removeEventListener("pointerdown", unlock);
          window.removeEventListener("keydown", unlock);
        };
      }
    });

    return () => cleanupUnlock?.();
  }, [clipIndex, isMuted]);

  function handleEnded() {
    setClipIndex((current) => (current + 1) % VIDEO_CLIPS.length);
  }

  return (
    <button
      type="button"
      className={`memo-tv-screen${isMuted ? "" : " is-audio-active"}`}
      style={style}
      aria-label={`${isMuted ? "Unmute" : "Mute"} ${currentClip.label}`}
      aria-pressed={!isMuted}
      onClick={onToggleAudio}
    >
      <video
        ref={videoRef}
        src={currentClip.src}
        muted={isMuted}
        autoPlay
        playsInline
        preload="metadata"
        onEnded={handleEnded}
      />
      <span className="memo-tv-audio-badge" aria-hidden="true">
        {isMuted ? "OFF" : "ON"}
      </span>
    </button>
  );
}

function formatTime(date = new Date()) {
  const pad = (value) => String(value).padStart(2, "0");
  const yy = String(date.getFullYear()).slice(-2);
  const mm = pad(date.getMonth() + 1);
  const dd = pad(date.getDate());
  const hh = pad(date.getHours());
  const min = pad(date.getMinutes());
  return `${yy}/${mm}/${dd}/${hh}-${min}`;
}

function normalizeMessage(entry) {
  if (typeof entry === "string") {
    const text = entry.trim();
    return text ? { name: "Anonymous", text, createdAt: "" } : null;
  }
  const text = entry?.text?.trim();
  if (!text) return null;
  return {
    name: entry.name?.trim() || "Anonymous",
    text,
    createdAt: entry.createdAt?.trim() || "",
  };
}

const INITIAL_MESSAGES = Array.isArray(memo.rainMessages)
  ? memo.rainMessages.map(normalizeMessage).filter(Boolean)
  : [];

function createRainDrops(messages) {
  if (messages.length === 0) return [];
  const count = Math.max(MIN_DROP_COUNT, messages.length);

  return Array.from({ length: count }, (_, index) => {
    const message = messages[index % messages.length];
    const duration = 12 + (index % 6) * 2;
    return {
      id: `${index}-${message.name}-${message.text}-${message.createdAt}`,
      ...message,
      style: {
        "--drop-x": `${6 + ((index * 19) % 58)}%`,
        "--drop-y": `${10 + ((index * 19) % 72)}%`,
        "--drop-duration": `${duration}s`,
        "--drop-delay": index === 0 ? "0s" : `${-((index * 3.7) % duration)}s`,
      },
    };
  });
}

export default function MemoPage() {
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [name, setName] = useState("");
  const [draft, setDraft] = useState("");
  const [activeAudioId, setActiveAudioId] = useState(TV_SCREENS[0].id);

  const drops = useMemo(() => createRainDrops(messages), [messages]);
  const trimmedDraft = draft.trim();

  function handleSubmit(event) {
    event.preventDefault();
    if (!trimmedDraft) return;

    const newMessage = {
      name: name.trim() || "Anonymous",
      text: trimmedDraft,
      createdAt: formatTime(),
    };
    setMessages((current) => [newMessage, ...current]);
    setDraft("");
  }

  return (
    <main className="memo-page" aria-label="Memo">
      <form className="memo-form" onSubmit={handleSubmit}>
        <input
          className="memo-input is-name"
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Name"
          aria-label="Your name"
          maxLength={24}
        />
        <input
          className="memo-input is-text"
          type="text"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Write a memo..."
          aria-label="Memo message"
          maxLength={60}
        />
        <button
          className="memo-submit"
          type="submit"
          disabled={!trimmedDraft}
        >
          Send
        </button>
      </form>

      <div className="memo-rain" aria-hidden="true">
        {drops.map(({ id, name: author, text, createdAt, style }) => (
          <div className="memo-rain-drop" key={id} style={style}>
            <div className="memo-rain-meta">
              <strong className="memo-rain-name">{author}</strong>
              {createdAt && <time className="memo-rain-time">{createdAt}</time>}
            </div>
            <span className="memo-rain-text">{text}</span>
          </div>
        ))}
      </div>

      <div className="memo-tv-stage">
        <img
          className="memo-image"
          src={televisionImage}
          alt={memo.imageAlt ?? "Analogue television"}
          draggable="false"
        />
        {TV_SCREENS.map((screen) => (
          <TvScreen
            key={screen.id}
            initialClip={screen.initialClip}
            style={screen.style}
            isMuted={activeAudioId !== screen.id}
            onToggleAudio={() =>
              setActiveAudioId((current) =>
                current === screen.id ? null : screen.id,
              )
            }
          />
        ))}
      </div>
    </main>
  );
}
