/**
 * Share images (1200x630 PNG) for LinkedIn, WhatsApp, X...
 * Visual identity taken from the <Bnc> logo: hexagons, circuit traces and a
 * green → amber gradient, laid out like a terminal window.
 * Rendered at build time with satori (layout) + resvg (PNG).
 */
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from "node:path";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";

const require = createRequire(import.meta.url);
const font = (pkg, file) => readFile(join(require.resolve(`${pkg}/package.json`), "..", "files", file));

const C = {
  bg: "#0d1014",
  panel: "#13171d",
  fg: "#f3f5f7",
  muted: "#8d98a8",
  border: "#262c35",
  green: "#33c17f",
  amber: "#f5a524",
};
const GRADIENT = `linear-gradient(90deg, ${C.green}, ${C.amber})`;
const HEX = "polygon(50% 0%, 93.3% 25%, 93.3% 75%, 50% 100%, 6.7% 75%, 6.7% 25%)";

let fontsP;
const fonts = () =>
  (fontsP ??= Promise.all([
    font("@fontsource/space-grotesk", "space-grotesk-latin-700-normal.woff"),
    font("@fontsource/inter", "inter-latin-400-normal.woff"),
    font("@fontsource/inter", "inter-latin-600-normal.woff"),
    font("@fontsource/jetbrains-mono", "jetbrains-mono-latin-500-normal.woff"),
  ]).then(([g700, i400, i600, m500]) => [
    { name: "Grotesk", data: g700, weight: 700, style: "normal" },
    { name: "Inter", data: i400, weight: 400, style: "normal" },
    { name: "Inter", data: i600, weight: 600, style: "normal" },
    { name: "Mono", data: m500, weight: 500, style: "normal" },
  ]));

/** Tiny hyperscript for satori's element tree. */
const h = (type, style, ...children) => ({
  type,
  props: { style: { display: "flex", ...style }, children: children.flat().filter((c) => c != null && c !== false) },
});
const img = (src, style) => ({ type: "img", props: { src, style } });

const clip = (text = "", max) => {
  const t = String(text).replace(/\s+/g, " ").trim();
  return t.length <= max ? t : t.slice(0, t.lastIndexOf(" ", max)).replace(/[\s,;:.]+$/, "") + "…";
};

/** Faint hexagon pattern + circuit traces for the background, as an SVG image. */
const backdrop = () => {
  const hexes = [];
  const r = 46;
  const w = Math.sqrt(3) * r;
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 14; col++) {
      const cx = col * w + (row % 2 ? w / 2 : 0);
      const cy = row * r * 1.5;
      const pts = [0, 1, 2, 3, 4, 5]
        .map((k) => {
          const a = (Math.PI / 3) * k - Math.PI / 2;
          return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
        })
        .join(" ");
      hexes.push(`<polygon points="${pts}" fill="none" stroke="#ffffff" stroke-opacity="0.035" stroke-width="1"/>`);
    }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <defs>
      <radialGradient id="g" cx="100%" cy="0%" r="70%"><stop offset="0%" stop-color="${C.green}" stop-opacity="0.22"/><stop offset="100%" stop-color="${C.green}" stop-opacity="0"/></radialGradient>
      <radialGradient id="a" cx="0%" cy="100%" r="60%"><stop offset="0%" stop-color="${C.amber}" stop-opacity="0.14"/><stop offset="100%" stop-color="${C.amber}" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="1200" height="630" fill="${C.bg}"/>
    ${hexes.join("")}
    <rect width="1200" height="630" fill="url(#g)"/>
    <rect width="1200" height="630" fill="url(#a)"/>
    <g fill="none" stroke="${C.green}" stroke-opacity="0.35" stroke-width="2">
      <path d="M1200 150 H1110 L1080 180 H1010"/><circle cx="1004" cy="180" r="5"/>
      <path d="M1200 210 H1140 L1120 230 H1060"/><circle cx="1054" cy="230" r="5"/>
    </g>
  </svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
};

async function render(tree) {
  const svg = await satori(tree, { width: 1200, height: 630, fonts: await fonts() });
  return new Resvg(svg, { fitTo: { mode: "width", value: 1200 } }).render().asPng();
}

function card({ logo, photo, path, tags = [], title, summary, byline, meta }) {
  const titleSize = title.length > 72 ? 52 : title.length > 46 ? 60 : 70;
  return h(
    "div",
    { width: 1200, height: 630, position: "relative", color: C.fg, fontFamily: "Inter" },
    img(backdrop(), { position: "absolute", left: 0, top: 0, width: 1200, height: 630 }),
    h(
      "div",
      { position: "absolute", left: 0, top: 0, width: 1200, height: 630, flexDirection: "column", padding: "52px 72px 0 72px" },
      // terminal-style top bar: logo + path
      h(
        "div",
        { alignItems: "center", gap: 18 },
        img(logo, { width: 58, height: 58, borderRadius: 12 }),
        h(
          "div",
          {
            fontFamily: "Mono",
            fontSize: 22,
            color: C.muted,
            alignItems: "center",
            background: C.panel,
            border: `1px solid ${C.border}`,
            borderRadius: 10,
            padding: "10px 18px",
          },
          h("span", { color: C.green }, "~"),
          h("span", {}, path),
          h("div", { width: 11, height: 24, background: C.amber, marginLeft: 6, alignSelf: "center" }),
        ),
      ),
      // headline
      h(
        "div",
        { flexDirection: "column", marginTop: 46, width: 1000, gap: 20 },
        h("div", { fontFamily: "Grotesk", fontWeight: 700, fontSize: titleSize, lineHeight: 1.06, letterSpacing: -1 }, title),
        summary ? h("div", { fontSize: 26, lineHeight: 1.4, color: C.muted, width: 900 }, clip(summary, 140)) : null,
        tags.length
          ? h(
              "div",
              { gap: 14, fontFamily: "Mono", fontSize: 20, color: C.green },
              ...tags.slice(0, 4).map((t) => h("span", {}, `#${String(t).toLowerCase().replace(/\s+/g, "-")}`)),
            )
          : null,
      ),
    ),
    // author row, pinned to the bottom
    h(
      "div",
      {
        position: "absolute",
        left: 72,
        right: 72,
        bottom: 44,
        alignItems: "center",
        justifyContent: "space-between",
      },
      h(
        "div",
        { alignItems: "center", gap: 18 },
        h(
          "div",
          { width: 84, height: 84, background: GRADIENT, clipPath: HEX, alignItems: "center", justifyContent: "center" },
          img(photo, { width: 78, height: 78, objectFit: "cover", clipPath: HEX }),
        ),
        h(
          "div",
          { flexDirection: "column", gap: 4 },
          h("div", { fontSize: 24, fontWeight: 600 }, "Bike Cedric"),
          h("div", { fontSize: 18, color: C.muted }, byline),
        ),
      ),
      h("div", { fontFamily: "Mono", fontSize: 18, color: C.muted }, meta),
    ),
    // gradient strip from the logo colours
    h("div", { position: "absolute", left: 0, right: 0, bottom: 0, height: 8, background: GRADIENT }),
  );
}

export async function createOgRenderer({ photoPath, logoPath, domain }) {
  const [photoBuf, logoBuf] = await Promise.all([readFile(photoPath), readFile(logoPath)]);
  const photo = `data:image/jpeg;base64,${photoBuf.toString("base64")}`;
  const logo = `data:image/png;base64,${logoBuf.toString("base64")}`;
  const role = "Full-Stack · SaaS & Blockchain";
  return {
    site: ({ title, summary }) =>
      render(
        card({
          logo,
          photo,
          path: "/",
          tags: ["SaaS", "FinTech", "Web3", "Mobile Money"],
          title,
          summary,
          byline: `${role} · Bafoussam, Cameroun`,
          meta: domain,
        }),
      ),
    post: ({ slug, title, summary, tags, date }) =>
      render(
        card({
          logo,
          photo,
          path: `/blog/${slug}`,
          tags,
          title,
          summary,
          byline: role,
          meta: [date, domain].filter(Boolean).join("  ·  "),
        }),
      ),
  };
}
