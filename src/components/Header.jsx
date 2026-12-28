import logo from "../assets/LOGO.png";
import "../styles/header.css";

export default function Header({
  onGoHome,
  extracurricularHref,
  guruHref,
  sejarahHref,
  dovertyHref,
  celebrationHref,
  isExtracurricularPage,
  isGuruPage,
  isSejarahPage,
  isDovertyPage,
  isCelebrationPage,
}) {
  return (
    <header className="headbar">
      <button className="headbar-title" type="button" onClick={onGoHome}>
        <img src={logo} alt="" />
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
      <a
        className="headbar-link"
        href={dovertyHref}
        aria-current={isDovertyPage ? "page" : undefined}
      >
        Doverty
      </a>
      <a
        className="headbar-link"
        href={celebrationHref}
        aria-current={isCelebrationPage ? "page" : undefined}
      >
        Celebration
      </a>
    </header>
  );
}
