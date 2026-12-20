import { Github, Linkedin, Twitter, Mail, type LucideIcon } from "lucide-react";
import { useApiData } from "./useApiData";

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

  return { settings, email, socials };
}
