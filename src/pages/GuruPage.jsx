import { useEffect, useRef, useState } from "react";
import { gurus } from "../data/guru.js";
import filmRoll from "../assets/film_roll.webp";
import filmRollStart from "../assets/film_roll_start.webp";
import filmRollEnd from "../assets/film_roll_end.webp";
import "../styles/lightbox.css";
import "../styles/guru.css";

export default function GuruPage() {
  const scrollRef = useRef(null);
  const framesRef = useRef(null);
  const stripRef = useRef(null);
  const spacerRef = useRef(null);
  const [activeGuru, setActiveGuru] = useState(null);

  useEffect(() => {
    if (!activeGuru) return;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setActiveGuru(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeGuru]);

  useEffect(() => {
    const scroller = scrollRef.current;
    const frames = framesRef.current;
    const strip = stripRef.current;
    const spacer = spacerRef.current;
    if (!scroller || !frames || !strip || !spacer) return;

    let framesHeight = 0;
    let initialized = false;

    const updateTransform = () => {
      const scrollTop = Math.max(0, Math.min(scroller.scrollTop, framesHeight));
      const offset = -scrollTop;
      strip.style.transform = `translate3d(0, ${offset}px, 0)`;
    };

    const measure = () => {
      framesHeight = frames.getBoundingClientRect().height;
      spacer.style.height = `${framesHeight}px`;
      if (!initialized && framesHeight > 0) {
        initialized = true;
        scroller.scrollTop = framesHeight;
      }
      updateTransform();
    };

    const ro = new ResizeObserver(measure);
    ro.observe(frames);
    measure();

    scroller.addEventListener("scroll", updateTransform, { passive: true });
    return () => {
      ro.disconnect();
      scroller.removeEventListener("scroll", updateTransform);
    };
  }, []);

  return (
    <main className="guru-page" ref={scrollRef} aria-label="Guru">
      <div className="guru-film-stage">
        {gurus.length > 0 && (
          <div className="guru-film-frame guru-film-start" aria-hidden="true">
            <img src={filmRollStart} alt="" />
            <span className="guru-start-photo-placeholder" />
          </div>
        )}
        <div className="guru-film-strip" ref={stripRef}>
          <div ref={framesRef}>
            {gurus.map((guru) => (
              <article className="guru-film-frame" key={guru.id}>
                <div className="guru-strip-frame">
                  <img className="guru-film-art" src={filmRoll} alt="" />
                  <button
                    type="button"
                    className="guru-photo"
                    onClick={() => setActiveGuru(guru)}
                    aria-label={`Zoom ${guru.heading.replace(/\n/g, " ") || "photo"}`}
                  >
                    {guru.imageUrl ? (
                      <img src={guru.imageUrl} alt="" />
                    ) : (
                      <span className="guru-photo-placeholder" aria-hidden="true" />
                    )}
                  </button>
                </div>
                <div className="guru-caption-slot">
                  <div className="guru-caption">
                    {guru.heading && <h2 className="guru-heading">{guru.heading}</h2>}
                    {guru.names.length > 0 ? (
                      <ul className="guru-names">
                        {guru.names.map((name, i) => (
                          <li key={i}>{name}</li>
                        ))}
                      </ul>
                    ) : (
                      guru.text && <p className="guru-text">{guru.text}</p>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
          {gurus.length > 0 && (
            <div className="guru-film-frame guru-film-end" aria-hidden="true">
              <img src={filmRollEnd} alt="" />
            </div>
          )}
        </div>
      </div>
      <div className="guru-film-spacer" ref={spacerRef} aria-hidden="true" />

      {activeGuru && (
        <div
          className="guru-zoom"
          role="dialog"
          aria-modal="true"
          aria-label={activeGuru.heading.replace(/\n/g, " ") || "Guru"}
          onClick={() => setActiveGuru(null)}
        >
          <button
            type="button"
            className="lightbox-close"
            aria-label="Close"
            onClick={() => setActiveGuru(null)}
          >
            ×
          </button>

          <div className="guru-zoom-card" onClick={(event) => event.stopPropagation()}>
            <div className="guru-zoom-photo">
              {activeGuru.imageUrl ? (
                <img
                  src={activeGuru.imageUrl}
                  alt={activeGuru.heading.replace(/\n/g, " ")}
                />
              ) : (
                <div className="guru-zoom-placeholder" aria-hidden="true" />
              )}
            </div>
            <div className="guru-zoom-info">
              {activeGuru.heading && (
                <h2 className="guru-zoom-heading">{activeGuru.heading}</h2>
              )}
              {activeGuru.names.length > 0 ? (
                <ul className="guru-zoom-names">
                  {activeGuru.names.map((name, i) => (
                    <li key={i}>{name}</li>
                  ))}
                </ul>
              ) : (
                activeGuru.text && <p className="guru-text">{activeGuru.text}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}