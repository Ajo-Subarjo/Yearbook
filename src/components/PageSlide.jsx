import tornPaper from "../assets/torn-paper-clip.svg";
import arrowIcon from "../assets/arrow.svg";
import { useState } from "react";
import { getCoverUrl } from "../data/archives.js";
import Lightbox from "./Lightbox.jsx";

function ArrowIcon({ direction = "prev" }) {
  return (
    <img
      src={arrowIcon}
      alt=""
      aria-hidden="true"
      className={`page-arrow-icon${direction === "next" ? " is-next" : ""}`}
    />
  );
}

function Portrait({ person, index, isEager, onSelect }) {
  return (
    <button
      className="portrait-card"
      type="button"
      aria-label={`View ${person.name}'s yearbook card`}
      onClick={() => onSelect(person)}
    >
      {person.photoUrl && (
        <img
          src={person.photoUrl}
          alt={person.name}
          loading={isEager && index < 3 ? "eager" : "lazy"}
          decoding="async"
          draggable="false"
        />
      )}
      <div className="portrait-caption">
        <h2>{person.name}</h2>
        {person.location && <p>{person.location.replace(/^[_\s]+/, "")}</p>}
        {person.instagram && <p>{person.instagram}</p>}
      </div>
    </button>
  );
}

export default function PageSlide({
  pageIndex,
  people,
  pageCount,
  onChangePage,
  activeClass,
  isActivePage,
  shouldRenderImages,
}) {
  const [selectedPerson, setSelectedPerson] = useState(null);
  const coverUrl = shouldRenderImages ? getCoverUrl(activeClass, pageIndex + 1) : undefined;

  return (
    <section
      className="page-slide"
      aria-label={`Page ${pageIndex + 1}`}
    >
      <section className="cover" aria-label="Yearbook cover">
        <img className="cover-paper" src={tornPaper} alt="" aria-hidden="true" />
        {coverUrl && (
          <img
            className="cover-image"
            src={coverUrl}
            alt=""
            decoding="async"
          />
        )}
      </section>

      <nav className="page-control" aria-label="Browse yearbook pages">
        <button
          className="page-arrow"
          type="button"
          onClick={() => onChangePage(-1)}
          aria-label="Previous page"
        >
          <ArrowIcon direction="prev" />
        </button>
        <span className="page-number" aria-live="polite">
          <span>{pageIndex + 1}</span>
          <span className="page-divider">/</span>
          <span className="page-total">{pageCount}</span>
        </span>
        <button
          className="page-arrow"
          type="button"
          onClick={() => onChangePage(1)}
          aria-label="Next page"
        >
          <ArrowIcon direction="next" />
        </button>
      </nav>

      <section className="people-grid" aria-label={`Portraits on page ${pageIndex + 1}`}>
        {shouldRenderImages &&
          people.map((person, index) => (
            <Portrait
              key={person.id}
              person={person}
              index={index}
              isEager={isActivePage}
              onSelect={setSelectedPerson}
            />
          ))}
      </section>

      {selectedPerson && (
        <Lightbox
          src={selectedPerson.photoUrl}
          alt={selectedPerson.name}
          label={selectedPerson.name}
          quote={selectedPerson.quote}
          instagram={selectedPerson.instagram}
          closeLabel="Close yearbook card"
          className="person-lightbox"
          onClose={() => setSelectedPerson(null)}
        />
      )}
    </section>
  );
}
