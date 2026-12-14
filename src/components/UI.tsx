import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "react-router-dom";
import {
  Sun,
  Moon,
  Menu,
  X,
  ChevronDown,
  ArrowUpRight,
  Mail,
  ArrowUp,
} from "lucide-react";
import { motion, useScroll } from "framer-motion";
import { langs, list } from "../locales";
import { sections, profile } from "../data/profile";
import github from "simple-icons/icons/github.svg";
import instagram from "simple-icons/icons/instagram.svg";
import telegram from "simple-icons/icons/telegram.svg";

export function Socials() {
  const icons = [github, instagram, telegram];
  return (
    <div className="socials">
      {Object.entries(profile.socials).map(
        ([name, url], i) =>
          url && (
            <a
              href={i === 4 ? "mailto:" + url : url}
              key={name}
              aria-label={name}
            >
              {i < 3 ? (
                <img src={icons[i]} alt="" />
              ) : i === 3 ? (
                <b>in</b>
              ) : (
                <Mail />
              )}
            </a>
          ),
      )}
    </div>
  );
}
export function Header() {
  const { t, i18n } = useTranslation(),
    { pathname } = useLocation();
  const [open, toggle] = useState(false),
    [active, set] = useState(0),
    [light, theme] = useState(localStorage.theme === "light");
  const { scrollYProgress } = useScroll();
  useEffect(() => {
    document.documentElement.classList.toggle("light", light);
    localStorage.theme = light ? "light" : "dark";
  }, [light]);
  useEffect(() => {
    function update() {
      set(
        pathname !== "/"
          ? 2
          : sections.reduce(
              (a, id, i) =>
                (document.getElementById(id)?.getBoundingClientRect().top ??
                  Infinity) <
                innerHeight * 0.46
                  ? i
                  : a,
              0,
            ),
      );
    }
    function close(e: KeyboardEvent) {
      if (e.key === "Escape") toggle(false);
    }
    update();
    window.addEventListener("scroll", update);
    window.addEventListener("keydown", close);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("keydown", close);
    };
  }, [pathname]);
  return (
    <>
      <motion.div className="progress" style={{ scaleX: scrollYProgress }} />
      <header>
        <Link
          to="/#home"
          aria-label={profile.name}
          onClick={() => toggle(false)}
        >
          <img className="logo" src="/ma.svg" alt="MA" />
        </Link>
        <nav className={open ? "open" : ""}>
          {sections.map((id, i) => (
            <Link
              onClick={() => toggle(false)}
              key={id}
              to={"/#" + id}
              aria-current={active === i ? "location" : undefined}
            >
              {list("nav")[i]}
              {active === i && <motion.i layoutId="nav" />}
            </Link>
          ))}
        </nav>
        <div className="tools">
          <label className="lang">
            {i18n.language.toUpperCase()}
            <ChevronDown size={14} />
            <select
              aria-label={t("language")}
              value={i18n.language}
              onChange={(e) => {
                localStorage.lang = e.target.value;
                i18n.changeLanguage(e.target.value);
              }}
            >
              {langs.map((l) => (
                <option key={l} value={l}>
                  {l.toUpperCase()}
                </option>
              ))}
            </select>
          </label>
          <button
            className="theme"
            aria-label={t("theme")}
            onClick={() => theme(!light)}
          >
            {light ? <Moon /> : <Sun />}
          </button>
          <Link
            className="btn primary small"
            to="/#contact"
            onClick={() => toggle(false)}
          >
            {t("talk")}
            <ArrowUpRight />
          </Link>
          <button
            className="hamb"
            aria-expanded={open}
            aria-label={t("menu")}
            onClick={() => toggle(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      {active > 0 && pathname === "/" && (
        <Link className="top" aria-label={list("nav")[0]} to="/#home">
          <ArrowUp />
        </Link>
      )}
    </>
  );
}
