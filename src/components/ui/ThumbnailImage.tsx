"use client";

import { useEffect, useState } from "react";

interface ThumbnailImageProps {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
}

/**
 * Resilient 16:9 thumbnail renderer. Automatically downgrades YouTube
 * maxresdefault -> hqdefault -> channel banner if a higher-res thumbnail is absent.
 */
export function ThumbnailImage({
  src,
  alt,
  className = "",
  priority = false,
}: ThumbnailImageProps) {
  const [currentSrc, setCurrentSrc] = useState(src || "/brand/channel-banner.jpg");

  useEffect(() => {
    setCurrentSrc(src || "/brand/channel-banner.jpg");
  }, [src]);

  function handleError() {
    if (currentSrc.includes("/maxresdefault.jpg")) {
      setCurrentSrc(currentSrc.replace("/maxresdefault.jpg", "/hqdefault.jpg"));
      return;
    }
    if (currentSrc !== "/brand/channel-banner.jpg") {
      setCurrentSrc("/brand/channel-banner.jpg");
    }
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={currentSrc}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      onError={handleError}
      className={className}
    />
  );
}
