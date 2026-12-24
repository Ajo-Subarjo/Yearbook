import tornPaper from "../assets/torn-paper-clip.svg";
import arrowIcon from "../assets/arrow.svg";
import { getClassNumber, getCoverUrl, getPhotoUrl } from "../data/archives.js";
import PageFrame from "./PageFrame.jsx";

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

function Portrait({ person, index }) {
  return (
    <article className="portrait-card">
      <div className="portrait-frame">
        <img
          src={getPhotoUrl(person.photo)}
          alt={person.name}
          loading={index < 3 ? "eager" : "lazy"}
          draggable="false"
        />
      </div>
      <div className="portrait-caption">
        <h2>{person.name}</h2>
        {person.location && <p>{person.location.replace(/^[_\s]+/, "")}</p>}
        {person.instagram && <p>{person.instagram}</p>}
      </div>
    </article>
  );
}

export default function PageSlide({
  pageNumber,
  pageIndex,
  people,
  pageCount,
  onChangePage,
  activeClass,
}) {
  const classNumber = getClassNumber(activeClass);
  const coverUrl = getCoverUrl(activeClass, pageIndex + 1);

  return (
    <section
      className={`page-slide class-theme-${classNumber}`}
      aria-label={`Page ${pageIndex + 1}`}
    >
      <PageFrame classNumber={classNumber} />

      <section className="cover" aria-label="Yearbook cover">
        <img className="cover-paper" src={tornPaper} alt="" aria-hidden="true" />
        {coverUrl && <img className="cover-image" src={coverUrl} alt="" aria-hidden="false" />}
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
        {people.map((person, index) => (
          <Portrait key={person.id} person={person} index={index} />
        ))}
      </section>

      <footer className="yearbook-footer" aria-label="Yearbook footer">
        <span />
        <strong>EXVERTY 33</strong>
        <span />
      </footer>
    </section>
  );
}
