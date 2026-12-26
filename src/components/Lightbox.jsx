import { useEffect, useState } from "react";
import "../styles/lightbox.css";

export default function Lightbox({
  src,
  alt,
  label,
  closeLabel = "Close photo",
  className = "",
  onClose,
}) {
  const [isLandscape, setIsLandscape] = useState(false);

  useEffect(() => {
    setIsLandscape(false);
  }, [src]);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const frameClass = `lightbox-frame${isLandscape ? " is-landscape" : ""}${
    label ? " has-label" : ""
  }`;

  return (
    <div
      className={`lightbox${className ? ` ${className}` : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label={label || alt}
      onClick={onClose}
    >
      <button
        type="button"
        className="lightbox-close"
        aria-label={closeLabel}
        onClick={onClose}
      >
        ×
      </button>

      <div className={frameClass} onClick={(event) => event.stopPropagation()}>
        {src ? (
          <img
            src={src}
            alt={alt}
            onLoad={(event) => {
              const image = event.currentTarget;
              setIsLandscape(image.naturalWidth / image.naturalHeight >= 1.3);
            }}
          />
        ) : (
          <div className="lightbox-placeholder" aria-hidden="true" />
        )}
      </div>

      {label && (
        <p className="lightbox-label" onClick={(event) => event.stopPropagation()}>
          {label}
        </p>
      )}
    </div>
  );
}
