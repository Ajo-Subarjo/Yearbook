import iconExverty from "../assets/LOGO.png";
import iconMale from "../assets/male.png";
import iconFemale from "../assets/female.png";
import Footer from "../components/Footer.jsx";
import GalleryCarousel from "../components/GalleryCarousel.jsx";
import SchoolGallery from "../components/SchoolGallery.jsx";
import "../styles/home.css";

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
  return (
    <main className="home-page" aria-label="Home">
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

      <SchoolGallery onSelectClass={onSelectClass} />

      <Footer />
    </main>
  );
}
