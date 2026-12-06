// A decorative wizard-world sprite that drifts at its own depth as it crosses
// the viewport. The night-sky engine reads the data attributes (fractions of
// the viewport) and writes the transform; the inner image carries an optional
// idle float in CSS, so scroll depth and idle motion never fight over one
// transform. Pause, still mode and reduced motion leave it at rest.
export default function DepthSprite({
  name,
  width,
  height,
  className = "",
  depth = 0,
  drift = 0,
  tilt = 0,
  max,
  maxNarrow,
  float = "bob",
}) {
  return (
    <div
      className={`depth-sprite ${className}`}
      data-depth={depth}
      data-drift={drift || undefined}
      data-tilt={tilt || undefined}
      data-max={max}
      data-max-narrow={maxNarrow}
      aria-hidden="true"
    >
      <img
        className={float ? `sprite-${float}` : undefined}
        src={`/world/${name}.webp`}
        width={width}
        height={height}
        alt=""
        loading="lazy"
        decoding="async"
      />
    </div>
  );
}
