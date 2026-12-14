import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "framer-motion";
gsap.registerPlugin(ScrollTrigger);
export function useMotion(path: string) {
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return;
    const lenis = new Lenis({
      autoRaf: true,
      anchors: true,
      allowNestedScroll: true,
    });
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
    const cursor = document.querySelector<HTMLElement>(".cursor");
    let target: HTMLElement | null = null;
    function move(e: PointerEvent) {
      if (e.pointerType !== "mouse") return;
      if (cursor)
        cursor.style.transform =
          "translate(" + e.clientX + "px," + e.clientY + "px)";
      const next = (e.target as HTMLElement).closest<HTMLElement>(
        ".btn,.project",
      );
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
      ctx.revert();
      window.removeEventListener("pointermove", move);
    };
  }, [path, reduce]);
}
