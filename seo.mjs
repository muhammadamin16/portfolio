import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { profile, projects } from "./src/profile.js";
import { rows } from "./src/translations.js";
import { base, pageSchema } from "./src/schema.js";
const template = readFileSync("dist/index.html", "utf8");
const names = rows.names[1].split("|");
const descriptions = rows.desc[1].split("|");
const paths = ["/", ...projects.map((p) => "/projects/" + p.slug)];
const escape = (s) =>
  s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
mkdirSync("dist/projects", { recursive: true });
for (const [i, path] of paths.entries()) {
  const url = base + path;
  const heading = i ? names[i - 1] : profile.name;
  const title = profile.name + " — " + (i ? heading : rows.seoTitle[1]);
  const description = i ? descriptions[i - 1] : rows.seoDescription[1];
  const schema = pageSchema(url, title, description, i > 0);
  const links = i
    ? '<a href="/">Muhammad Amin</a>'
    : names
        .map((name, j) => `<a href="${paths[j + 1]}">${escape(name)}</a>`)
        .join(" · ");
  const html = template
    .replace(/<title>.*?<\/title>/, `<title>${escape(title)}</title>`)
    .replace(
      /(<meta\s+(?:name="description"|property="og:description")\s+content=")[^"]*/g,
      "$1" + escape(description),
    )
    .replace(/(<meta property="og:title" content=")[^"]*/, "$1" + escape(title))
    .replace(
      "</head>",
      `<link rel="canonical" href="${url}">
 <meta property="og:url" content="${url}">
 <script type="application/ld+json">${JSON.stringify(schema).replaceAll("<", "\\u003c")}</script></head>`,
    )
    .replace(
      /<div id="root">[\s\S]*?<\/div>/,
      `<div id="root"><main style="color:white;padding:5vw;font-family:sans-serif">
 <h1>${escape(heading)}</h1><p>${escape(description)}</p><nav>${links}</nav></main></div>`,
    );
  writeFileSync(i ? "dist" + path + ".html" : "dist/index.html", html);
}
writeFileSync(
  "dist/robots.txt",
  `User-agent: *
Allow: /
Sitemap: ${base}/sitemap.xml
`,
);
writeFileSync(
  "dist/sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((path) => "  <url><loc>" + base + path + "</loc></url>").join("\n")}
</urlset>`,
);
