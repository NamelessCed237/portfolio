/**
 * Post-build step: writes one HTML file per public route (dist/about.html,
 * dist/projects/<slug>.html...) with its own <title>, description, canonical,
 * Open Graph tags, JSON-LD and a readable <noscript> body.
 *
 * Crawlers that do not run JavaScript (most AI bots) then see the real page,
 * and Google gets a consistent canonical before rendering. The React app still
 * boots on top of it exactly as before.
 *
 * Projects and blog posts come from the API. If the API is unreachable the
 * build does not fail: those pages simply fall back to the SPA shell.
 */
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createOgRenderer } from "./og.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");

const SITE_URL = (process.env.VITE_SITE_URL || "https://www.bncstack.com").replace(/\/+$/, "");
const API_URL = (process.env.VITE_API_URL || "https://api.bncstack.com/api").replace(/\/+$/, "");
const SITE_NAME = "Bike Cedric";
const DEFAULT_IMAGE = `${SITE_URL}/og-image.png`;

const fr = JSON.parse(await readFile(join(root, "src/i18n/locales/fr.json"), "utf8"));
const shell = await readFile(join(dist, "index.html"), "utf8");

// Share images: one for the site, one per blog post (built below).
const og = await createOgRenderer({
  photoPath: join(root, "public/profile.jpg"),
  logoPath: join(root, "public/logo.png"),
  domain: SITE_URL.replace(/^https?:\/\//, ""),
});
await writeFile(
  join(dist, "og-image.png"),
  await og.site({
    title: "Je construis des SaaS et des paiements qui tiennent la charge.",
    summary: "Applications web et mobiles, USDT/USDC, Mobile Money. Du premier écran à la mise en production.",
  }),
);

// ---------- helpers ----------
const esc = (s = "") =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const clip = (text = "", max = 158) => {
  const clean = String(text).replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return clean.slice(0, clean.lastIndexOf(" ", max)).replace(/[\s,;:.]+$/, "") + "…";
};

const fullTitle = (title) => {
  const t = title.replace(/[.\s]+$/, "");
  return t.includes(SITE_NAME) ? t : `${t} | ${SITE_NAME}`;
};

const mediaUrl = (url) => {
  if (!url) return "";
  const m = String(url).trim().match(/\/api\/uploads\/([^/?#]+(?:\?.*)?)$/i);
  return m ? `${API_URL.replace(/\/api$/, "")}/api/uploads/${m[1]}` : String(url).trim();
};

const breadcrumb = (items) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((it, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: it.name,
    item: `${SITE_URL}${it.path}`,
  })),
});

async function getJson(path) {
  // Render's free tier can take a while to wake up: be patient, retry once.
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(`${API_URL}${path}`, { signal: AbortSignal.timeout(60_000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      if (attempt === 3) {
        console.warn(`[prerender] ${path} unavailable (${err.message}), skipping those pages`);
        return null;
      }
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
  return null;
}

/** Replaces one tag in the shell, failing loudly if index.html changed shape. */
const swap = (html, pattern, replacement) => {
  if (!pattern.test(html)) throw new Error(`[prerender] pattern not found in index.html: ${pattern}`);
  return html.replace(pattern, replacement);
};

function renderPage({ path, title, description, image, type = "website", jsonLd, body }) {
  const url = `${SITE_URL}${path}`;
  const t = esc(fullTitle(title));
  const d = esc(clip(description));
  const img = esc(image || DEFAULT_IMAGE);

  let html = shell;
  html = swap(html, /<title>[\s\S]*?<\/title>/, `<title>${t}</title>`);
  html = swap(html, /<meta name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${d}" />`);
  html = swap(html, /<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${esc(url)}" />`);
  html = swap(html, /<meta property="og:type" content="[^"]*"\s*\/?>/, `<meta property="og:type" content="${type}" />`);
  html = swap(html, /<meta property="og:url" content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${esc(url)}" />`);
  html = swap(html, /<meta property="og:title" content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${t}" />`);
  html = swap(html, /<meta property="og:description" content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${d}" />`);
  html = swap(html, /<meta property="og:image" content="[^"]*"\s*\/?>/, `<meta property="og:image" content="${img}" />`);
  html = swap(html, /<meta name="twitter:title" content="[^"]*"\s*\/?>/, `<meta name="twitter:title" content="${t}" />`);
  html = swap(html, /<meta name="twitter:description" content="[^"]*"\s*\/?>/, `<meta name="twitter:description" content="${d}" />`);
  html = swap(html, /<meta name="twitter:image" content="[^"]*"\s*\/?>/, `<meta name="twitter:image" content="${img}" />`);

  if (jsonLd) {
    // Same id as useSeo(): the app replaces it instead of adding a duplicate.
    const json = JSON.stringify(jsonLd).replace(/</g, "\\u003c");
    html = html.replace("</head>", `    <script type="application/ld+json" id="page-jsonld">${json}</script>\n  </head>`);
  }
  if (body) {
    html = swap(html, /<noscript>[\s\S]*?<\/noscript>/, `<noscript>\n      <main>\n${body}\n      </main>\n    </noscript>`);
  }
  return html;
}

const nav =
  '        <p><a href="/">Accueil</a> · <a href="/about">À propos</a> · <a href="/services">Services</a> · ' +
  '<a href="/projects">Projets</a> · <a href="/blog">Blog</a> · <a href="/contact">Contact</a></p>';

const simpleBody = (h1, text, extra = "") =>
  `        <h1>${esc(h1)}</h1>\n        <p>${esc(text)}</p>\n${extra}${nav}`;

// ---------- data ----------
const [projectsRes, postsRes] = await Promise.all([getJson("/projects"), getJson("/blog")]);
const apiOk = Array.isArray(projectsRes) && Array.isArray(postsRes);
const projects = projectsRes ?? [];
const posts = postsRes ?? [];
const pick = (v) => (v && typeof v === "object" ? v.fr || v.en || "" : v || "");

// ---------- pages ----------
const home = { name: "Accueil", path: "/" };
const pages = [];

const staticPage = (key, path, extra = "", jsonLd) => {
  const s = fr.seo[key];
  pages.push({
    path,
    title: s.title,
    description: s.description,
    jsonLd: [breadcrumb([home, { name: s.title.split(":")[0].trim(), path }]), ...(jsonLd ? [jsonLd] : [])],
    body: simpleBody(s.title, s.description, extra),
  });
};

// About: the FAQ is real content worth exposing as text and as FAQPage.
const faq = Object.values(fr.aboutPage?.faq?.items ?? {});
staticPage(
  "about",
  "/about",
  faq.length
    ? "        <h2>Questions fréquentes</h2>\n" +
        faq.map((f) => `        <h3>${esc(f.question)}</h3>\n        <p>${esc(f.answer)}</p>`).join("\n") + "\n"
    : "",
  faq.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faq.map((f) => ({
          "@type": "Question",
          name: f.question,
          acceptedAnswer: { "@type": "Answer", text: f.answer },
        })),
      }
    : undefined,
);

staticPage(
  "projects",
  "/projects",
  projects.length
    ? "        <ul>\n" +
        projects
          .map((p) => `          <li><a href="/projects/${esc(p.slug)}">${esc(p.title)}</a> : ${esc(pick(p.tagline))}</li>`)
          .join("\n") +
        "\n        </ul>\n"
    : "",
);
staticPage("services", "/services");
staticPage("contact", "/contact");
staticPage(
  "blog",
  "/blog",
  posts.length
    ? "        <ul>\n" +
        posts.map((p) => `          <li><a href="/blog/${esc(p.slug)}">${esc(pick(p.title))}</a></li>`).join("\n") +
        "\n        </ul>\n"
    : "",
);

for (const p of projects) {
  const path = `/projects/${p.slug}`;
  const description = pick(p.description);
  const highlights = p.highlights?.fr ?? p.highlights?.en ?? [];
  const cover = mediaUrl(p.cover);
  pages.push({
    path,
    title: `${p.title} : ${pick(p.tagline)}`,
    description,
    image: cover,
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "CreativeWork",
        name: p.title,
        headline: pick(p.tagline),
        description,
        dateCreated: p.year,
        image: cover || undefined,
        url: `${SITE_URL}${path}`,
        ...(p.liveUrl ? { sameAs: p.liveUrl } : {}),
        keywords: (p.stack ?? []).join(", "),
        inLanguage: "fr",
        author: { "@id": `${SITE_URL}/#person` },
      },
      breadcrumb([home, { name: "Projets", path: "/projects" }, { name: p.title, path }]),
    ],
    body: [
      `        <h1>${esc(p.title)}</h1>`,
      `        <p><strong>${esc(pick(p.tagline))}</strong></p>`,
      `        <p>${esc(description)}</p>`,
      highlights.length ? `        <h2>Points clés</h2>\n        <ul>\n${highlights.map((h) => `          <li>${esc(h)}</li>`).join("\n")}\n        </ul>` : "",
      p.stack?.length ? `        <p>Technologies : ${esc(p.stack.join(", "))}</p>` : "",
      p.liveUrl ? `        <p><a href="${esc(p.liveUrl)}">Voir le site</a></p>` : "",
      nav,
    ]
      .filter(Boolean)
      .join("\n"),
  });
}

for (const post of posts) {
  if (!post.slug) continue;
  const path = `/blog/${post.slug}`;
  const title = pick(post.title);
  const description = pick(post.excerpt) || pick(post.content);
  pages.push({
    path,
    title,
    description,
    type: "article",
    image: `${SITE_URL}/og/blog/${post.slug}.png`,
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: title,
        description: clip(description),
        url: `${SITE_URL}${path}`,
        ...(post.publishedAt || post.createdAt ? { datePublished: post.publishedAt || post.createdAt } : {}),
        author: { "@id": `${SITE_URL}/#person` },
      },
      breadcrumb([home, { name: "Blog", path: "/blog" }, { name: title, path }]),
    ],
    body: simpleBody(title, clip(description, 400)),
  });
}

// ---------- share images for posts ----------
await mkdir(join(dist, "og/blog"), { recursive: true });
for (const post of posts) {
  if (!post.slug) continue;
  const when = post.publishedAt || post.createdAt;
  await writeFile(
    join(dist, "og/blog", `${post.slug}.png`),
    await og.post({
      slug: post.slug,
      title: pick(post.title),
      summary: pick(post.excerpt),
      tags: post.tags ?? [],
      date: when ? new Date(when).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) : "",
    }),
  );
}

// ---------- write ----------
// Vercel "cleanUrls" serves dist/about.html at /about.
for (const page of pages) {
  const file = join(dist, `${page.path.slice(1)}.html`);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, renderPage(page));
}

// Sitemap rebuilt from the same routes, so it never lists a deleted project.
// Without the API, keep the hand-written public/sitemap.xml rather than drop projects.
if (!apiOk) {
  console.warn("[prerender] API unreachable: keeping public/sitemap.xml");
  console.log(`[prerender] ${pages.length} pages`);
  process.exit(0);
}
const today = new Date().toISOString().slice(0, 10);
const prio = (path) => (path === "/" ? "1.0" : path.split("/").length > 2 ? "0.7" : "0.8");
const urls = [{ path: "/" }, ...pages]
  .map(
    (p) =>
      `  <url>\n    <loc>${SITE_URL}${p.path}</loc>\n    <lastmod>${today}</lastmod>\n    <priority>${prio(p.path)}</priority>\n  </url>`,
  )
  .join("\n");
await writeFile(
  join(dist, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
);

console.log(`[prerender] ${pages.length} pages + sitemap (${projects.length} projects, ${posts.length} posts)`);
