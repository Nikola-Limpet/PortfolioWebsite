import Astrolabe from "./Astrolabe";
import { useEffect, useRef } from "react";

// The still is rendered from the same model. It stays in place until the
// first WebGL frame, and handles reduced motion and unavailable GPUs.
export default function Orbit({ active, pilot }) {
  const canvas = useRef(null);
  useEffect(() => {
    if (!active) return;
    const surface = canvas.current;
    let cancelled = false;
    const hide = () => {
      delete surface.dataset.live;
    };
    const show = () => {
      surface.dataset.live = "true";
    };
    surface.addEventListener("webglcontextlost", hide);
    surface.addEventListener("webglcontextrestored", show);
    import("../lib/wizard")
      .then(async ({ createWizard, loadPortrait }) => {
        if (cancelled) return;
        const portrait = await loadPortrait();
        if (cancelled) return portrait.dispose();
        pilot.current = createWizard(surface, portrait);
        if (pilot.current) show();
        else portrait.dispose();
      })
      .catch(() => {
        if (!cancelled) hide();
      });
    return () => {
      cancelled = true;
      surface.removeEventListener("webglcontextlost", hide);
      surface.removeEventListener("webglcontextrestored", show);
      hide();
      pilot.current?.destroy();
      pilot.current = null;
    };
  }, [active, pilot]);

  return (
    <div className="orbit" aria-hidden="true">
      <div className="orbit-origin" />
      <div className="orbit-art">
        <Astrolabe />
        <canvas ref={canvas} className="pilot" />
        <img
          src="/world/wizard.webp"
          className="pilot-poster"
          width="1200"
          height="1200"
          alt=""
          fetchpriority="high"
        />
      </div>
    </div>
  );
}
