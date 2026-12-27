/**
 * Automatic screenshot of a live site (WordPress.com mShots: free, no key).
 * Used when a project has no uploaded cover image.
 */
export const sitePreviewUrl = (liveUrl?: string | null): string => {
  const url = liveUrl?.trim() ?? "";
  if (!/^https?:\/\//i.test(url)) return "";
  return `https://s0.wp.com/mshots/v1/${encodeURIComponent(url)}?w=1280&h=800`;
};
