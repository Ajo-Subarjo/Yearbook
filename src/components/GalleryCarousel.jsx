import { useRef, useState } from "react";
import leftImage from "../assets/optimized/gallery-left.webp";
import middleImage from "../assets/optimized/gallery-middle.webp";
import rightImage from "../assets/optimized/gallery-right.webp";
import Lightbox from "./Lightbox.jsx";
import "../styles/gallery.css";

const DEFAULT_ITEMS = [
  { id: "1", src: leftImage, alt: "School gallery photo", width: 800, height: 513 },
  { id: "2", src: middleImage, alt: "School gallery photo", width: 800, height: 530 },
  { id: "3", src: rightImage, alt: "School gallery photo", width: 800, height: 436 },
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
                <img
                  src={item.src}
                  alt={item.alt}
                  width={item.width}
                  height={item.height}
                  decoding="async"
                  draggable="false"
                />
              ) : (
                <span className="gallery-placeholder" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </section>

      {zoomedItem && (
        <Lightbox
          src={zoomedItem.src}
          alt={zoomedItem.alt}
          closeLabel="Close zoomed image"
          onClose={() => setZoomedIndex(null)}
        />
      )}
    </>
  );
}
