/**
 * Share images (1200x630 PNG) for LinkedIn, WhatsApp, X...: the site default
 * and one per blog post, with title, summary, tags, photo, date and domain.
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
  bg: "#101318",
  card: "#171b21",
  fg: "#f3f5f7",
  muted: "#949fb0",
  border: "#282d36",
  primary: "#33c17f",
};

let fontsP;
const fonts = () =>
  (fontsP ??= Promise.all([
    font("@fontsource/space-grotesk", "space-grotesk-latin-700-normal.woff"),
    font("@fontsource/space-grotesk", "space-grotesk-latin-500-normal.woff"),
    font("@fontsource/inter", "inter-latin-400-normal.woff"),
    font("@fontsource/inter", "inter-latin-600-normal.woff"),
  ]).then(([g700, g500, i400, i600]) => [
    { name: "Grotesk", data: g700, weight: 700, style: "normal" },
    { name: "Grotesk", data: g500, weight: 500, style: "normal" },
    { name: "Inter", data: i400, weight: 400, style: "normal" },
    { name: "Inter", data: i600, weight: 600, style: "normal" },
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

async function render(tree) {
  const svg = await satori(tree, { width: 1200, height: 630, fonts: await fonts() });
  return new Resvg(svg, { fitTo: { mode: "width", value: 1200 } }).render().asPng();
}

function frame({ photo, domain, kicker, tags = [], title, summary, footerLeft }) {
  const titleSize = title.length > 70 ? 50 : title.length > 45 ? 58 : 66;
  return h(
    "div",
    { width: 1200, height: 630, background: C.bg, color: C.fg, fontFamily: "Inter", position: "relative" },
    // accent bar
    h("div", { position: "absolute", left: 0, top: 0, bottom: 0, width: 10, background: C.primary }),
    // glow behind the photo
    h("div", {
      position: "absolute",
      right: 40,
      top: 120,
      width: 420,
      height: 420,
      borderRadius: 9999,
      background: "radial-gradient(circle, rgba(51,193,127,0.28), rgba(16,19,24,0) 70%)",
    }),
    h(
      "div",
      { flexDirection: "column", justifyContent: "space-between", width: "100%", padding: "56px 64px 48px 80px" },
      // header
      h(
        "div",
        { alignItems: "center", justifyContent: "space-between" },
        h(
          "div",
          { alignItems: "center", gap: 16 },
          h(
            "div",
            {
              width: 52,
              height: 52,
              borderRadius: 12,
              background: C.primary,
              color: C.bg,
              alignItems: "center",
              justifyContent: "center",
              fontFamily: "Grotesk",
              fontWeight: 700,
              fontSize: 28,
            },
            "B",
          ),
          h(
            "div",
            { flexDirection: "column" },
            h("div", { fontFamily: "Grotesk", fontWeight: 700, fontSize: 26 }, "Bike Cedric"),
            h("div", { fontSize: 16, color: C.muted, letterSpacing: 3, textTransform: "uppercase" }, kicker),
          ),
        ),
        h("div", { fontSize: 18, color: C.primary, fontWeight: 600 }, "FR"),
      ),
      // body
      h(
        "div",
        { alignItems: "center", justifyContent: "space-between", gap: 40 },
        h(
          "div",
          { flexDirection: "column", width: 700, gap: 22 },
          tags.length
            ? h(
                "div",
                {
                  alignSelf: "flex-start",
                  border: `1.5px solid ${C.primary}`,
                  borderRadius: 9999,
                  padding: "6px 18px",
                  fontSize: 17,
                  color: C.primary,
                  letterSpacing: 2,
                  textTransform: "uppercase",
                },
                tags.slice(0, 3).join("  ·  "),
              )
            : null,
          h("div", { fontFamily: "Grotesk", fontWeight: 700, fontSize: titleSize, lineHeight: 1.08 }, title),
          summary ? h("div", { fontSize: 25, lineHeight: 1.4, color: C.muted }, clip(summary, 150)) : null,
        ),
        h(
          "div",
          { width: 300, height: 300, borderRadius: 9999, border: `4px solid ${C.primary}`, overflow: "hidden", flexShrink: 0 },
          img(photo, { width: 300, height: 300, objectFit: "cover" }),
        ),
      ),
      // footer
      h(
        "div",
        {
          alignItems: "center",
          justifyContent: "space-between",
          borderTop: `1.5px solid ${C.border}`,
          paddingTop: 22,
          fontSize: 18,
        },
        h("div", { color: C.primary, letterSpacing: 2, textTransform: "uppercase", fontWeight: 600 }, footerLeft),
        h("div", { color: C.muted }, domain),
      ),
    ),
  );
}

export async function createOgRenderer({ photoPath, domain }) {
  const photo = `data:image/jpeg;base64,${(await readFile(photoPath)).toString("base64")}`;
  return {
    site: ({ title, summary }) =>
      render(
        frame({
          photo,
          domain,
          kicker: "Portfolio",
          tags: ["SaaS", "Full-Stack", "Web3"],
          title,
          summary,
          footerLeft: "Bafoussam, Cameroun",
        }),
      ),
    post: ({ title, summary, tags, date }) =>
      render(
        frame({
          photo,
          domain,
          kicker: "Blog · Notes & idées",
          tags,
          title,
          summary,
          footerLeft: ["Bike Cedric", date].filter(Boolean).join("  ·  "),
        }),
      ),
  };
}
