import { base, pageSchema } from "./schema";
import { lazy, Suspense, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, useLocation } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { useTranslation } from "react-i18next";
import { list } from "./locales";
import { projects, profile } from "./profile";
import { useMotion } from "./useMotion";
import { Header } from "./UI";
import Journey from "./Journey";
import Hero from "./Hero";
import Projects from "./Projects";
import { About, Story } from "./Story";
import Contact from "./Contact";
import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import "lenis/dist/lenis.css";
import "./main.css";
const Case = lazy(() => import("./Case"));
function App() {
  const { pathname, hash, key } = useLocation(),
    { t, i18n } = useTranslation();
  const home = pathname === "/";
  const id = projects.findIndex((p) => pathname === "/projects/" + p.slug);
  useMotion(pathname);
  useEffect(() => {
    document.documentElement.lang = i18n.language;
    const url = base + pathname;
    document.querySelector('link[rel="canonical"]')?.setAttribute("href", url);
    document
      .querySelector('meta[property="og:url"]')
      ?.setAttribute("content", url);
    document.title =
      profile.name +
      " — " +
      (home ? t("seoTitle") : id >= 0 ? list("names")[id] : t("missing"));
    document
      .querySelector('meta[property="og:title"]')
      .setAttribute("content", document.title);
    document
      .querySelectorAll(
        'meta[name="description"],meta[property="og:description"]',
      )
      .forEach((m) =>
        m.setAttribute(
          "content",
          id >= 0 ? list("desc")[id] : t("seoDescription"),
        ),
      );
    const structured = document.querySelector(
      'script[type="application/ld+json"]',
    );
    if (structured)
      structured.textContent = JSON.stringify(
        pageSchema(
          url,
          document.title,
          document.querySelector('meta[name="description"]').content,
          id >= 0,
        ),
      );
  }, [i18n.language, pathname]);
  useEffect(() => {
    const target = document.getElementById(hash.slice(1));
    if (target)
      target.scrollIntoView({
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
    else scrollTo(0, 0);
  }, [key]);
  return (
    <MotionConfig reducedMotion="user">
      <Journey active={home}>
        <Header />
        <main key={pathname}>
          {home ? (
            <>
              <Hero />
              <About />
              <Projects />
              <Story />
              <Contact />
            </>
          ) : (
            <Suspense
              fallback={<img className="logo" src="/ma.svg" alt="MA" />}
            >
              <Case id={id} />
            </Suspense>
          )}
        </main>
        <footer className="wrap">
          <img className="logo" src="/ma.svg" alt="MA" />© {profile.name}
        </footer>
        <span className="cursor" />
      </Journey>
    </MotionConfig>
  );
}
createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
);
