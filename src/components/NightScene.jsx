import { useEffect, useRef, useState } from "react";
import { FiPause, FiPlay } from "react-icons/fi";
import useMotionPreference from "../hooks/useMotionPreference";
import { createNightSky } from "../lib/nightsky";
import { cat, corgi, firefly, robot } from "../lib/critters";

const plate = (name) => `/world/${name}.webp`;

export default function NightScene() {
  const reduced = useMotionPreference();
  const [paused, setPaused] = useState(false);
  const [state, setState] = useState("loading");
  const pausedRef = useRef(false);
  const engine = useRef(null);
  const launch = useRef(null);
  const canvas = useRef(null);
  const fxCanvas = useRef(null);
  const stage = useRef(null);
  const refs = {
    hills: useRef(null),
    city: useRef(null),
    tree: useRef(null),
    robot: useRef(null),
    corgi: useRef(null),
    corgiA: useRef(null),
    corgiB: useRef(null),
    rack: useRef(null),
    cat: useRef(null),
    firefly: useRef(null),
    ferns: useRef(null),
  };

  useEffect(() => {
    const hero = stage.current.closest(".hero");
    const timers = new Set();
    const bug = firefly(refs.firefly.current);
    let sky;
    function land() {
      const rack = refs.rack.current;
      rack.classList.remove("is-deployed");
      void rack.offsetWidth;
      rack.classList.add("is-deployed");
      const id = window.setTimeout(() => {
        rack.classList.remove("is-deployed");
        timers.delete(id);
      }, 1600);
      timers.add(id);
    }
    try {
      sky = createNightSky({
        canvas: canvas.current,
        fxCanvas: fxCanvas.current,
        root: hero,
        // Far to near: depth is how much a layer lags the scroll. Sway is the
        // pointer lean around the ridge, which is the anchor plane: layers
        // behind it move with the cursor (the farther, the more), the ferns
        // in front move against it. The copy lifts off ahead of the page and
        // dissolves.
        layers: [
          { el: refs.hills.current, depth: 0.55, sway: -10 },
          { el: refs.city.current, depth: 0.36, sway: -7 },
          { el: refs.tree.current, depth: 0.14, sway: -4 },
          { el: refs.ferns.current, depth: -0.22, sway: 24 },
          { el: hero.querySelector(".hero-copy"), depth: -0.12, fade: 0.6 },
          // Buttons leave first, so they never read as disabled mid-fade.
          { el: hero.querySelector(".hero-actions"), depth: 0, fade: 0.28 },
        ].filter((layer) => layer.el),
        critters: [
          robot(refs.robot.current),
          corgi(refs.corgi.current, {
            frames: [refs.corgiA.current, refs.corgiB.current],
            // Phones have a short stretch of ridge between robot and rack.
            range: window.matchMedia("(max-width: 640px)").matches
              ? 46
              : window.matchMedia("(max-aspect-ratio: 1/1)").matches
                ? 70
                : 140,
          }),
          bug,
          cat(refs.cat.current, { prey: bug }),
        ],
        onLand: land,
      });
    } catch {
      setState("fallback");
      return undefined;
    }
    engine.current = sky;
    if (reduced || pausedRef.current) sky.pause();
    setState(reduced ? "static" : "ready");

    // Clicking open sky in the hero launches a meteor that lands on the rack.
    // The engine takes hero coordinates so the landing tracks the rack.
    function launchAtRack() {
      const box = refs.rack.current.getBoundingClientRect();
      const origin = hero.getBoundingClientRect();
      return sky.launch(
        box.left - origin.left + box.width * 0.5,
        box.top - origin.top + box.height * 0.2,
      );
    }
    function onSkyClick(event) {
      if (event.target.closest("a, button, input, textarea, summary, label"))
        return;
      launchAtRack();
    }
    hero.addEventListener("click", onSkyClick);
    launch.current = launchAtRack;
    return () => {
      hero.removeEventListener("click", onSkyClick);
      launch.current = null;
      timers.forEach((id) => clearTimeout(id));
      refs.rack.current?.classList.remove("is-deployed");
      sky.destroy();
      engine.current = null;
    };
    // refs are stable objects created once per mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.motion =
      reduced || paused || state === "fallback" ? "still" : "on";
    return () => delete root.dataset.motion;
  }, [reduced, paused, state]);

  function toggleMotion() {
    const next = !paused;
    pausedRef.current = next;
    setPaused(next);
    if (next) engine.current?.pause();
    else engine.current?.resume();
  }

  function launchFromKeyboard() {
    launch.current?.();
  }

  const still = reduced || state === "fallback";
  const label = reduced
    ? "Reduced motion enabled"
    : state === "fallback"
      ? "Still background"
      : paused
        ? "Resume animation"
        : "Pause animation";

  return (
    <>
      <div className="night-sky" aria-hidden="true">
        <img
          className="night-sky-plate"
          src={plate("sky")}
          srcSet={`${plate("sky-small")} 1280w, ${plate("sky")} 2304w`}
          sizes="100vw"
          width="2304"
          height="930"
          alt=""
          fetchPriority="high"
        />
        <canvas className="night-sky-canvas" ref={canvas} />
      </div>
      <div
        className="hero-stage"
        ref={stage}
        data-scene-state={still ? "static" : state}
        aria-hidden="true"
      >
        <div className="layer layer-hills" ref={refs.hills}>
          <img
            src={plate("far-hills")}
            srcSet={`${plate("far-hills-small")} 1200w, ${plate("far-hills")} 2304w`}
            sizes="100vw"
            width="2304"
            height="390"
            alt=""
          />
        </div>
        <div className="layer layer-city" ref={refs.city}>
          <img
            src={plate("cloud-city")}
            srcSet={`${plate("cloud-city-small")} 960w, ${plate("cloud-city")} 1792w`}
            sizes="60vw"
            width="1792"
            height="1080"
            alt=""
          />
        </div>
        <div className="layer layer-tree" ref={refs.tree}>
          <img src={plate("tree-lantern")} width="300" height="1120" alt="" />
        </div>
        <div className="ground">
          <img
            className="ground-ridge"
            src={plate("ridge")}
            srcSet={`${plate("ridge-small")} 1200w, ${plate("ridge")} 2304w`}
            sizes="100vw"
            width="2304"
            height="501"
            alt=""
          />
          <div className="critter critter-robot" ref={refs.robot}>
            <img src={plate("robot")} width="460" height="440" alt="" />
          </div>
          <div className="critter critter-corgi" ref={refs.corgi}>
            <img
              className="frame is-on"
              ref={refs.corgiA}
              src={plate("corgi")}
              width="610"
              height="420"
              alt=""
            />
            <img
              className="frame"
              ref={refs.corgiB}
              src={plate("corgi-step")}
              width="610"
              height="420"
              alt=""
            />
          </div>
          <div className="critter critter-rack" ref={refs.rack}>
            <img src={plate("server-rack")} width="470" height="442" alt="" />
          </div>
          <div className="critter critter-cat" ref={refs.cat}>
            <img src={plate("cat")} width="520" height="330" alt="" />
          </div>
          <div className="critter critter-firefly" ref={refs.firefly}>
            <span className="firefly-glow" />
            <img src={plate("firefly")} width="200" height="176" alt="" />
          </div>
        </div>
        <div className="layer layer-ferns" ref={refs.ferns}>
          <img
            src={plate("foreground-ferns")}
            srcSet={`${plate("foreground-ferns-small")} 1200w, ${plate("foreground-ferns")} 2304w`}
            sizes="110vw"
            width="2304"
            height="512"
            alt=""
          />
        </div>
      </div>
      <canvas className="hero-fx" ref={fxCanvas} aria-hidden="true" />
      {!still && (
        <button
          className="meteor-launch"
          type="button"
          onClick={launchFromKeyboard}
          disabled={paused}
        >
          Launch a meteor
        </button>
      )}
      <button
        className="motion-control"
        type="button"
        onClick={toggleMotion}
        disabled={still}
        aria-label={label}
        aria-pressed={paused || reduced}
      >
        {paused || still ? (
          <FiPlay aria-hidden="true" />
        ) : (
          <FiPause aria-hidden="true" />
        )}
        <span>
          {still ? "Still mode" : paused ? "Motion off" : "Motion on"}
        </span>
      </button>
    </>
  );
}
