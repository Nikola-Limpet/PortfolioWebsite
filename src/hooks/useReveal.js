import { useEffect } from "react";
import useMotionPreference from "./useMotionPreference";

// Marks [data-reveal] elements with .is-lit as they enter the viewport.
// Content is visible by default; the dimmed "lights off" state only applies
// once this hook has armed the page with html.reveal-armed, so no-JS and
// reduced-motion visitors always see everything fully lit.
export default function useReveal() {
  const reduced = useMotionPreference();
  useEffect(() => {
    const root = document.documentElement;
    if (reduced || !("IntersectionObserver" in window)) {
      root.classList.remove("reveal-armed");
      return undefined;
    }
    const targets = [...document.querySelectorAll("[data-reveal]")];
    root.classList.add("reveal-armed");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-lit");
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -18% 0px", threshold: 0.15 },
    );
    const watch = (el) => {
      if (!el.classList.contains("is-lit")) observer.observe(el);
    };
    targets.forEach(watch);
    // Filtered project lists mount new entries; watch those too.
    const mutations = new MutationObserver(() =>
      document.querySelectorAll("[data-reveal]").forEach(watch),
    );
    mutations.observe(document.getElementById("main") ?? document.body, {
      childList: true,
      subtree: true,
    });
    return () => {
      observer.disconnect();
      mutations.disconnect();
      root.classList.remove("reveal-armed");
    };
  }, [reduced]);
}
