import { useTranslation } from "react-i18next";
import { breadcrumb, useSeo, type SeoOptions } from "@/lib/seo";

type PageKey = "home" | "about" | "projects" | "services" | "contact" | "blog" | "notFound";

interface Props {
  page: PageKey;
  path: string;
  noindex?: boolean;
  jsonLd?: SeoOptions["jsonLd"];
}

/** Title/description from the `seo.*` translation keys, plus a breadcrumb for inner pages. */
export const PageSeo = ({ page, path, noindex, jsonLd }: Props) => {
  const { t, i18n } = useTranslation();
  const lang = i18n.language?.startsWith("fr") ? "fr" : "en";
  const title = t(`seo.${page}.title`);

  const extra = Array.isArray(jsonLd) ? jsonLd : jsonLd ? [jsonLd] : [];
  const crumbs =
    page !== "home" && !noindex
      ? [breadcrumb([{ name: t("nav.home"), path: "/" }, { name: title.split(/[:|,]/)[0].trim(), path }])]
      : [];

  useSeo({
    title,
    description: t(`seo.${page}.description`),
    path,
    noindex,
    lang,
    jsonLd: [...crumbs, ...extra].length ? [...crumbs, ...extra] : undefined,
  });

  return null;
};
