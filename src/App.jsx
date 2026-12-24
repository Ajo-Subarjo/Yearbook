import { useRef, useState } from "react";
import Header from "./components/Header.jsx";
import PageFrame from "./components/PageFrame.jsx";
import PageSlide from "./components/PageSlide.jsx";
import {
  archives,
  classNames,
  getClassNumber,
  getPageNumbers,
  getStartingPage,
} from "./data/archives.js";

export default function App() {
  const [activeClass, setActiveClass] = useState(classNames[0]);
  const [isClassMenuOpen, setIsClassMenuOpen] = useState(false);
  const archive = archives[activeClass] ?? {};
  const classNumber = getClassNumber(activeClass);
  const pageNumbers = getPageNumbers(archive);
  const [activeIndex, setActiveIndex] = useState(() => getStartingPage(pageNumbers));
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const startX = useRef(null);

  function resetDrag() {
    startX.current = null;
    setDragOffset(0);
    setIsDragging(false);
  }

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

    resetDrag();
  }

  return (
    <>
      <Header
        classNames={classNames}
        activeClass={activeClass}
        isMenuOpen={isClassMenuOpen}
        onToggleMenu={() => setIsClassMenuOpen((open) => !open)}
        onSelectClass={selectClass}
      />

      <main className="yearbook">
        <PageFrame classNumber={classNumber} />
        <section
          className="page-window"
          aria-label="Yearbook pages"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={resetDrag}
        >
          <div
            className={`page-track${isDragging ? " is-dragging" : ""}`}
            style={{ transform: `translateX(calc(-${activeIndex * 100}% + ${dragOffset}px))` }}
          >
            {pageNumbers.map((pageNumber, pageIndex) => (
              <PageSlide
                key={pageNumber}
                pageNumber={pageNumber}
                pageIndex={pageIndex}
                people={archive[pageNumber] ?? []}
                pageCount={pageNumbers.length}
                onChangePage={changePage}
                activeClass={activeClass}
              />
            ))}
          </div>
        </section>

        <footer className="yearbook-footer" aria-label="Yearbook footer">
          <span />
          <strong>EXVERTY 33</strong>
          <span />
        </footer>
      </main>
    </>
  );
}
