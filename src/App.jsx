import { useRef, useState } from "react";

const recordModules = import.meta.glob("../output/Kelas */data/*.json", {
  eager: true,
  import: "default",
});
const photoUrls = import.meta.glob("../output/Kelas */images/*.{webp,png,jpg,jpeg}", {
  eager: true,
  query: "?url",
  import: "default",
});

const archives = {};

Object.entries(recordModules).forEach(([path, person]) => {
  if (!/\/\d+\.json$/.test(path)) return;

  const className = path.match(/\/(Kelas 12\.\d+)\/data\/\d+\.json$/)?.[1];
  if (!className) return;

  archives[className] ??= {};
  const page = String(person.page);
  archives[className][page] ??= [];
  archives[className][page].push(person);
});

Object.values(archives).forEach((archive) => {
  Object.values(archive).forEach((people) => {
    people.sort((first, second) => Number(first.id) - Number(second.id));
  });
});

const classNames = Object.keys(archives).sort((first, second) => {
  const firstNumber = Number(first.match(/12\.(\d+)$/)?.[1]);
  const secondNumber = Number(second.match(/12\.(\d+)$/)?.[1]);
  return firstNumber - secondNumber;
});

function getPageNumbers(archive) {
  return Object.keys(archive).map(Number).sort((first, second) => first - second);
}

function getStartingPage(pageNumbers) {
  const requestedPage = Number(window.location.pathname.match(/^\/yearbook\/(\d+)\/?$/)?.[1]);
  return requestedPage >= 1 && requestedPage <= pageNumbers.length
    ? requestedPage - 1
    : Math.max(0, pageNumbers.indexOf(requestedPage));
}

function Portrait({ person, index }) {
  return (
    <article className="portrait-card">
      <div className="portrait-frame">
        <img
          src={photoUrls[`../${person.photo}`]}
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

function renderCornerShapes(classNumber, position) {
  const isTop = position === "tl" || position === "tr";
  const isLeafCurve = position === "tl" || position === "br";

  switch (classNumber) {
    case 1:
      // Arch top, sharp L-bracket bottom
      return isTop ? (
        <path
          d="M 44,1.5 L 26,1.5 Q 1.5,1.5 1.5,26 L 1.5,44"
          strokeWidth="2"
        />
      ) : (
        <path d="M 44,1.5 L 1.5,1.5 L 1.5,44" strokeWidth="2" />
      );
    case 2:
      // Soft rounded corners
      return (
        <path
          d="M 44,1.5 L 16,1.5 Q 1.5,1.5 1.5,16 L 1.5,44"
          strokeWidth="2"
        />
      );
    case 3:
      // Deep capsule / pill curves with hairline echo
      return (
        <>
          <path
            d="M 44,2 L 34,2 C 12,2 2,14 2,34 L 2,44"
            strokeWidth="2"
          />
          <path
            d="M 38,6.5 L 33,6.5 C 16,6.5 6.5,16 6.5,33 L 6.5,38"
            strokeWidth="1"
            opacity="0.55"
          />
        </>
      );
    case 4:
      // Octagon chamfered bevel corners
      return (
        <>
          <path d="M 44,1.5 L 18,1.5 L 1.5,18 L 1.5,44" strokeWidth="2" />
          <path
            d="M 36,6.5 L 20,6.5 L 6.5,20 L 6.5,36"
            strokeWidth="1"
            opacity="0.55"
          />
        </>
      );
    case 5:
      // Polaroid photo-corner mount
      return (
        <>
          <path
            d="M 2,2 L 19,2 L 2,19 Z"
            fill="currentColor"
            stroke="none"
            opacity="0.18"
          />
          <path d="M 36,2 L 2,2 L 2,36" strokeWidth="2" />
          <path d="M 21,2 L 2,21" strokeWidth="1.4" opacity="0.85" />
        </>
      );
    case 6:
      // Double-line rectangle inspired stepped Art-Deco corner + diamond
      return (
        <>
          <path
            d="M 1,44 L 10,44 L 10,10 L 44,10 L 44,1 Z"
            strokeWidth="1.5"
          />
          <polygon
            points="19.5,15.5 23.5,19.5 19.5,23.5 15.5,19.5"
            fill="currentColor"
            stroke="none"
          />
        </>
      );
    case 7:
      // Asymmetric leaf: curved tl/br, sharp tr/bl
      return isLeafCurve ? (
        <path
          d="M 44,1.5 L 30,1.5 Q 1.5,1.5 1.5,30 L 1.5,44"
          strokeWidth="2"
        />
      ) : (
        <>
          <path d="M 44,1.5 L 1.5,1.5 L 1.5,44" strokeWidth="2" />
          <path
            d="M 32,6.5 L 6.5,6.5 L 6.5,32"
            strokeWidth="1"
            opacity="0.5"
          />
        </>
      );
    case 8:
      // Classic oval sweeping double arc
      return (
        <>
          <path d="M 46,2 Q 2,2 2,46" strokeWidth="1.75" />
          <path d="M 38,7 Q 7,7 7,38" strokeWidth="1" opacity="0.5" />
        </>
      );
    case 9:
      // Soft arch top, softly rounded bottom
      return isTop ? (
        <>
          <path
            d="M 44,1.5 L 28,1.5 Q 1.5,1.5 1.5,28 L 1.5,44"
            strokeWidth="1.75"
          />
          <path
            d="M 38,6.5 L 28,6.5 Q 6.5,6.5 6.5,28 L 6.5,38"
            strokeWidth="1"
            opacity="0.5"
          />
        </>
      ) : (
        <path
          d="M 44,1.5 L 12,1.5 Q 1.5,1.5 1.5,12 L 1.5,44"
          strokeWidth="1.75"
        />
      );
    case 10:
      // Bold L-bracket (paired with subtle top masking tape)
      return <path d="M 44,2 L 2,2 L 2,44" strokeWidth="2.5" />;
    case 11:
      // Concave ticket / scalloped inward corner scoops
      return (
        <>
          <path
            d="M 44,2 L 20,2 A 18,18 0 0 1 2,20 L 2,44"
            strokeWidth="2"
          />
          <path
            d="M 38,7 L 23,7 A 16,16 0 0 1 7,23 L 7,38"
            strokeWidth="1"
            opacity="0.5"
          />
        </>
      );
    case 12:
    default:
      // Double-line arch top, double-line sharp bottom
      return isTop ? (
        <>
          <path
            d="M 44,1.5 L 26,1.5 Q 1.5,1.5 1.5,26 L 1.5,44"
            strokeWidth="1.6"
          />
          <path
            d="M 38,6.5 L 26,6.5 Q 6.5,6.5 6.5,26 L 6.5,38"
            strokeWidth="1"
            opacity="0.6"
          />
        </>
      ) : (
        <>
          <path d="M 44,1.5 L 1.5,1.5 L 1.5,44" strokeWidth="1.6" />
          <path
            d="M 38,6.5 L 6.5,6.5 L 6.5,38"
            strokeWidth="1"
            opacity="0.6"
          />
        </>
      );
  }
}

function FrameCorner({ classNumber, position }) {
  return (
    <svg
      className={`frame-corner is-${position}`}
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeLinecap="square"
      aria-hidden="true"
      focusable="false"
    >
      <g className="frame-corner-strokes">
        {renderCornerShapes(classNumber, position)}
      </g>
    </svg>
  );
}

function PageFrame({ classNumber }) {
  return (
    <div className={`page-frame frame-class-${classNumber}`} aria-hidden="true">
      {classNumber === 10 && <span className="frame-tape" />}
      <FrameCorner classNumber={classNumber} position="tl" />
      <FrameCorner classNumber={classNumber} position="tr" />
      <FrameCorner classNumber={classNumber} position="bl" />
      <FrameCorner classNumber={classNumber} position="br" />
    </div>
  );
}

function ArrowIcon({ direction = "prev" }) {
  return (
    <img
      src={"src/assets/arrow.svg"}
      alt=""
      aria-hidden="true"
      className={`page-arrow-icon${direction === "next" ? " is-next" : ""}`}
    />
  );
}

function PageSlide({ pageIndex, people, pageCount, onChangePage, activeClass }) {
  const classNumber = Number(activeClass.match(/12\.(\d+)$/)?.[1] ?? "1");

  return (
    <section
      className={`page-slide class-theme-${classNumber}`}
      aria-label={`Page ${pageIndex + 1}`}
    >
      <PageFrame classNumber={classNumber} />

      <section className="cover" aria-label="Blank landscape cover image">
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

export default function App() {
  const [activeClass, setActiveClass] = useState(classNames[0]);
  const [isClassMenuOpen, setIsClassMenuOpen] = useState(false);
  const archive = archives[activeClass] ?? {};
  const pageNumbers = getPageNumbers(archive);
  const [activeIndex, setActiveIndex] = useState(() => getStartingPage(pageNumbers));
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const startX = useRef(null);

  function changePage(direction) {
    setActiveIndex((current) => (
      (current + direction + pageNumbers.length) % pageNumbers.length
    ));
  }

  function selectClass(className) {
    setActiveClass(className);
    setActiveIndex(0);
    setDragOffset(0);
    setIsClassMenuOpen(false);
  }

  function handlePointerDown(event) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (event.target.closest("button")) return;

    startX.current = event.clientX;
    setIsDragging(true);
    event.currentTarget.setPointerCapture?.(event.pointerId);
  }

  function handlePointerMove(event) {
    if (startX.current === null) return;

    const distance = event.clientX - startX.current;
    const atStart = activeIndex === 0 && distance > 0;
    const atEnd = activeIndex === pageNumbers.length - 1 && distance < 0;
    setDragOffset(atStart || atEnd ? distance * 0.35 : distance);
  }

  function handlePointerUp(event) {
    if (startX.current === null) return;

    const distance = event.clientX - startX.current;
    const threshold = Math.min(100, event.currentTarget.clientWidth * 0.18);

    if (Math.abs(distance) > threshold) {
      changePage(distance < 0 ? 1 : -1);
    }

    startX.current = null;
    setDragOffset(0);
    setIsDragging(false);
  }

  return (
    <>
      <header className="headbar">
        <span className="headbar-title">YEARBOOK</span>
        <div className="kelas-menu">
          <button
            className="kelas-menu-button"
            type="button"
            aria-haspopup="menu"
            aria-expanded={isClassMenuOpen}
            onClick={() => setIsClassMenuOpen((open) => !open)}
          >
            <span>Kelas</span>
            <strong>{activeClass}</strong>
            <span aria-hidden="true">⌄</span>
          </button>
          {isClassMenuOpen && (
            <div className="kelas-options" role="menu" aria-label="Choose a class">
              {classNames.map((className) => (
                <button
                  key={className}
                  className={className === activeClass ? "active" : ""}
                  type="button"
                  role="menuitem"
                  onClick={() => selectClass(className)}
                >
                  {className}
                </button>
              ))}
            </div>
          )}
        </div>
      </header>

      <main className="yearbook">
        <section
          className="page-window"
          aria-label="Yearbook pages"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={() => {
            startX.current = null;
            setDragOffset(0);
            setIsDragging(false);
          }}
        >
          <div
            className={`page-track${isDragging ? " is-dragging" : ""}`}
            style={{ transform: `translateX(calc(-${activeIndex * 100}% + ${dragOffset}px))` }}
          >
            {pageNumbers.map((pageNumber, pageIndex) => (
              <PageSlide
                key={pageNumber}
                pageIndex={pageIndex}
                people={archive[pageNumber] ?? []}
                pageCount={pageNumbers.length}
                onChangePage={changePage}
                activeClass={activeClass}
              />
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
