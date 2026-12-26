import { useState } from "react";
import Footer from "./Footer.jsx";
import Lightbox from "./Lightbox.jsx";
import aulaImage from "../../output/Home/Gallery_Heritage/aula.webp";
import southWingImage from "../../output/Home/Gallery_Heritage/bagian_selatan.webp";
import northWingImage from "../../output/Home/Gallery_Heritage/bagian_utara.webp";
import osisRoomImage from "../../output/Home/Gallery_Heritage/ruang_osis.webp";
import uksRoomImage from "../../output/Home/Gallery_Heritage/ruang_uks.webp";
import gateImage from "../../output/Home/School_Corner/gerbang.webp";
import canteenImage from "../../output/Home/School_Corner/kantin.webp";
import corridorImage from "../../output/Home/School_Corner/koridor.webp";
import fieldImage from "../../output/Home/School_Corner/lapang.webp";
import biologyLabImage from "../../output/Home/School_Corner/lbio.webp";
import computerLabImage from "../../output/Home/School_Corner/lkom.webp";
import panoramaImage from "../../output/Home/School_Corner/panorama.webp";
import teachersRoomImage from "../../output/Home/School_Corner/ruang_guru.webp";
import journalismRoomImage from "../../output/Home/School_Corner/ruang_jurnalistik.webp";
import "../styles/school-gallery.css";

const WALI_KELAS_SPOTS = Array.from({ length: 12 }, (_, index) => ({
  id: `wali-${index + 1}`,
  label: `Kelas 12.${index + 1}`,
  src: null,
}));

const HERITAGE_SPOTS = [
  {
    id: "selatan",
    label: "Bagian Selatan",
    area: "selatan",
    src: southWingImage,
  },
  { id: "kiri-ro", label: "Sayap Kiri RO", area: "kiri-ro", src: osisRoomImage },
  { id: "aula", label: "Aula", area: "aula", src: aulaImage },
  { id: "utara", label: "Bagian Utara", area: "utara", src: northWingImage },
  {
    id: "kanan-uks",
    label: "Sayap Kanan UKS",
    area: "kanan-uks",
    src: uksRoomImage,
  },
];

const CORNER_SPOTS = [
  { id: "top-left", label: "Gerbang", area: "top-left", src: gateImage },
  { id: "wide", label: "Panorama", area: "wide", src: panoramaImage },
  {
    id: "jurnalistik",
    label: "R. Jurnalistik",
    area: "jurnalistik",
    src: journalismRoomImage,
  },
  { id: "lapang", label: "Lapang", area: "lapang", src: fieldImage },
  {
    id: "ruang-guru",
    label: "Ruang Guru",
    area: "ruang-guru",
    src: teachersRoomImage,
  },
  { id: "l-bio", label: "L. Bio", area: "l-bio", src: biologyLabImage },
  { id: "l-kom", label: "L. Kom", area: "l-kom", src: computerLabImage },
  { id: "koridor", label: "Koridor", area: "koridor", src: corridorImage },
  { id: "kantin", label: "Kantin", area: "kantin", src: canteenImage },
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

  return (
    <>
      <section
        className="school-gallery is-wali-kelas-gallery"
        aria-label="Wali Kelas"
      >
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

      <section
        className="school-gallery is-corner-gallery"
        aria-label="School Corner"
      >
        <h2 className="school-gallery-title">SCHOOL CORNER</h2>
        <SpotGrid
          spots={cornerSpots}
          gridClass="is-corner"
          onSelect={setSelectedSpot}
        />
        <Footer />
      </section>

      {selectedSpot && (
        <Lightbox
          src={selectedSpot.src}
          alt={selectedSpot.label}
          label={selectedSpot.label}
          closeLabel="Close photo"
          onClose={() => setSelectedSpot(null)}
        />
      )}
    </>
  );
}
