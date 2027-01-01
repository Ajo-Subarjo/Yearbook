import "../styles/pesan.css";

const MESSAGES = Array.from({ length: 3 }, (_, index) => ({
  id: index + 1,
  title: "Title",
  subtitle: "Subtitle",
  text: "Text",
}));

export default function PesanPage() {
  return (
    <main className="pesan-page">
      <header className="pesan-heading">
        <h1>Pesan</h1>
      </header>

      <section className="pesan-stage" aria-label="Pesan untuk angkatan">
        <div className="pesan-stack">
          {MESSAGES.map((message, index) => (
            <article
              className="pesan-card"
              key={message.id}
              style={{
                "--stack-offset": `${index * 14}px`,
                zIndex: index + 1,
              }}
            >
              <div
                className="pesan-card-image"
                role="img"
                aria-label="White photo placeholder"
              >
              </div>
              <div className="pesan-card-copy">
                <h2>{message.title}</h2>
                <h3>{message.subtitle}</h3>
                <p>{message.text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
