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
    const mediaElements = Array.from(document.querySelectorAll(MEDIA_SELECTOR)).filter(
      (media) => !media.closest(".school-gallery.is-heritage-gallery"),
    );
    let imageData;
    let intervalId;
    let grainScale = GRAIN_SCALE;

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
      mediaElements.forEach((media) => {
        const bounds = media.getBoundingClientRect();
        context.clearRect(
          bounds.left * grainScale,
          bounds.top * grainScale,
          bounds.width * grainScale,
          bounds.height * grainScale,
        );
      });
    }

    function resizeCanvas() {
      grainScale = smallScreen.matches ? 0.35 : GRAIN_SCALE;
      canvas.width = Math.max(1, Math.ceil(window.innerWidth * grainScale));
      canvas.height = Math.max(1, Math.ceil(window.innerHeight * grainScale));
      imageData = context.createImageData(canvas.width, canvas.height);
      drawGrain();
    }

    function updateAnimation() {
      window.clearInterval(intervalId);
      if (!reducedMotion.matches && !document.hidden) {
        intervalId = window.setInterval(drawGrain, smallScreen.matches ? 220 : 42);
      }
    }

    function handleScreenSizeChange() {
      resizeCanvas();
      updateAnimation();
    }

    resizeCanvas();
    updateAnimation();
    window.addEventListener("resize", resizeCanvas);
    document.addEventListener("visibilitychange", updateAnimation);
    reducedMotion.addEventListener("change", updateAnimation);
    smallScreen.addEventListener("change", handleScreenSizeChange);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("resize", resizeCanvas);
      document.removeEventListener("visibilitychange", updateAnimation);
      reducedMotion.removeEventListener("change", updateAnimation);
      smallScreen.removeEventListener("change", handleScreenSizeChange);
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