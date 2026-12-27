import { useEffect, useRef, useState } from "react";
import { resolveMediaUrl } from "@/lib/api";
import { sitePreviewUrl } from "@/lib/sitePreview";

interface Props {
  cover?: string | null;
  liveUrl?: string | null;
  title: string;
  alt: string;
  className?: string;
  lazy?: boolean;
}

const MAX_RETRIES = 6;

/**
 * Project image: the uploaded cover if there is one, otherwise a screenshot of
 * the live site, otherwise the title. Remount (key) when the source changes.
 */
export const ProjectCover = ({ cover, liveUrl, title, alt, className = "", lazy = true }: Props) => {
  const uploaded = resolveMediaUrl(cover);
  const shot = uploaded ? "" : sitePreviewUrl(liveUrl);
  const [retry, setRetry] = useState(0);
  const [failed, setFailed] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const src = uploaded || (shot && retry ? `${shot}&retry=${retry}` : shot);

  if (!src || failed) {
    return (
      <div className={`headline grid place-items-center bg-secondary text-3xl text-muted-foreground ${className}`}>
        {title}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={lazy ? "lazy" : undefined}
      className={className}
      onError={() => setFailed(true)}
      onLoad={(e) => {
        // While the screenshot is being generated, mShots answers with a small
        // 400px placeholder: ask again a few seconds later.
        if (!shot || e.currentTarget.naturalWidth > 400) return;
        // Give up on the placeholder after about a minute and show the title.
        if (retry >= MAX_RETRIES) return setFailed(true);
        timer.current = window.setTimeout(() => setRetry(retry + 1), 3000 * (retry + 1));
      }}
    />
  );
};
