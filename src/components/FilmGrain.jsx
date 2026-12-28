import { useEffect, useRef, useState } from "react";

const GRAIN_SCALE = 0.5;
const GRAIN_ALPHA_MIN = 15;
const GRAIN_ALPHA_RANGE = 41;
const MEDIA_SELECTOR = [
  ".gallery-card",
  ".school-spot-frame",
  ".activity-photo",
  ".guru-photo",
  ".cover-image",
  ".portrait-card img",
  ".guru-zoom-photo",
].join(", ");

export default function FilmGrain() {
  const canvasRef = useRef(null);
  const [isEnabled, setIsEnabled] = useState(true);

  useEffect(() => {
    if (!isEnabled) return undefined;

    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return undefined;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const smallScreen = window.matchMedia("(max-width: 600px)");
    let imageData;
    let intervalId;

    function drawGrain() {
      if (!imageData) return;

      const pixels = imageData.data;
      for (let index = 0; index < pixels.length; index += 4) {
        const shade = Math.random() < 0.5 ? 0 : 255;
        pixels[index] = shade;
        pixels[index + 1] = shade;
        pixels[index + 2] = shade;
        pixels[index + 3] = GRAIN_ALPHA_MIN + Math.floor(Math.random() * GRAIN_ALPHA_RANGE);
      }

      context.putImageData(imageData, 0, 0);
      document.querySelectorAll(MEDIA_SELECTOR).forEach((media) => {
        const bounds = media.getBoundingClientRect();
        context.clearRect(bounds.left, bounds.top, bounds.width, bounds.height);
      });
    }

    function resizeCanvas() {
      canvas.width = Math.max(1, Math.ceil(window.innerWidth * GRAIN_SCALE));
      canvas.height = Math.max(1, Math.ceil(window.innerHeight * GRAIN_SCALE));
      imageData = context.createImageData(canvas.width, canvas.height);
      drawGrain();
    }

    function updateAnimation() {
      window.clearInterval(intervalId);
      if (!reducedMotion.matches) {
        intervalId = window.setInterval(drawGrain, smallScreen.matches ? 160 : 42);
      }
    }

    resizeCanvas();
    updateAnimation();
    window.addEventListener("resize", resizeCanvas);
    reducedMotion.addEventListener("change", updateAnimation);
    smallScreen.addEventListener("change", updateAnimation);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("resize", resizeCanvas);
      reducedMotion.removeEventListener("change", updateAnimation);
      smallScreen.removeEventListener("change", updateAnimation);
    };
  }, [isEnabled]);

  return (
    <>
      {isEnabled && (
        <canvas ref={canvasRef} className="film-grain-overlay" aria-hidden="true" />
      )}
      <button
        className="film-grain-control"
        type="button"
        onClick={() => setIsEnabled((enabled) => !enabled)}
        aria-label={`Turn grain ${isEnabled ? "off" : "on"}`}
        aria-pressed={isEnabled}
      >
        GRAIN {isEnabled ? "ON" : "OFF"}
      </button>
    </>
  );
}