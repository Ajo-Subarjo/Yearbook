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
  return (
    <main className="extraculiculer-page">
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
