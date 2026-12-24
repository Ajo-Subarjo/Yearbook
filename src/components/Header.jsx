export default function Header({
  classNames,
  activeClass,
  isMenuOpen,
  onToggleMenu,
  onSelectClass,
}) {
  return (
    <header className="headbar">
      <span className="headbar-title">YEARBOOK</span>
      <div className="kelas-menu">
        <button
          className="kelas-menu-button"
          type="button"
          aria-haspopup="menu"
          aria-expanded={isMenuOpen}
          onClick={onToggleMenu}
        >
          <span>Kelas</span>
          <strong>{activeClass}</strong>
          <span aria-hidden="true">⌄</span>
        </button>
        {isMenuOpen && (
          <div className="kelas-options" role="menu" aria-label="Choose a class">
            {classNames.map((className) => (
              <button
                key={className}
                className={className === activeClass ? "active" : ""}
                type="button"
                role="menuitem"
                onClick={() => onSelectClass(className)}
              >
                {className}
              </button>
            ))}
          </div>
        )}
      </div>
    </header>
  );
}
