const CORNER_POSITIONS = ["tl", "tr", "bl", "br"];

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

export default function PageFrame({ classNumber }) {
  return (
    <div className={`page-frame frame-class-${classNumber}`} aria-hidden="true">
      {classNumber === 10 && <span className="frame-tape" />}
      {CORNER_POSITIONS.map((position) => (
        <FrameCorner key={position} classNumber={classNumber} position={position} />
      ))}
    </div>
  );
}
