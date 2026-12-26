import "../styles/extraculiculer.css";

const ACTIVITIES = [
  { name: "Archery Fair", column: 1, row: 1, direction: "right" },
  { name: "FBS", column: 2, row: 1, direction: "down" },
  { name: "Delta Music", column: 2, row: 2, direction: "left" },
  { name: "English Club", column: 1, row: 2, direction: "down" },
  { name: "Four Music", column: 2, row: 3, direction: "left" },
  { name: "Volleyball", column: 1, row: 3, direction: "down" },
  { name: "Futsal", column: 1, row: 4, direction: "right" },
  { name: "Ijo", column: 2, row: 4 },
];

export default function ExtraculiculerPage() {
  return (
    <main className="extraculiculer-page">
      <h1>Extraculiculer</h1>
      <ol className="activity-flow">
        {ACTIVITIES.map(({ name, column, row, direction }, index) => (
          <li
            className="activity-item"
            key={name}
            style={{
              "--activity-column": column,
              "--activity-row": row,
            }}
          >
            <article className="activity-card">
              <div
                className="activity-photo"
                role="img"
                aria-label={`${name} photo placeholder`}
              />
              <h2>{name}</h2>
            </article>
            {direction && (
              <span
                className={`activity-arrow is-${direction}`}
                aria-hidden="true"
              >
                {direction === "right" ? "→" : direction === "left" ? "←" : "↓"}
              </span>
            )}
            <span className="activity-number" aria-hidden="true">
              {String(index + 1).padStart(2, "0")}
            </span>
          </li>
        ))}
      </ol>
    </main>
  );
}
