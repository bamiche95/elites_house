import Image from "next/image";

import { cn } from "@/lib/utils";

/** Intrinsic size of `/public/brand/logo-emblem.png` (crown, "E" monogram and wreath). */
const LOGO_SIZE = 512;

/**
 * The Elites House emblem cropped from the supplied brand logo. The wordmark is
 * kept as live text beside it, so the emblem is decorative unless `alt` is given.
 * Size it with a height/width utility on `className`.
 */
export function LogoMark({
  className,
  priority = false,
  sizes = "64px",
  alt = "",
}: {
  className?: string;
  priority?: boolean;
  sizes?: string;
  alt?: string;
}) {
  return (
    <Image
      src="/brand/logo-emblem.png"
      alt={alt}
      width={LOGO_SIZE}
      height={LOGO_SIZE}
      sizes={sizes}
      priority={priority}
      aria-hidden={alt === "" ? true : undefined}
      className={cn("shrink-0 select-none object-contain", className)}
    />
  );
}
