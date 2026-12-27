import "../styles/header.css";

export default function Header({
  onGoHome,
  extracurricularHref,
  guruHref,
  sejarahHref,
  isExtracurricularPage,
  isGuruPage,
  isSejarahPage,
}) {
  return (
    <header className="headbar">
      <button className="headbar-title" type="button" onClick={onGoHome}>
        YEARBOOK
      </button>
      <a
        className="headbar-link"
        href={extracurricularHref}
        aria-current={isExtracurricularPage ? "page" : undefined}
      >
        Extraculiculer
      </a>
      <a
        className="headbar-link"
        href={guruHref}
        aria-current={isGuruPage ? "page" : undefined}
      >
        Guru
      </a>
      <a
        className="headbar-link"
        href={sejarahHref}
        aria-current={isSejarahPage ? "page" : undefined}
      >
        Sejarah
      </a>
    </header>
  );
}
