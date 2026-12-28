import { useState } from "react";
import Lightbox from "../components/Lightbox.jsx";
import "../styles/celebration.css";

const SIZE_PATTERNS = [
  "square",
  "landscape",
  "portrait",
  "square",
  "wide",
  "portrait",
  "square",
  "large",
  "landscape",
  "square",
  "portrait",
  "square",
];

function createRandom(seed) {
  let value = seed;
  return () => {
    value = (value * 1664525 + 1013904223) % 4294967296;
    return value / 4294967296;
  };
}

function createCelebrationPlaceholders() {
  const random = createRandom(33);
  const sizes = Array.from({ length: 48 }, (_, index) => (
    SIZE_PATTERNS[index % SIZE_PATTERNS.length]
  ));

  for (let index = sizes.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [sizes[index], sizes[swapIndex]] = [sizes[swapIndex], sizes[index]];
  }

  return sizes;
}

const PLACEHOLDERS = createCelebrationPlaceholders();

export default function CelebrationPage() {
  const [activePhoto, setActivePhoto] = useState(null);

  return (
    <main className="celebration-page">
      <header className="celebration-heading">
        <h1>Celebration</h1>
        <p>We keep the memory</p>
      </header>
      <section className="celebration-grid" aria-label="Celebration photo gallery">
        {PLACEHOLDERS.map((size, index) => (
          <button
            type="button"
            className={`celebration-photo celebration-photo-${size}`}
            aria-label={`Expand photo placeholder ${index + 1}`}
            onClick={() => setActivePhoto({ index, size })}
            key={index}
          />
        ))}
      </section>
      {activePhoto && (
        <Lightbox
          alt={`Photo placeholder ${activePhoto.index + 1}`}
          className={`celebration-lightbox celebration-lightbox-${activePhoto.size}`}
          closeLabel="Close expanded photo"
          onClose={() => setActivePhoto(null)}
        />
      )}
    </main>
  );
}
