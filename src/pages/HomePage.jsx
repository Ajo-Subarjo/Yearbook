import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import iconExverty from "../assets/LOGO.png";
import iconMale from "../assets/male.png";
import iconFemale from "../assets/female.png";
import GalleryCarousel from "../components/GalleryCarousel.jsx";
import SchoolGallery from "../components/SchoolGallery.jsx";
import "../styles/home.css";

gsap.registerPlugin(ScrollTrigger);

const TITLE_LINES = [
  [
    { char: "E", rotate: -3, y: 4 },
    { char: "X", rotate: 2, y: 1 },
    { char: "V", rotate: -2, y: -4 },
    { char: "E", rotate: 2.5, y: 0 },
    { char: "R", rotate: -2, y: -3 },
    { char: "T", rotate: 2, y: 2 },
    { char: "Y", rotate: -3, y: 4 },
  ],
  [
    { char: "3", rotate: 3, y: 2 },
    { char: "3", rotate: -3, y: -2 },
  ],
];

export default function HomePage({ onSelectClass }) {
  const homePageRef = useRef(null);

  useEffect(() => {
    const homePage = homePageRef.current;
    if (!homePage) return undefined;

    const scrollPanels = gsap.matchMedia();
    scrollPanels.add("(prefers-reduced-motion: no-preference)", () => {
      const panels = Array.from(
        homePage.querySelectorAll(".home-hero, .school-gallery"),
      );
      const headerHeight = 56;

      panels.forEach((panel, index) => {
        gsap.set(panel, { zIndex: index + 1 });

        // Last section (School Corner + Footer) does not need pinning
        if (index === panels.length - 1) return;

        const isHero = index === 0;

        ScrollTrigger.create({
          trigger: panel,
          // Tall sections pin only after the bottom is reached so nothing gets cut off
          start: () =>
            panel.offsetHeight > window.innerHeight - headerHeight
              ? "bottom bottom"
              : `top top+=${headerHeight}`,
          end: () =>
            `+=${Math.round(
              Math.max(window.innerHeight, panel.offsetHeight) *
                (isHero ? 1.15 : 1),
            )}`,
          pin: true,
          pinSpacing: false,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          ...(isHero && {
            snap: {
              snapTo: [0, 1],
              duration: { min: 0.45, max: 0.8 },
              delay: 0.1,
              ease: "power2.inOut",
            },
          }),
        });
      });
    });

    const handleLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", handleLoad);

    const revealItems = homePage.querySelectorAll(
      ".gallery-carousel, .school-gallery-title, .school-gallery:not(.is-heritage-gallery) .school-spot",
    );
    const heritageGallery = homePage.querySelector(".is-heritage-gallery");

    revealItems.forEach((item, index) => {
      item.style.setProperty("--reveal-order", index % 6);
    });

    let previousScrollY = window.scrollY;

    function revealVisibleItems() {
      const currentScrollY = window.scrollY;
      const isScrollingUp = currentScrollY < previousScrollY;
      previousScrollY = currentScrollY;

      revealItems.forEach((item) => {
        const bounds = item.getBoundingClientRect();
        if (bounds.top < window.innerHeight * 0.92 && bounds.bottom > 0) {
          item.classList.add("is-visible");
        } else {
          item.classList.remove("is-visible");
        }
      });

      if (!heritageGallery) return;
      const bounds = heritageGallery.getBoundingClientRect();
      const center = (bounds.top + bounds.bottom) / 2;
      const viewportHeight = window.innerHeight;
      const isActive = heritageGallery.classList.contains("is-heritage-active");

      if (
        !isActive &&
        center >= viewportHeight * 0.25 &&
        center <= viewportHeight * 0.85
      ) {
        heritageGallery.classList.add("is-heritage-active");
      } else if (
        isActive &&
        isScrollingUp &&
        center > viewportHeight * 0.82
      ) {
        heritageGallery.classList.remove("is-heritage-active");
      }
    }

    revealVisibleItems();
    window.addEventListener("scroll", revealVisibleItems, { passive: true });
    window.addEventListener("resize", revealVisibleItems);

    return () => {
      window.removeEventListener("load", handleLoad);
      window.removeEventListener("scroll", revealVisibleItems);
      window.removeEventListener("resize", revealVisibleItems);
      scrollPanels.revert();
    };
  }, []);

  return (
    <main className="home-page" aria-label="Home" ref={homePageRef}>
      <section className="home-hero" aria-label="EXVERTY 33">
        <h1 className="hero-title" aria-label="EXVERTY 33">
          {TITLE_LINES.map((line, lineIndex) => (
            <span
              key={lineIndex}
              className={`hero-title-line${lineIndex === 1 ? " is-number" : ""}`}
              aria-hidden="true"
            >
              {line.map((letter, index) => (
                <span
                  key={index}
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

        <div className="Main-Icon">
          <img className="Icon-Female" src={iconFemale} alt="" />
          <img className="Icon-Exverty" src={iconExverty} alt="Exverty 33 logo" />
          <img className="Icon-Male" src={iconMale} alt="" />
        </div>

        <GalleryCarousel />
      </section>

      <SchoolGallery onSelectClass={onSelectClass} />
    </main>
  );
}
