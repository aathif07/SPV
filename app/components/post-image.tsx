import { toMediaUrl } from "../lib/media-url";

/**
 * Cover images can be uploads or remote URLs, so they bypass the built-in image optimiser
 * (which only serves assets bundled with the site).
 */
export default function PostImage({
  src,
  alt,
  className,
  priority = false,
}: {
  src: string | null;
  alt: string;
  className?: string;
  priority?: boolean;
}) {
  if (!src) {
    return <div className={`post-image-placeholder ${className ?? ""}`.trim()} aria-hidden="true" />;
  }
  const mediaSrc = toMediaUrl(src);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={className}
      src={mediaSrc}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
    />
  );
}
