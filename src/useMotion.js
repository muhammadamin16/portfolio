import { useEffect, useSyncExternalStore } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
const motion = matchMedia("(prefers-reduced-motion: reduce)");
function observe(fn) {
  motion.addEventListener("change", fn);
  return () => motion.removeEventListener("change", fn);
}
export const useMotionPreference = () =>
  useSyncExternalStore(observe, () => motion.matches);
gsap.registerPlugin(ScrollTrigger);
let driver;
export function travelTo(target, duration) {
  driver?.scrollTo(target, { duration, immediate: !duration, force: true });
}
export function useMotion(path) {
  const reduce = useMotionPreference();
  useEffect(() => {
    if (reduce) return;
    const lenis = new Lenis({
      autoRaf: true,
      anchors: true,
      allowNestedScroll: true,
    });
    driver = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const ctx = gsap.context(() => {
      if (path !== "/") return;
      gsap.from(".copy > *", {
        opacity: 0,
        y: 18,
        stagger: 0.07,
        duration: 0.55,
        clearProps: "all",
      });
      gsap.from(".timeline i", {
        scaleY: 0,
        transformOrigin: "top",
        scrollTrigger: {
          trigger: ".timeline",
          scrub: true,
          start: "top 70%",
          end: "bottom 65%",
        },
      });
      gsap.from(".vision h2", {
        scale: 0.82,
        scrollTrigger: {
          trigger: ".vision",
          scrub: true,
          start: "top bottom",
          end: "center center",
        },
      });
    }, document.body);
    const cursor = document.querySelector(".cursor");
    let target = null;
    function move(e) {
      if (e.pointerType !== "mouse") return;
      if (cursor)
        cursor.style.transform =
          "translate(" + e.clientX + "px," + e.clientY + "px)";
      const next = e.target.closest(".btn,.project");
      if (target && target !== next) target.style.transform = "";
      target = next;
      if (!next) return;
      const b = next.getBoundingClientRect(),
        x = (e.clientX - b.left) / b.width - 0.5,
        y = (e.clientY - b.top) / b.height - 0.5;
      next.style.transform = next.matches(".btn")
        ? "translate(" + x * 8 + "px," + y * 8 + "px)"
        : "perspective(900px) rotateX(" +
          -y * 6 +
          "deg) rotateY(" +
          x * 7 +
          "deg)";
    }
    window.addEventListener("pointermove", move);
    return () => {
      lenis.destroy();
      driver = null;
      ctx.revert();
      window.removeEventListener("pointermove", move);
    };
  }, [path, reduce]);
}
