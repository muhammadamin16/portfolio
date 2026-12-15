import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { rows } from "./translations";
export const langs = ["uz", "ru", "en"];
const saved = localStorage.getItem("lang");
i18n.use(initReactI18next).init({
  lng: langs.includes(saved) ? saved : "ru",
  fallbackLng: "ru",
  resources: Object.fromEntries(
    langs.map((lang, i) => [
      lang,
      {
        translation: Object.fromEntries(
          Object.entries(rows).map(([key, value]) => [key, value[i]]),
        ),
      },
    ]),
  ),
  interpolation: { escapeValue: false },
});
export const list = (key) => String(i18n.t(key)).split("|");
export default i18n;
