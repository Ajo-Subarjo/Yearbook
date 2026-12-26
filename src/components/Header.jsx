import "../styles/header.css";

export default function Header({
  onGoHome,
  extracurricularHref,
  guruHref,
  isExtracurricularPage,
  isGuruPage,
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
    </header>
  );
}
