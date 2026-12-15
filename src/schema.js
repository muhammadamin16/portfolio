import { profile } from "./profile.js";
import { rows } from "./translations.js";
export const base = "https://muhammadamin.com.uz";
const person = {
  "@type": "Person",
  "@id": base + "/#person",
  name: profile.name,
  url: base + "/",
  jobTitle: "Разработчик",
  description: rows.seoDescription[1],
};
export function pageSchema(url, title, description, isProject) {
  return {
    "@context": "https://schema.org",
    url,
    name: title,
    description,
    ...(isProject
      ? { "@type": "WebPage", author: person }
      : { "@type": "ProfilePage", mainEntity: person }),
  };
}
