import { useEffect, useRef } from "react";
import "../styles/doverty.css";

const PHOTOS = [
  { title: "", format: "landscape" },
  { title: "BPH", format: "square" },
  { title: "ACARA", format: "square" },
  { title: "DDA&HUMAS", format: "square" },
  { title: "", format: "landscape" },
  { title: "AKOMODASI", format: "square" },
  { title: "KOORLAP", format: "square" },
  { title: "PDD", format: "square" },
];

const clamp = (value, min, max) => Math.max(min, Math.min(value, max));

function getCurve(from, to, index) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const distance = Math.hypot(dx, dy);
  const bend = Math.min(110, distance * 0.24) * (index % 2 === 0 ? 1 : -1);
  const normalX = distance ? -dy / distance : 0;
  const normalY = distance ? dx / distance : 1;

  return {
    control1: {
      x: from.x + dx * 0.32 + normalX * bend,
      y: from.y + dy * 0.32 + normalY * bend,
    },
    control2: {
      x: from.x + dx * 0.68 + normalX * bend,
      y: from.y + dy * 0.68 + normalY * bend,
    },
  };
}

function estimateCurveLength(from, control1, control2, to) {
  let length = 0;
  let previous = from;
  const steps = 20;

  for (let step = 1; step <= steps; step += 1) {
    const t = step / steps;
    const inverse = 1 - t;
    const point = {
      x:
        inverse ** 3 * from.x +
        3 * inverse ** 2 * t * control1.x +
        3 * inverse * t ** 2 * control2.x +
        t ** 3 * to.x,
      y:
        inverse ** 3 * from.y +
        3 * inverse ** 2 * t * control1.y +
        3 * inverse * t ** 2 * control2.y +
        t ** 3 * to.y,
    };
    length += Math.hypot(point.x - previous.x, point.y - previous.y);
    previous = point;
  }

  return length;
}

export default function DovertyPage() {
  const galleryRef = useRef(null);
  const pathRef = useRef(null);
  const geometryRef = useRef({
    top: 0,
    height: 0,
    thresholds: [],
    pointScrolls: [],
    total: 0,
  });

  useEffect(() => {
    const gallery = galleryRef.current;
    const path = pathRef.current;
    if (!gallery || !path) return undefined;

    const cards = Array.from(gallery.querySelectorAll("[data-doverty-card]"));
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    const updateProgress = () => {
      const { top, height, thresholds, pointScrolls, total } = geometryRef.current;
      const isWideScreen = window.matchMedia("(min-width: 1100px)").matches;
      const start = top - window.innerHeight * 0.25;
      const end = top + height - window.innerHeight * 0.85;
      let drawnLength = total * clamp(
        (window.scrollY - start) / Math.max(1, end - start),
        0,
        1,
      );

      if (isWideScreen && pointScrolls.length > 1) {
        const scrollY = window.scrollY;
        let segment = pointScrolls.findIndex((pointScroll) => scrollY < pointScroll);

        if (segment === 0) {
          drawnLength = 0;
        } else if (segment === -1) {
          drawnLength = total;
        } else {
          const previousScroll = pointScrolls[segment - 1];
          const nextScroll = pointScrolls[segment];
          const segmentProgress = clamp(
            (scrollY - previousScroll) / Math.max(1, nextScroll - previousScroll),
            0,
            1,
          );
          drawnLength =
            thresholds[segment - 1] +
            (thresholds[segment] - thresholds[segment - 1]) * segmentProgress;
        }
      }

      path.style.strokeDashoffset = `${total - drawnLength}`;
      cards.forEach((card, index) => {
        card.classList.toggle(
          "is-revealed",
          reducedMotion.matches ||
            (isWideScreen
              ? window.scrollY >= (pointScrolls[index] ?? Infinity)
              : drawnLength >= (thresholds[index] ?? 0)),
        );
      });
    };

    const measure = () => {
      const galleryBounds = gallery.getBoundingClientRect();
      const points = cards.map((card) => {
        return {
          x: card.offsetLeft + card.offsetWidth / 2,
          y: card.offsetTop + 2,
        };
      });
      let pathData = "";
      let estimatedLength = 0;
      const thresholds = [0];

      points.forEach((point, index) => {
        if (index === 0) {
          pathData = `M ${point.x} ${point.y}`;
          return;
        }
        const previous = points[index - 1];
        const { control1, control2 } = getCurve(previous, point, index - 1);
        pathData += ` C ${control1.x} ${control1.y}, ${control2.x} ${control2.y}, ${point.x} ${point.y}`;
        estimatedLength += estimateCurveLength(previous, control1, control2, point);
        thresholds.push(estimatedLength);
      });

      path.setAttribute("d", pathData);
      const total = path.getTotalLength();
      const scale = estimatedLength ? total / estimatedLength : 1;
      path.style.strokeDasharray = `${total}`;
      geometryRef.current = {
        top: galleryBounds.top + window.scrollY,
        height: galleryBounds.height,
        thresholds: thresholds.map((threshold) => threshold * scale),
        pointScrolls: points.map((point) => {
          const pointScroll = galleryBounds.top + window.scrollY + point.y;
          return pointScroll - window.innerHeight * 0.5;
        }),
        total,
      };
      updateProgress();
    };

    const scheduleMeasure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };

    const resizeObserver = new ResizeObserver(scheduleMeasure);
    resizeObserver.observe(gallery);
    cards.forEach((card) => resizeObserver.observe(card));
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", scheduleMeasure);
    reducedMotion.addEventListener("change", updateProgress);
    measure();

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", scheduleMeasure);
      reducedMotion.removeEventListener("change", updateProgress);
    };
  }, []);

  return (
    <main className="doverty-page">
      <header className="doverty-heading">
        <h1>Doverty</h1>
        <p className="doverty-intro">
          Anggota Kepanitiaan Yearbook
        </p>
      </header>

      <section
        className="doverty-gallery"
        ref={galleryRef}
        aria-label="Photo memories"
      >
        <svg className="doverty-thread" aria-hidden="true">
          <path ref={pathRef} />
        </svg>
        {PHOTOS.map((photo, index) => (
          <article
            className={`doverty-card doverty-card-${photo.format} doverty-card-${index + 1}`}
            data-doverty-card
            key={photo.title}
          >
            <div
              className="doverty-photo-placeholder"
              role="img"
              aria-label={`${photo.format === "landscape" ? "Landscape" : "Square"} photo placeholder`}
            />
            {photo.title && <h2>{photo.title}</h2>}
          </article>
        ))}
      </section>
    </main>
  );
}
