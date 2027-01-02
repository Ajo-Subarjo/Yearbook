import { useEffect, useRef, useState } from "react";
import logo from "../assets/optimized/header-logo.webp";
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
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef(null);

  const links = [
    { label: "Extraculiculer", href: extracurricularHref, active: isExtracurricularPage },
    { label: "Guru", href: guruHref, active: isGuruPage },
    { label: "Sejarah", href: sejarahHref, active: isSejarahPage },
    { label: "Doverty", href: dovertyHref, active: isDovertyPage },
    { label: "Celebration", href: celebrationHref, active: isCelebrationPage },
    { label: "Pesan", href: pesanHref, active: isPesanPage },
    { label: "Memo", href: memoHref, active: isMemoPage },
  ];

  useEffect(() => {
    if (!menuOpen) return undefined;

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    }

    function handlePointerDown(event) {
      if (headerRef.current && !headerRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("pointerdown", handlePointerDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [menuOpen]);

  function handleHomeClick() {
    setMenuOpen(false);
    onGoHome();
  }

  return (
    <header className="headbar" ref={headerRef}>
      <button className="headbar-title" type="button" onClick={handleHomeClick}>
        <img src={logo} alt="" width="96" height="96" />
        EXVERTY
      </button>

      <nav
        id="headbar-nav"
        className={`headbar-nav${menuOpen ? " is-open" : ""}`}
        aria-label="Main navigation"
      >
        {links.map((link) => (
          <a
            key={link.label}
            className="headbar-link"
            href={link.href}
            aria-current={link.active ? "page" : undefined}
            onClick={() => setMenuOpen(false)}
          >
            {link.label}
          </a>
        ))}
      </nav>

      <button
        className={`headbar-burger${menuOpen ? " is-open" : ""}`}
        type="button"
        aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={menuOpen}
        aria-controls="headbar-nav"
        onClick={() => setMenuOpen((open) => !open)}
      >
        <span />
        <span />
        <span />
      </button>
    </header>
  );
}
