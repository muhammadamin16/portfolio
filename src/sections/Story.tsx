import { useState } from "react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import {
  Cake,
  MapPin,
  Rocket,
  CodeXml,
  GraduationCap,
  Handshake,
  Monitor,
} from "lucide-react";
import { list } from "../locales";
import { profile } from "../data/profile";
import { Tags } from "./Projects";
import react from "simple-icons/icons/react.svg";
import vite from "simple-icons/icons/vite.svg";
import git from "simple-icons/icons/git.svg";
import redux from "simple-icons/icons/redux.svg";
import js from "simple-icons/icons/javascript.svg";
const reveal = {
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.1 },
};
export function About() {
  const { t } = useTranslation();
  return (
    <section className="wrap pad" id="about">
      <div className="split">
        <motion.div className="portrait" {...reveal}>
          {profile.portrait ? (
            <img src={profile.portrait} alt={profile.name} />
          ) : (
            <img src="/ma.svg" alt="MA" />
          )}
          <h3>{t("slogan")}</h3>
        </motion.div>
        <div>
          <small>{list("nav")[1]}</small>
          <h2>{t("about")}</h2>
          {list("bio").map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </div>
      <div className="facts">
        {[Cake, MapPin, Rocket, CodeXml, GraduationCap, Handshake].map(
          (Icon, i) => (
            <motion.div {...reveal} transition={{ delay: i * 0.05 }} key={i}>
              <Icon />
              {list("facts")[i]}
            </motion.div>
          ),
        )}
      </div>
    </section>
  );
}
export function Story() {
  const { t } = useTranslation(),
    [tab, set] = useState(0);
  const groups = [
    [
      "HTML5",
      "CSS3",
      "JavaScript",
      "React.js",
      "Vite",
      "Bootstrap",
      "Zustand",
      "Redux Toolkit",
      "React Router",
      t("responsive"),
    ],
    ["Git", "GitHub", "VS Code", "REST API"],
    ["Railway", "Vercel", "Cloudflare", "MongoDB", "Go", "Telegram Bot API"],
    ["ChatGPT", "Claude", "Codex", "Google Antigravity"],
    list("business"),
  ];
  return (
    <>
      <section id="skills" className="wrap split pad">
        <div>
          <h2>{list("nav")[3]}</h2>
          <div className="tabs">
            {list("groups").map((label, i) => (
              <button
                key={label}
                aria-pressed={tab === i}
                onClick={() => set(i)}
              >
                {label}
              </button>
            ))}
          </div>
          <motion.div
            key={tab}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <Tags items={groups[tab]} />
          </motion.div>
        </div>
        <div className="system" aria-hidden>
          <img src="/ma.svg" alt="" />
          <div>
            {[react, js, vite, git, redux].map((logo, i) => (
              <span
                key={logo}
                style={{
                  transform: "rotate(" + i * 72 + "deg) translateY(-50%)",
                }}
              >
                <img src={logo} alt="" style={{ rotate: -i * 72 + "deg" }} />
              </span>
            ))}
          </div>
        </div>
      </section>
      <section id="journey" className="wrap split pad">
        <h2>{list("nav")[4]}</h2>
        <div className="timeline">
          <i />
          {list("journey").map((label, i) => (
            <motion.div {...reveal} key={i}>
              <small>0{i + 1}</small>
              {label}
            </motion.div>
          ))}
        </div>
      </section>
      <section className="wrap pad split classroom">
        <motion.div {...reveal} className="editor">
          <div className="bar">
            <i />
            <i />
            <i />
          </div>
          <pre>
            {"<main>\n  <h1>" +
              t("hello") +
              "</h1>\n</main>\n\n@media (width < 768px) {\n  main { display: grid }\n}"}
          </pre>
          <span className="btn">
            <Monitor /> HTML + CSS + JS
          </span>
        </motion.div>
        <div>
          <small>{list("roles")[3]}</small>
          <h2>{t("teach")}</h2>
          <p>{t("lessons")}</p>
        </div>
      </section>
      <section className="vision pad">
        <div className="wrap">
          <h2>{t("vision")}</h2>
          <p>{t("mission")}</p>
        </div>
      </section>
    </>
  );
}
