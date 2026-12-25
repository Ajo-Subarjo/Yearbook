import { useRef, useState } from "react";
import Footer from "../components/Footer.jsx";
import PageFrame from "../components/PageFrame.jsx";
import PageSlide from "../components/PageSlide.jsx";
import arrowIcon from "../assets/arrow.svg";
import { classEntries, classNames, getStartingPage } from "../data/archives.js";
import "../styles/yearbook.css";

const pageCountsByClass = Object.fromEntries(
  classEntries.map((entry) => [entry.className, entry.pageNumbers.length]),
);

export default function YearbookPage({
  activeClass,
  previousClass,
  onChangeClass,
}) {
  const [pageIndices, setPageIndices] = useState(() => {
    const initial = classEntries[0];
    return initial ? { [initial.className]: getStartingPage(initial.pageNumbers) } : {};
  });
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const startX = useRef(null);

  const activeClassIndex = Math.max(0, classNames.indexOf(activeClass));

  function resetDrag() {
    startX.current = null;
    setDragOffset(0);
    setIsDragging(false);
  }

  function changePage(className, direction) {
    const pageCount = pageCountsByClass[className] ?? 0;
    if (pageCount === 0) return;

    setPageIndices((current) => {
      const currentIndex = current[className] ?? 0;
      return {
        ...current,
        [className]: (currentIndex + direction + pageCount) % pageCount,
      };
    });
  }

  function handleChangeClass(direction) {
    resetDrag();
    onChangeClass(direction);
  }

  function handlePointerDown(event, className) {
    if (className !== activeClass) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (event.target.closest("button")) return;

    startX.current = event.clientX;
    setIsDragging(true);
    event.currentTarget.setPointerCapture?.(event.pointerId);
  }

  function handlePointerMove(event, className, pageCount) {
    if (className !== activeClass || startX.current === null) return;

    const currentIndex = pageIndices[className] ?? 0;
    const distance = event.clientX - startX.current;
    const atStart = currentIndex === 0 && distance > 0;
    const atEnd = currentIndex === pageCount - 1 && distance < 0;
    setDragOffset(atStart || atEnd ? distance * 0.35 : distance);
  }

  function handlePointerUp(event, className) {
    if (className !== activeClass || startX.current === null) return;

    const distance = event.clientX - startX.current;
    const threshold = Math.min(100, event.currentTarget.clientWidth * 0.18);

    if (Math.abs(distance) > threshold) {
      changePage(className, distance < 0 ? 1 : -1);
    }

    resetDrag();
  }

  return (
    <main className="yearbook">
      <div className="class-window">
        <div
          className="class-track"
          style={{ transform: `translateY(-${activeClassIndex * 100}%)` }}
        >
          {classEntries.map(({ className, classNumber, archive, pageNumbers }) => {
            const currentIndex = pageIndices[className] ?? 0;
            const isActiveClass = className === activeClass;
            const shouldRenderImages = isActiveClass || className === previousClass;
            const activeOffset = isActiveClass ? dragOffset : 0;

            return (
              <section
                key={className}
                className={`class-slide${isActiveClass ? " is-active" : ""}`}
                aria-label={className}
                aria-hidden={!isActiveClass}
              >
                <div className="class-slide-content">
                  <PageFrame classNumber={classNumber} />
                  <section
                    className="page-window"
                    aria-label={`${className} yearbook pages`}
                    onPointerDown={(event) => handlePointerDown(event, className)}
                    onPointerMove={(event) => handlePointerMove(event, className, pageNumbers.length)}
                    onPointerUp={(event) => handlePointerUp(event, className)}
                    onPointerCancel={resetDrag}
                  >
                    <div
                      className={`page-track${isActiveClass && isDragging ? " is-dragging" : ""}`}
                      style={{
                        transform: `translateX(calc(-${currentIndex * 100}% + ${activeOffset}px))`,
                      }}
                    >
                      {pageNumbers.map((pageNumber, pageIndex) => (
                        <PageSlide
                          key={pageNumber}
                          pageIndex={pageIndex}
                          people={archive[pageNumber] ?? []}
                          pageCount={pageNumbers.length}
                          onChangePage={(direction) => changePage(className, direction)}
                          activeClass={className}
                          isActivePage={isActiveClass && pageIndex === currentIndex}
                          shouldRenderImages={shouldRenderImages}
                        />
                      ))}
                    </div>
                  </section>

                  <Footer />
                </div>
              </section>
            );
          })}
        </div>
      </div>

      <nav className="kelas-control" aria-label="Browse classes">
        <button
          className="kelas-arrow"
          type="button"
          onClick={() => handleChangeClass(-1)}
          aria-label="Previous class"
        >
          <img
            src={arrowIcon}
            alt=""
            aria-hidden="true"
            className="kelas-arrow-icon is-prev"
          />
        </button>
        <span className="kelas-number" aria-live="polite">
          <span>{activeClassIndex + 1}</span>
          <span className="kelas-divider">/</span>
          <span className="kelas-total">{classNames.length}</span>
        </span>
        <button
          className="kelas-arrow"
          type="button"
          onClick={() => handleChangeClass(1)}
          aria-label="Next class"
        >
          <img
            src={arrowIcon}
            alt=""
            aria-hidden="true"
            className="kelas-arrow-icon is-next"
          />
        </button>
      </nav>
    </main>
  );
}
