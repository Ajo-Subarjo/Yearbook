import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import iconExverty from "../assets/optimized/logo.webp";
import iconMale from "../assets/optimized/male.webp";
import iconFemale from "../assets/optimized/female.webp";
import gedungImg from "../assets/gedung.webp";
import gedungCloudImg from "../assets/gedung-cloud.webp";
import cloudImg from "../assets/cloudsmall.webp";
import cloudImgWide from "../assets/cloudwide.webp";
import cloudImgWideBack from "../assets/back-cloudwide.webp";
import GalleryCarousel from "../components/GalleryCarousel.jsx";
import Lightbox from "../components/Lightbox.jsx";
import SchoolGallery, { WaliKelasGallery } from "../components/SchoolGallery.jsx";
import "../styles/home.css";

gsap.registerPlugin(ScrollTrigger);

const HEADER_HEIGHT = 56;
const REVEAL_SELECTOR =
  ".school-gallery-title, .school-gallery:not(.is-heritage-gallery) .school-spot";

const TITLE_LINES = [
  {
    id: "word",
    letters: [
      { char: "E", rotate: -3, y: 4 },
      { char: "X", rotate: 2, y: 1 },
      { char: "V", rotate: -2, y: -4 },
      { char: "E", rotate: 2.5, y: 0 },
      { char: "R", rotate: -2, y: -3 },
      { char: "T", rotate: 2, y: 2 },
      { char: "Y", rotate: -3, y: 4 },
    ],
  },
  {
    id: "number",
    isNumber: true,
    letters: [
      { char: "3", rotate: 3, y: 2 },
      { char: "3", rotate: -3, y: -2 },
    ],
  },
];

function usePinnedPanels(containerRef) {
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const panels = Array.from(
        container.querySelectorAll(
          ".hero-wali-panel, .school-gallery:not(.is-wali-kelas-gallery)",
        ),
      );

      panels.forEach((panel, index) => {
        gsap.set(panel, { zIndex: index + 1 });

        const nextSection = panels[index + 1] ?? container.nextElementSibling;
        if (!nextSection) return;

        ScrollTrigger.create({
          trigger: panel,
          // Tall sections pin only after the bottom is reached so nothing gets cut off
          start: () =>
            panel.offsetHeight > window.innerHeight - HEADER_HEIGHT
              ? "bottom bottom"
              : `top top+=${HEADER_HEIGHT}`,
          endTrigger: nextSection,
          end: `top top+=${HEADER_HEIGHT}`,
          pin: true,
          pinSpacing: false,
          invalidateOnRefresh: true,
        });
      });
    });

    const handleLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", handleLoad);

    return () => {
      window.removeEventListener("load", handleLoad);
      media.revert();
    };
  }, [containerRef]);
}

function useHeroParallax(containerRef) {
  useEffect(() => {
    const container = containerRef.current;
    const hero = container?.querySelector(".home-hero");
    if (!hero) return undefined;

    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: hero,
          start: "top top",
          end: "bottom top",
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });

      timeline
        .to(hero.querySelector(".hero-layer.is-clouds"), {
          yPercent: 30,
          ease: "none",
        }, 0)
        .to(hero.querySelector(".hero-layer.is-buildings"), {
          yPercent: 80,
          ease: "none",
        }, 0)
        .to(hero.querySelector(".hero-layer.is-building-clouds"), {
          yPercent: 12,
          ease: "none",
        }, 0)
        .to(hero.querySelector(".hero-cloud-bottom:not(.is-back)"), {
          yPercent: -40,
          ease: "none",
        }, 0)
        .to(hero.querySelector(".hero-cloud-bottom.is-back"), {
          yPercent: -20,
          ease: "none",
        }, 0)
        .to(hero.querySelector(".hero-artwork"), {
          yPercent: -22,
          ease: "none",
        }, 0);
    });

    return () => media.revert();
  }, [containerRef]);
}

function useScrollReveal(containerRef) {
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const revealItems = container.querySelectorAll(REVEAL_SELECTOR);
    const heritageGallery = container.querySelector(".is-heritage-gallery");

    revealItems.forEach((item, index) => {
      item.style.setProperty("--reveal-order", index % 6);
    });

    let previousScrollY = window.scrollY;

    function updateRevealState() {
      const currentScrollY = window.scrollY;
      const isScrollingUp = currentScrollY < previousScrollY;
      previousScrollY = currentScrollY;

      const viewportHeight = window.innerHeight;

      revealItems.forEach((item) => {
        const bounds = item.getBoundingClientRect();
        const isInView = bounds.top < viewportHeight * 0.92 && bounds.bottom > 0;
        item.classList.toggle("is-visible", isInView);
      });

      if (!heritageGallery) return;
      const bounds = heritageGallery.getBoundingClientRect();
      const center = (bounds.top + bounds.bottom) / 2;
      const isActive = heritageGallery.classList.contains("is-heritage-active");

      if (!isActive && center >= viewportHeight * 0.25 && center <= viewportHeight * 0.85) {
        heritageGallery.classList.add("is-heritage-active");
      } else if (isActive && isScrollingUp && center > viewportHeight * 0.82) {
        heritageGallery.classList.remove("is-heritage-active");
      }
    }

    updateRevealState();
    window.addEventListener("scroll", updateRevealState, { passive: true });
    window.addEventListener("resize", updateRevealState);

    return () => {
      window.removeEventListener("scroll", updateRevealState);
      window.removeEventListener("resize", updateRevealState);
    };
  }, [containerRef]);
}

function HeroBackdrop() {
  return (
    <div className="hero-backdrop" aria-hidden="true">
      <div className="hero-layer is-clouds">
        <img className="hero-cloud is-left" src={cloudImg} alt="" width="1920" height="1920" draggable="false" />
        <img className="hero-cloud is-right" src={cloudImg} alt="" width="1920" height="1920" draggable="false" />
      </div>

      <div className="hero-layer is-buildings">
        <img className="hero-building is-left" src={gedungImg} alt="" width="1920" height="1920" draggable="false" />
        <img className="hero-building is-right" src={gedungImg} alt="" width="1920" height="1920" draggable="false" />
      </div>

      <div className="hero-layer is-building-clouds">
        <img className="hero-building-cloud is-left" src={gedungCloudImg} alt="" width="1920" height="1920" draggable="false" />
        <img className="hero-building-cloud is-right" src={gedungCloudImg} alt="" width="1920" height="1920" draggable="false" />
      </div>

      <div className="hero-layer is-ground">
        <div className="hero-ground-fill">
          <div className="hero-ground-cloud-wrap">
            <img
              className="hero-cloud-bottom is-back"
              src={cloudImgWideBack}
              alt=""
              width="1920"
              height="1920"
              fetchPriority="high"
              draggable="false"
            />
            <img
              className="hero-cloud-bottom"
              src={cloudImgWide}
              alt=""
              width="1920"
              height="1920"
              draggable="false"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function HeroTitle() {
  return (
    <h1 className="hero-title" aria-label="EXVERTY 33">
      {TITLE_LINES.map((line) => (
        <span
          key={line.id}
          className={`hero-title-line${line.isNumber ? " is-number" : ""}`}
          aria-hidden="true"
        >
          {line.letters.map((letter, index) => (
            <span
              key={`${line.id}-${index}`}
              className="hero-letter"
              style={{
                transform: `translateY(${letter.y}px) rotate(${letter.rotate}deg)`,
              }}
            >
              {letter.char}
            </span>
          ))}
        </span>
      ))}
    </h1>
  );
}

function HeroArtwork() {
  return (
    <div className="hero-artwork">
      <img
        className="hero-character is-female"
        src={iconFemale}
        alt=""
        width="384"
        height="512"
        draggable="false"
      />
      <img
        className="hero-logo"
        src={iconExverty}
        alt="Exverty 33 logo"
        width="768"
        height="768"
        draggable="false"
      />
      <img
        className="hero-character is-male"
        src={iconMale}
        alt=""
        width="384"
        height="512"
        draggable="false"
      />
    </div>
  );
}

export default function HomePage({ onSelectClass }) {
  const homePageRef = useRef(null);
  const [selectedSpot, setSelectedSpot] = useState(null);

  usePinnedPanels(homePageRef);
  useHeroParallax(homePageRef);
  useScrollReveal(homePageRef);

  return (
    <main className="home-page" aria-label="Home" ref={homePageRef}>
      <div className="hero-wali-panel">
        <section className="home-hero" aria-label="EXVERTY 33">
          <HeroBackdrop />
          <HeroTitle />
          <HeroArtwork />
          <GalleryCarousel />
        </section>

        <WaliKelasGallery
          onSelectClass={onSelectClass}
          onSelectSpot={setSelectedSpot}
        />
      </div>

      <SchoolGallery onSelectClass={onSelectClass} includeWaliKelas={false} />

      {selectedSpot && (
        <Lightbox
          src={selectedSpot.src}
          alt={selectedSpot.label}
          label={selectedSpot.label}
          closeLabel="Close photo"
          onClose={() => setSelectedSpot(null)}
        />
      )}
    </main>
  );
}
