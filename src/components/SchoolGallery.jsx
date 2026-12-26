import { useEffect, useState } from "react";
import "../styles/school-gallery.css";

const WALI_KELAS_SPOTS = Array.from({ length: 12 }, (_, index) => ({
  id: `wali-${index + 1}`,
  label: `Kelas 12.${index + 1}`,
  src: null,
}));

const HERITAGE_SPOTS = [
  { id: "selatan", label: "Bagian Selatan", area: "selatan", src: null },
  { id: "kiri-ro", label: "Sayap Kiri RO", area: "kiri-ro", src: null },
  { id: "aula", label: "Aula", area: "aula", src: null },
  { id: "utara", label: "Bagian Utara", area: "utara", src: null },
  { id: "kanan-uks", label: "Sayap Kanan UKS", area: "kanan-uks", src: null },
];

const CORNER_SPOTS = [
  { id: "top-left", label: "Perpustakaan", area: "top-left", src: null },
  { id: "wide", label: "Panorama", area: "wide", src: null },
  { id: "jurnalistik", label: "R. Jurnalistik", area: "jurnalistik", src: null },
  { id: "lapang", label: "Lapang", area: "lapang", src: null },
  { id: "ruang-guru", label: "Ruang Guru", area: "ruang-guru", src: null },
  { id: "l-bio", label: "L. Bio", area: "l-bio", src: null },
  { id: "l-kom", label: "L. Kom", area: "l-kom", src: null },
  { id: "koridor", label: "Koridor", area: "koridor", src: null },
];

function SpotGrid({ spots, gridClass, onSelect }) {
  return (
    <div className={`school-gallery-grid ${gridClass}`}>
      {spots.map((spot) => (
        <figure
          key={spot.id}
          className={`school-spot${spot.area ? ` is-${spot.area}` : ""}`}
        >
          <figcaption className="school-spot-label">{spot.label}</figcaption>
          <button
            type="button"
            className="school-spot-frame"
            aria-label={`View ${spot.label}`}
            onClick={() => onSelect(spot)}
          >
            <span className="school-spot-tape" aria-hidden="true" />
            {spot.src ? (
              <img src={spot.src} alt={spot.label} decoding="async" />
            ) : (
              <span className="school-spot-placeholder" aria-hidden="true" />
            )}
          </button>
        </figure>
      ))}
    </div>
  );
}

export default function SchoolGallery({
  waliKelasSpots = WALI_KELAS_SPOTS,
  heritageSpots = HERITAGE_SPOTS,
  cornerSpots = CORNER_SPOTS,
  onSelectClass,
}) {
  const [selectedSpot, setSelectedSpot] = useState(null);

  useEffect(() => {
    if (!selectedSpot) return;

    function handleKeyDown(event) {
      if (event.key === "Escape") setSelectedSpot(null);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedSpot]);

  return (
    <>
      <section className="school-gallery" aria-label="Wali Kelas">
        <h2 className="school-gallery-title">WALI KELAS</h2>
        <SpotGrid
          spots={waliKelasSpots}
          gridClass="is-wali-kelas"
          onSelect={(spot) => {
            if (onSelectClass) {
              onSelectClass(spot.label);
            } else {
              setSelectedSpot(spot);
            }
          }}
        />
      </section>

      <section
        className="school-gallery is-heritage-gallery"
        aria-label="Gallery Heritage"
      >
        <h2 className="school-gallery-title">GALLERY HERITAGE</h2>
        <SpotGrid
          spots={heritageSpots}
          gridClass="is-heritage"
          onSelect={setSelectedSpot}
        />
      </section>

      <section className="school-gallery" aria-label="School Corner">
        <h2 className="school-gallery-title">SCHOOL CORNER</h2>
        <SpotGrid
          spots={cornerSpots}
          gridClass="is-corner"
          onSelect={setSelectedSpot}
        />
      </section>

      {selectedSpot && (
        <div
          className="school-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={selectedSpot.label}
          onClick={() => setSelectedSpot(null)}
        >
          <button
            type="button"
            className="school-lightbox-close"
            aria-label="Close photo"
            onClick={() => setSelectedSpot(null)}
          >
            ×
          </button>
          <div
            className="school-lightbox-content"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="school-lightbox-frame">
              {selectedSpot.src ? (
                <img src={selectedSpot.src} alt={selectedSpot.label} />
              ) : (
                <div className="school-spot-placeholder" aria-hidden="true" />
              )}
            </div>
            <p className="school-lightbox-label">{selectedSpot.label}</p>
          </div>
        </div>
      )}
    </>
  );
}
