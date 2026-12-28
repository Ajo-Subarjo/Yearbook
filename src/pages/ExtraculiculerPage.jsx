import { useEffect, useRef } from "react";
import "../styles/extraculiculer.css";

const ACTIVITIES = [
  "Archery Four",
  "FBS",
  "Delta Music",
  "English Club",
  "Four Music",
  "Volleyball",
  "Futsal",
  "ICO",
  "IRMA",
  "IT Club",
  "Jurnalistik",
  "Karate",
  "KIR",
  "KSO",
  "Marching Band",
  "PRAMUKA",
  "PASKIBRA",
  "PMR",
  "REKA PUSTAKA",
  "SBS",
  "SENTAKA",
  "TAEKWONDO",
  "TETRIS"
];

export default function ExtraculiculerPage() {
  const pageRef = useRef(null);

  useEffect(() => {
    const items = pageRef.current?.querySelectorAll(".activity-item");
    if (!items) return undefined;

    items.forEach((item, index) => {
      item.style.setProperty("--reveal-order", index % 8);
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle("is-visible", entry.isIntersecting);
        });
      },
      { rootMargin: "0px 0px -8% 0px" },
    );

    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  return (
    <main className="extraculiculer-page" ref={pageRef}>
      <h1>Extraculiculer</h1>
      <ol className="activity-grid">
        {ACTIVITIES.map((name, index) => (
          <li className="activity-item" key={name}>
            <div
              className="activity-photo"
              role="img"
              aria-label={`${name} photo placeholder`}
            />
            <h2>
              <span>{String(index + 1).padStart(2, "0")}</span>
              {name}
            </h2>
          </li>
        ))}
      </ol>
    </main>
  );
}
