import { lazy, Suspense, useState, useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowDown,
  ArrowUpRight,
  Download,
  MapPin,
  CodeXml,
  Send,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { list } from "../locales";
import { Socials } from "../components/UI";
import react from "simple-icons/icons/react.svg";
import js from "simple-icons/icons/javascript.svg";
import { profile } from "../data/profile";
const Sculpture = lazy(() => import("../animations/Sculpture"));
function Art() {
  const reduce = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const [live, set] = useState(false);
  useEffect(() => {
    if (!reduce && innerWidth >= 760) {
      const gl = document.createElement("canvas").getContext("webgl2");
      const ext = gl?.getExtension("WEBGL_debug_renderer_info");
      if (
        gl &&
        (!ext ||
          !/swiftshader|llvmpipe/i.test(
            gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
          ))
      )
        set(true);
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    }
  }, [reduce]);
  return (
    <div
      className="art"
      ref={box}
      aria-hidden
      onPointerMove={(e) => {
        if (!reduce) {
          const b = e.currentTarget.getBoundingClientRect();
          box.current!.style.transform =
            "perspective(950px) rotateY(" +
            ((e.clientX - b.left) / b.width - 0.5) * 18 +
            "deg) rotateX(" +
            ((e.clientY - b.top) / b.height - 0.5) * -14 +
            "deg)";
        }
      }}
      onPointerLeave={() => (box.current!.style.transform = "")}
    >
      <div className="orbit" />
      <div className="orbit second" />
      <div className="knot">
        {profile.portrait ? (
          <img src={profile.portrait} alt="" />
        ) : live && !reduce ? (
          <Suspense>
            <Sculpture />
          </Suspense>
        ) : null}
      </div>
      <span className="tile atom">
        <img src={react} alt="" />
      </span>
      <span className="tile javascript">
        <img src={js} alt="" />
      </span>
      <span className="tile code">
        <CodeXml />
      </span>
    </div>
  );
}
export default function Hero() {
  const { t, i18n } = useTranslation(),
    [index, set] = useState(0),
    reduce = useReducedMotion();
  useEffect(() => {
    if (!reduce) {
      const timer = setInterval(() => set((i) => (i + 1) % 5), 3600);
      return () => clearInterval(timer);
    }
  }, [reduce]);
  return (
    <section id="home">
      <div className="stars" />
      <div className="wrap hero">
        <div className="copy">
          <div className="badge">
            <i />
            {t("badge")}
          </div>
          <h1>
            <span>{t("hello")}</span>Muhammad <em>Amin.</em>
          </h1>
          <div className="role">
            <motion.span
              key={index}
              initial={{ opacity: 0, y: 9 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {list("roles")[index]}
            </motion.span>
            <i />
          </div>
          <p>{t("intro")}</p>
          <div className="actions">
            <a className="btn primary" href="#projects">
              {t("explore")}
              <ArrowUpRight />
            </a>
            <a className="btn" href="#contact">
              <Send />
              {t("contact")}
            </a>
            <a
              className="download"
              download
              href={"/CV-" + i18n.language + ".pdf"}
            >
              <Download />
              {t("cv")}
            </a>
          </div>
          <Socials />
        </div>
        <Art />
        <div className="bottom">
          <a href="#about">
            <ArrowDown />
            {t("scroll")}
          </a>
          <span>
            <MapPin />
            {t("location")}
          </span>
        </div>
      </div>
    </section>
  );
}
