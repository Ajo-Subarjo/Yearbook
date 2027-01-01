import logo from "../assets/LOGO.png";
import "../styles/header.css";

export default function Header({
  onGoHome,
  extracurricularHref,
  guruHref,
  sejarahHref,
  dovertyHref,
  celebrationHref,
  pesanHref,
  memoHref,
  isExtracurricularPage,
  isGuruPage,
  isSejarahPage,
  isDovertyPage,
  isCelebrationPage,
  isPesanPage,
  isMemoPage,
}) {
  return (
    <header className="headbar">
      <button className="headbar-title" type="button" onClick={onGoHome}>
        <img src={logo} alt="" />
        EXVERTY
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
      <a
        className="headbar-link"
        href={pesanHref}
        aria-current={isPesanPage ? "page" : undefined}
      >
        Pesan
      </a>
      <a
        className="headbar-link"
        href={memoHref}
        aria-current={isMemoPage ? "page" : undefined}
      >
        Memo
      </a>
    </header>
  );
}
