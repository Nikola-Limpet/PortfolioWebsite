import { useEffect, useRef, useState } from "react";
import { FiPause, FiPlay } from "react-icons/fi";
import Orbit from "./Orbit";
import useMotionPreference from "../hooks/useMotionPreference";
import { createFlight } from "../lib/flight";
import { createNightSky } from "../lib/nightsky";
import { cat, corgi, firefly, robot } from "../lib/critters";

const plate = (name) => `/world/${name}.webp`;

export default function NightScene({ children }) {
  const reduced = useMotionPreference();
  const [paused, setPaused] = useState(false);
  const [state, setState] = useState("loading");
  const pausedRef = useRef(false);
  const engine = useRef(null);
  const launch = useRef(null);
  const canvas = useRef(null);
  const fxCanvas = useRef(null);
  const pilot = useRef(null);
  const stage = useRef(null);
  const refs = {
    landscape: useRef(null),
    city: useRef(null),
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
      pilot.current?.spin();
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
        layers: [
          { el: refs.landscape.current, depth: 0.055, sway: -8 },
          { el: hero.querySelector(".hero-copy"), depth: -0.06 },
          { el: refs.city.current, depth: 0.04, sway: -6 },
          { el: refs.ferns.current, depth: -0.018, sway: 14 },
        ],
        flight: createFlight(hero, refs.rack.current, pilot),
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

    // Send the meteor to the pilot in orbit, then to the rack on the ridge.
    function launchMeteor() {
      const rack = refs.rack.current.getBoundingClientRect();
      const inOrbit = rack.top >= window.innerHeight;
      const box = inOrbit
        ? hero.querySelector(".pilot").getBoundingClientRect()
        : rack;
      const origin = hero.getBoundingClientRect();
      const clasp = inOrbit && pilot.current?.clasp;
      return sky.launch(
        box.left - origin.left + box.width * (clasp?.x ?? 0.5),
        box.top -
          origin.top +
          box.height * (clasp?.y ?? (inOrbit ? 0.29 : 0.2)),
      );
    }
    function onSkyClick(event) {
      if (
        event.target.closest(
          "a, button, input, textarea, summary, label, form, details",
        )
      )
        return;
      if (window.getSelection()?.type === "Range") return;
      if (
        !sky.cast(event.clientX, event.clientY + window.scrollY) &&
        hero.contains(event.target)
      )
        launchMeteor();
    }
    document.addEventListener("click", onSkyClick);
    launch.current = launchMeteor;
    return () => {
      document.removeEventListener("click", onSkyClick);
      launch.current = null;
      timers.forEach((id) => clearTimeout(id));
      refs.rack.current?.classList.remove("is-deployed");
      sky.destroy();
      engine.current = null;
    };
    // refs are stable objects created once per mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  // Out of the opening scene the smaller toggle sits in the gutter,
  // leaving the project links and experience disclosures clear.
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const hero = stage.current.closest(".hero");
    const observer = new IntersectionObserver(([entry]) => {
      hero.classList.toggle("past-intro", !entry.isIntersecting);
    });
    observer.observe(hero.querySelector(".site-header"));
    return () => {
      observer.disconnect();
      hero.classList.remove("past-intro");
    };
  }, []);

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
    if (next) {
      pilot.current?.reset();
      engine.current?.pause();
    } else engine.current?.resume();
  }

  function castSpell() {
    const orbit = stage.current
      .closest(".hero")
      .querySelector(".orbit-art")
      .getBoundingClientRect();
    const x = orbit.left + orbit.width * 0.86;
    const y = orbit.top + orbit.width * 0.27 + window.scrollY;
    if (!engine.current?.cast(x, y)) launch.current?.();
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
          fetchpriority="low"
        />
        <canvas className="night-sky-canvas" ref={canvas} />
      </div>
      <div className="hero-view">
        <div className="landscape" ref={refs.landscape} aria-hidden="true" />
        <Orbit active={!still && state === "ready"} pilot={pilot} />
        {children}
        {!still && !paused && (
          <button
            className="cast-spell"
            type="button"
            onClick={castSpell}
            aria-label="Cast a spell"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M10 1Q11 11 19 12Q11 13 10 23Q9 13 1 12Q9 11 10 1M19 0Q19.5 4 23 5Q19.5 6 19 10Q18 6 15 5Q18 4 19 0M20 15L21 18L24 19L21 20L20 23L19 20L16 19L19 18Z" />
            </svg>
            <span>Cast a spell</span>
          </button>
        )}
      </div>
      <div className="ridge-scene">
        <div
          className="hero-stage"
          ref={stage}
          data-scene-state={still ? "static" : state}
          aria-hidden="true"
        >
          <div className="layer layer-city" ref={refs.city}>
            <img src={plate("lake")} width="1672" height="941" alt="" />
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
