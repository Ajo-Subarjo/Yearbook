import { useEffect, useRef, useState } from "react";
import "../styles/gallery.css";

const DEFAULT_ITEMS = [
  { id: "1", src: null, alt: "Gallery photo 1" },
  { id: "2", src: null, alt: "Gallery photo 2" },
  { id: "3", src: null, alt: "Gallery photo 3" },
];

function getRelativeOffset(index, activeIndex, total) {
  let offset = index - activeIndex;
  if (offset > total / 2) offset -= total;
  if (offset < -total / 2) offset += total;
  return offset;
}

export default function GalleryCarousel({ items = DEFAULT_ITEMS }) {
  const [activeIndex, setActiveIndex] = useState(Math.floor(items.length / 2));
  const [zoomedIndex, setZoomedIndex] = useState(null);
  const startX = useRef(null);
  const didDrag = useRef(false);

  const total = items.length;
  const zoomedItem = zoomedIndex !== null ? items[zoomedIndex] : null;

  useEffect(() => {
    if (zoomedIndex === null) return;

    function handleKeyDown(event) {
      if (event.key === "Escape") setZoomedIndex(null);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [zoomedIndex]);

  function step(direction) {
    setActiveIndex((current) => (current + direction + total) % total);
  }

  function handleCardClick(index) {
    if (didDrag.current) return;

    if (index === activeIndex) {
      setZoomedIndex(index);
    } else {
      setActiveIndex(index);
    }
  }

  function handlePointerDown(event) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    startX.current = event.clientX;
    didDrag.current = false;
  }

  function handlePointerUp(event) {
    if (startX.current === null) return;
    const distance = event.clientX - startX.current;
    startX.current = null;

    if (Math.abs(distance) > 36) {
      didDrag.current = true;
      step(distance < 0 ? 1 : -1);
    }
  }

  return (
    <>
      <section
        className="gallery-carousel"
        aria-label="Photo gallery"
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          startX.current = null;
        }}
      >
        <div className="gallery-track">
          {items.map((item, index) => {
            const offset = getRelativeOffset(index, activeIndex, total);
            const absOffset = Math.abs(offset);
            const isHidden = absOffset > 1;
            const scale = offset === 0 ? 1 : 0.82;
            const translateX = offset === 0 ? 0 : offset * 48;
            const zIndex = 3 - absOffset;
            const opacity = isHidden ? 0 : offset === 0 ? 1 : 0.88;

            return (
              <button
                key={item.id}
                type="button"
                className={`gallery-card${offset === 0 ? " is-center" : ""}`}
                aria-label={offset === 0 ? `Zoom ${item.alt}` : `Focus ${item.alt}`}
                aria-hidden={isHidden}
                tabIndex={isHidden ? -1 : 0}
                style={{
                  transform: `translate(-50%, -50%) translateX(${translateX}%) scale(${scale})`,
                  zIndex,
                  opacity,
                }}
                onClick={() => handleCardClick(index)}
              >
                {item.src ? (
                  <img src={item.src} alt={item.alt} draggable="false" />
                ) : (
                  <span className="gallery-placeholder" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      </section>

      {zoomedItem && (
        <div
          className="gallery-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={zoomedItem.alt}
          onClick={() => setZoomedIndex(null)}
        >
          <button
            type="button"
            className="gallery-lightbox-close"
            aria-label="Close zoomed image"
            onClick={() => setZoomedIndex(null)}
          >
            ×
          </button>
          <div
            className="gallery-lightbox-frame"
            onClick={(event) => event.stopPropagation()}
          >
            {zoomedItem.src ? (
              <img src={zoomedItem.src} alt={zoomedItem.alt} />
            ) : (
              <div className="gallery-lightbox-placeholder" aria-hidden="true" />
            )}
          </div>
        </div>
      )}
    </>
  );
}
