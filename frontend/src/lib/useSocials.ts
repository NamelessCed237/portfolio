import { Github, Linkedin, Twitter, Mail, type LucideIcon } from "lucide-react";
import { useApiData } from "./useApiData";
import { resolveMediaUrl } from "./api";

export interface SocialLink {
  label: string;
  href: string;
  icon: LucideIcon;
}

/**
 * Contact email and social links, taken only from the admin settings.
 * A link left empty in the admin is not shown at all.
 */
export function useSocials() {
  const settings = useApiData<Record<string, string>>("/settings", {});
  const email = settings.email?.trim() ?? "";

  const socials: SocialLink[] = [
    { label: "GitHub", href: settings.githubUrl?.trim() ?? "", icon: Github },
    { label: "LinkedIn", href: settings.linkedinUrl?.trim() ?? "", icon: Linkedin },
    { label: "Twitter / X", href: settings.twitterUrl?.trim() ?? "", icon: Twitter },
    { label: "Email", href: email ? `mailto:${email}` : "", icon: Mail },
  ].filter((s) => s.href);

  // CV uploaded in the admin. Our own uploads get ?download=1 so the browser
  // saves the PDF; an external link just opens in a new tab.
  const cvUrl = resolveMediaUrl(settings.cvUrl);
  const cvManaged = cvUrl.includes("/api/uploads/");
  const cv = cvUrl
    ? {
        href: cvManaged ? `${cvUrl}${cvUrl.includes("?") ? "&" : "?"}download=1` : cvUrl,
        props: cvManaged ? { download: true } : { target: "_blank", rel: "noopener noreferrer" },
      }
    : null;

  return { settings, email, socials, cv };
}
