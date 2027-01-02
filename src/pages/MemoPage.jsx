import { useEffect, useRef, useState } from "react";
import memo from "../data/memo.json";
import televisionImage from "../assets/analogue_tv.webp";
import clip12_1 from "../../output/clips_480p/12.1.mp4";
import clip12_2 from "../../output/clips_480p/12.2.mp4";
import clip12_3 from "../../output/clips_480p/12.3.mp4";
import clip12_4 from "../../output/clips_480p/12.4.mp4";
import clip12_5 from "../../output/clips_480p/12.5.mp4";
import clip12_6 from "../../output/clips_480p/12.6.mp4";
import clip12_7 from "../../output/clips_480p/12.7.mp4";
import clip12_8 from "../../output/clips_480p/12.8.mp4";
import clip12_9 from "../../output/clips_480p/12.9.mp4";
import clip12_10 from "../../output/clips_480p/12.10.mp4";
import clip12_11 from "../../output/clips_480p/12.11.mp4";
import "../styles/memo.css";

const MIN_DROP_COUNT = 12;
const MESSAGE_API_URL = `${import.meta.env.BASE_URL}api/messages`;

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
      transform: "rotate(0deg)",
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
      transform: "rotate(1deg)",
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

function normalizeMessage(entry, index = 0) {
  if (typeof entry === "string") {
    const text = entry.trim();
    return text
      ? { id: `local-${index}`, name: "Anonymous", text, createdAt: "" }
      : null;
  }
  const text = entry?.text?.trim();
  if (!text) return null;
  return {
    id: String(entry.id ?? `local-${index}`),
    name: entry.name?.trim() || "Anonymous",
    text,
    createdAt: entry.createdAt?.trim() || "",
  };
}

const INITIAL_MESSAGES = Array.isArray(memo.rainMessages)
  ? memo.rainMessages.map((message, index) => normalizeMessage(message, index)).filter(Boolean)
  : [];

function createRainDrops(messages) {
  if (messages.length === 0) return [];
  const count = Math.max(MIN_DROP_COUNT, messages.length);

  return Array.from({ length: count }, (_, index) => {
    const message = messages[index % messages.length];
    return createRainDrop(message, index, `initial-${message.id}`);
  });
}

function createRainDrop(message, index, keyPrefix = message.id) {
  const duration = 12 + (index % 6) * 2;
  const delay =
    keyPrefix === message.id || index === 0
      ? "0s"
      : `${-((index * 3.7) % duration)}s`;
  return {
    ...message,
    messageId: message.id,
    id: `${keyPrefix}-${index}`,
    style: {
      "--drop-x": `${6 + ((index * 19) % 58)}%`,
      "--drop-y": `${10 + ((index * 19) % 72)}%`,
      "--drop-duration": `${duration}s`,
      "--drop-delay": delay,
    },
  };
}

function appendRainDrops(currentDrops, messages, startIndex) {
  const knownIds = new Set(currentDrops.map((drop) => drop.messageId));
  return [
    ...currentDrops,
    ...messages
      .filter((message) => !knownIds.has(message.id))
      .map((message, index) =>
        createRainDrop(message, startIndex + index, message.id),
      ),
  ].slice(-50);
}

function mergeMessages(currentMessages, incomingMessages) {
  const messagesById = new Map(
    currentMessages.map((message) => [message.id, message]),
  );

  incomingMessages.forEach((message) => {
    messagesById.set(message.id, message);
  });

  return Array.from(messagesById.values())
    .sort((first, second) => Number(first.id) - Number(second.id))
    .slice(-50);
}

function areMessagesEqual(first, second) {
  return (
    first.length === second.length &&
    first.every((message, index) => {
      const nextMessage = second[index];
      return (
        message.id === nextMessage.id &&
        message.name === nextMessage.name &&
        message.text === nextMessage.text &&
        message.createdAt === nextMessage.createdAt
      );
    })
  );
}

export default function MemoPage() {
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [drops, setDrops] = useState(() => createRainDrops(INITIAL_MESSAGES));
  const [name, setName] = useState("");
  const [draft, setDraft] = useState("");
  const [activeAudioId, setActiveAudioId] = useState(TV_SCREENS[0].id);
  const [messageStatus, setMessageStatus] = useState("");
  const [isSending, setIsSending] = useState(false);
  const hasLoadedFromDatabase = useRef(false);
  const knownMessageIds = useRef(new Set(INITIAL_MESSAGES.map((message) => message.id)));
  const nextDropIndex = useRef(Math.max(MIN_DROP_COUNT, INITIAL_MESSAGES.length));

  const trimmedDraft = draft.trim();

  useEffect(() => {
    let isMounted = true;
    let isLoading = false;

    async function loadMessages() {
      if (isLoading) return;
      isLoading = true;

      try {
        const response = await fetch(MESSAGE_API_URL, {
          cache: "no-store",
          headers: { Accept: "application/json" },
        });
        const payload = await response.json();
        if (!response.ok) {
          throw new Error(payload.error || "Unable to load messages.");
        }
        if (!Array.isArray(payload.messages)) {
          throw new Error("The message service returned an invalid response.");
        }

        const incomingMessages = payload.messages
          .map((message, index) => normalizeMessage(message, index))
          .filter(Boolean)
          .reverse();

        if (isMounted) {
          const isFirstLoad = !hasLoadedFromDatabase.current;
          hasLoadedFromDatabase.current = true;
          const newMessages = isFirstLoad
            ? incomingMessages
            : incomingMessages.filter(
                (message) => !knownMessageIds.current.has(message.id),
              );
          newMessages.forEach((message) =>
            knownMessageIds.current.add(message.id),
          );

          setMessages((currentMessages) => {
            const nextMessages = isFirstLoad
              ? incomingMessages
              : mergeMessages(currentMessages, incomingMessages);
            return areMessagesEqual(currentMessages, nextMessages)
              ? currentMessages
              : nextMessages;
          });
          if (isFirstLoad) {
            const initialDrops = createRainDrops(incomingMessages);
            setDrops(initialDrops);
            nextDropIndex.current = initialDrops.length;
          } else if (newMessages.length > 0) {
            const startIndex = nextDropIndex.current;
            nextDropIndex.current += newMessages.length;
            setDrops((currentDrops) =>
              appendRainDrops(currentDrops, newMessages, startIndex),
            );
          }
          setMessageStatus("");
        }
      } catch (error) {
        if (isMounted) {
          const message = error instanceof Error ? error.message : "Request failed.";
          setMessageStatus(
            hasLoadedFromDatabase.current
              ? `Live update failed; retrying: ${message}`
              : `Live messages are unavailable: ${message}`,
          );
        }
      } finally {
        isLoading = false;
      }
    }

    loadMessages();
    const intervalId = window.setInterval(loadMessages, 5000);
    window.addEventListener("focus", loadMessages);

    return () => {
      isMounted = false;
      window.clearInterval(intervalId);
      window.removeEventListener("focus", loadMessages);
    };
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!trimmedDraft || isSending) return;

    setIsSending(true);
    setMessageStatus("");
    try {
      const response = await fetch(MESSAGE_API_URL, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          text: trimmedDraft,
        }),
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || "Unable to send message.");
      }

      const newMessage = normalizeMessage(payload.message);
      if (!newMessage) {
        throw new Error("The message service returned an invalid response.");
      }

      hasLoadedFromDatabase.current = true;
      const isNewMessage = !knownMessageIds.current.has(newMessage.id);
      knownMessageIds.current.add(newMessage.id);
      setMessages((currentMessages) =>
        mergeMessages(currentMessages, [newMessage]),
      );
      if (isNewMessage) {
        const startIndex = nextDropIndex.current;
        nextDropIndex.current += 1;
        setDrops((currentDrops) =>
          appendRainDrops(currentDrops, [newMessage], startIndex),
        );
      }
      setDraft("");
      setMessageStatus("Message sent.");
    } catch (error) {
      setMessageStatus(
        error instanceof Error ? error.message : "Unable to send message.",
      );
    } finally {
      setIsSending(false);
    }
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
          disabled={!trimmedDraft || isSending}
        >
          {isSending ? "Sending..." : "Send"}
        </button>
        {messageStatus && (
          <p className="memo-status" role="status" aria-live="polite">
            {messageStatus}
          </p>
        )}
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
