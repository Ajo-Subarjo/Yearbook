import { useState } from "react";
import Lightbox from "./Lightbox.jsx";
import HomeMarquee from "./HomeMarquee.jsx";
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
import panoramaImage from "../assets/optimized/panorama.webp";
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
    width: 556,
    height: 584,
  },
  {
    id: "kiri-ro",
    label: "Sayap Kiri RO",
    area: "kiri-ro",
    src: osisRoomImage,
    width: 552,
    height: 578,
  },
  {
    id: "aula",
    label: "Aula",
    area: "aula",
    src: aulaImage,
    width: 544,
    height: 1395,
  },
  {
    id: "utara",
    label: "Bagian Utara",
    area: "utara",
    src: northWingImage,
    width: 551,
    height: 564,
  },
  {
    id: "kanan-uks",
    label: "Sayap Kanan UKS",
    area: "kanan-uks",
    src: uksRoomImage,
    width: 549,
    height: 571,
  },
];

const CORNER_SPOTS = [
  {
    id: "top-left",
    label: "Gerbang",
    area: "top-left",
    src: gateImage,
    width: 441,
    height: 450,
  },
  {
    id: "wide",
    label: "Panorama",
    area: "wide",
    src: panoramaImage,
    width: 1200,
    height: 503,
  },
  {
    id: "jurnalistik",
    label: "R. Jurnalistik",
    area: "jurnalistik",
    src: journalismRoomImage,
    width: 434,
    height: 432,
  },
  {
    id: "lapang",
    label: "Lapang",
    area: "lapang",
    src: fieldImage,
    width: 432,
    height: 433,
  },
  {
    id: "ruang-guru",
    label: "Ruang Guru",
    area: "ruang-guru",
    src: teachersRoomImage,
    width: 431,
    height: 412,
  },
  {
    id: "l-bio",
    label: "L. Bio",
    area: "l-bio",
    src: biologyLabImage,
    width: 433,
    height: 433,
  },
  {
    id: "l-kom",
    label: "L. Kom",
    area: "l-kom",
    src: computerLabImage,
    width: 439,
    height: 427,
  },
  {
    id: "koridor",
    label: "Koridor",
    area: "koridor",
    src: corridorImage,
    width: 426,
    height: 430,
  },
  {
    id: "kantin",
    label: "Kantin",
    area: "kantin",
    src: canteenImage,
    width: 443,
    height: 440,
  },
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
              <img
                src={spot.src}
                alt={spot.label}
                width={spot.width}
                height={spot.height}
                loading="lazy"
                decoding="async"
              />
            ) : (
              <span className="school-spot-placeholder" aria-hidden="true" />
            )}
          </button>
        </figure>
      ))}
    </div>
  );
}

export function WaliKelasGallery({
  spots = WALI_KELAS_SPOTS,
  onSelectClass,
  onSelectSpot,
}) {
  return (
    <section
      className="school-gallery is-wali-kelas-gallery"
      aria-label="Wali Kelas"
    >
      <h2 className="school-gallery-title">WALI KELAS</h2>
      <SpotGrid
        spots={spots}
        gridClass="is-wali-kelas"
        onSelect={(spot) => {
          if (onSelectClass) {
            onSelectClass(spot.label);
          } else {
            onSelectSpot?.(spot);
          }
        }}
      />
    </section>
  );
}

export function HeritageGallery({ spots = HERITAGE_SPOTS, onSelectSpot }) {
  return (
    <section
      className="school-gallery is-heritage-gallery"
      aria-label="Gallery Heritage"
    >
      <HomeMarquee className="is-heritage-marquee" />
      <h2 className="school-gallery-title">GALLERY HERITAGE</h2>
      <SpotGrid spots={spots} gridClass="is-heritage" onSelect={onSelectSpot} />
    </section>
  );
}

export function CornerGallery({ spots = CORNER_SPOTS, onSelectSpot }) {
  return (
    <section
      className="school-gallery is-corner-gallery"
      aria-label="School Corner"
    >
      <h2 className="school-gallery-title">SCHOOL CORNER</h2>
      <SpotGrid spots={spots} gridClass="is-corner" onSelect={onSelectSpot} />
    </section>
  );
}

export default function SchoolGallery({
  waliKelasSpots = WALI_KELAS_SPOTS,
  heritageSpots = HERITAGE_SPOTS,
  cornerSpots = CORNER_SPOTS,
  onSelectClass,
  includeWaliKelas = true,
  includeHeritage = true,
}) {
  const [selectedSpot, setSelectedSpot] = useState(null);

  return (
    <>
      {includeWaliKelas && (
        <WaliKelasGallery
          spots={waliKelasSpots}
          onSelectClass={onSelectClass}
          onSelectSpot={setSelectedSpot}
        />
      )}

      {includeHeritage && (
        <HeritageGallery spots={heritageSpots} onSelectSpot={setSelectedSpot} />
      )}

      <CornerGallery spots={cornerSpots} onSelectSpot={setSelectedSpot} />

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
