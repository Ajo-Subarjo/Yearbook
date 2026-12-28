import "../styles/marquee.css";

const MARQUEE_TEXT = "EXVERTY 33  ✦  YEARBOOK  ✦  SUKABUMI  ✦  ";

export default function HomeMarquee({ className = "" }) {
  return (
    <div className={`home-marquee ${className}`} aria-hidden="true">
      <div className="home-marquee-track">
        <span>{MARQUEE_TEXT.repeat(3)}</span>
        <span>{MARQUEE_TEXT.repeat(3)}</span>
      </div>
    </div>
  );
}
