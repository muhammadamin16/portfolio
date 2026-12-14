import { useRef } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Heart,
  ShoppingBag,
  CalendarDays,
  Bot,
  Send,
  BookOpen,
} from "lucide-react";
import { list } from "../locales";
import { profile, projects } from "../data/profile";
export function Preview({ id, alt = false }: { id: number; alt?: boolean }) {
  const { t } = useTranslation();
  const shop = [0, 2, 4].includes(id);
  return (
    <div className={"preview p" + id + (alt ? " alt" : "")}>
      <div className="screen">
        <div className="bar">
          <i />
          <i />
          <i />
        </div>
        <strong>{list("names")[id]}</strong>
        {shop ? (
          <>
            <img src={id ? "/bear.svg" : "/cake.svg"} alt="" loading="lazy" />
            <Heart />
            <ShoppingBag />
          </>
        ) : id === 1 ? (
          <>
            <Bot />
            <div className="bubble" />
            <div className="bubble right" />
            <Send />
          </>
        ) : (
          <>
            <BookOpen />
            <div className="calendar">
              {Array.from({ length: 21 }, (_, i) => (
                <i key={i}>{i + 1}</i>
              ))}
            </div>
            <CalendarDays />
          </>
        )}
      </div>
      <div className="phone">
        {shop ? (
          <img src={id ? "/bear.svg" : "/cake.svg"} alt="" loading="lazy" />
        ) : id === 1 ? (
          <Bot />
        ) : (
          <CalendarDays />
        )}
        <b />
        <b />
        <b />
      </div>
      <small>{t("preview")}</small>
    </div>
  );
}
export function Visit() {
  const { t } = useTranslation();
  return (
    <a
      className="btn primary"
      href={profile.website}
      target="_blank"
      rel="noreferrer"
    >
      {t("visit")}
      <ArrowUpRight />
    </a>
  );
}
export function Scope() {
  const { t } = useTranslation();
  return (
    <>
      <h3>{t("myrole")}</h3>
      <Tags items={list("founder")} />
      <p>{t("scope")}</p>
      <Tags items={list("features")} />
      <h3>{t("tech")}</h3>
      <Tags items={projects[0].tech.split(" · ")} />
    </>
  );
}
export function Tags({ items }: { items: string[] }) {
  return (
    <div className="tags">
      {items.map((item) => (
        <span key={item}>{item}</span>
      ))}
    </div>
  );
}
export default function Projects() {
  const { t } = useTranslation(),
    ref = useRef<HTMLDivElement>(null);
  function scroll(dir: number) {
    const el = ref.current!;
    el.scrollBy({
      left: dir * (el.children[0].clientWidth + 24),
      behavior: matchMedia("(prefers-reduced-motion:reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  return (
    <section id="projects" className="wrap pad">
      <div className="feature">
        <div>
          <small>✦ {t("feature")}</small>
          <h2>BakeU.uz</h2>
          <h3>{t("tag")}</h3>
          <p>
            {t("bake")} {list("detail")[0]}
          </p>
          <div className="actions">
            <Visit />
            <Link className="btn" to="/projects/bakeu">
              {t("case")}
              <ArrowRight />
            </Link>
          </div>
        </div>
        <Preview id={0} />
        <details onToggle={() => window.dispatchEvent(new Event("resize"))}>
          <summary>
            {t("myrole")} & {t("tech")}
          </summary>
          <Scope />
        </details>
      </div>
      <div className="row">
        <h2>{t("projects")}</h2>
        <div>
          <button aria-label={t("prev")} onClick={() => scroll(-1)}>
            <ArrowLeft />
          </button>
          <button aria-label={t("next")} onClick={() => scroll(1)}>
            <ArrowRight />
          </button>
        </div>
      </div>
      <div className="rail" ref={ref} tabIndex={0}>
        {projects.map(({ slug, tech }, i) => (
          <article className="project" key={slug}>
            <Preview id={i} />
            <div className="info">
              <small>
                {list("category")[i]} · {list("status")[i]}
              </small>
              <h3>{list("names")[i]}</h3>
              <p>{list("desc")[i]}</p>
              <div>
                {t("myrole")} · {list("role")[i]}
              </div>
              <p>{tech || t("unknown")}</p>
              <Link to={"/projects/" + slug}>
                {t("view")} <ArrowUpRight />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
