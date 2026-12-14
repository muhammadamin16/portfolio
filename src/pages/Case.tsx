import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { list } from "../locales";
import { projects } from "../data/profile";
import { Scope, Preview, Visit } from "../sections/Projects";
export default function Case({ id }: { id: number }) {
  const { t } = useTranslation();
  if (id < 0)
    return (
      <section className="wrap pad case">
        <h1>404</h1>
        <h2>{t("missing")}</h2>
        <Link className="btn" to="/">
          {list("nav")[0]}
        </Link>
      </section>
    );
  return (
    <article className="wrap pad case">
      <Link to="/#projects">← {t("projects")}</Link>
      <h1>{list("names")[id]}</h1>
      <small>
        {list("category")[id]} · {list("status")[id]}
      </small>
      <p>{id ? list("desc")[id] : t("bake")}</p>
      <div className="gallery">
        <Preview id={id} />
        <Preview id={id} alt />
      </div>
      <p>{list("detail")[id]}</p>
      {id ? (
        <>
          <h3>{t("myrole")}</h3>
          {list("role")[id]}
          <h3>{t("tech")}</h3>
          {projects[id].tech || t("unknown")}
        </>
      ) : (
        <>
          <Scope />
          <Visit />
        </>
      )}
      <div className="row">
        <Link
          className="btn"
          to={"/projects/" + projects[(id + 1) % projects.length].slug}
        >
          {t("next")} →
        </Link>
      </div>
    </article>
  );
}
