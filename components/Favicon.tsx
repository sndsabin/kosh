import { useState } from "react";

import { getColor } from "@/lib/color";
import { getDomainLabel } from "@/lib/url";
import { getFaviconUrl, getMonogram, isDefaultGlobe } from "@/lib/favicon";

interface Props {
  url: string;
  folderId: string;
  size: number;
  className?: string;
}

const Favicon = ({ url, folderId, size, className = "" }: Props) => {
  const [isBroken, setIsBroken] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const radius = Math.round(size * 0.28);
  const requestedSize = size <= 16 ? 32 : 64;

  if (isBroken || !url) {
    const color = getColor(folderId);

    return (
      <span
        aria-hidden="true"
        className={`inline-flex shrink-0 items-center justify-center leading-none font-bold ${className}`}
        style={{
          width: size,
          height: size,
          borderRadius: radius,
          fontSize: Math.round(size * 0.5),
          color,
          background: `${color}2e`,
          boxShadow: `inset 0 0 0 1px ${color}40`,
        }}
      >
        {getMonogram(url)}
      </span>
    );
  }

  const pad = size >= 40 ? Math.round(size * 0.21) : Math.max(1, Math.round(size * 0.12));

  return (
    <span
      aria-hidden="true"
      className={`favicon-tile relative inline-flex shrink-0 items-center justify-center ${size >= 40 ? "shadow-[0_6px_16px_-8px_rgb(0_0_0/0.6)]" : ""} ${className}`}
      style={{ width: size, height: size, borderRadius: radius, padding: pad }}
    >
      {isLoading && (
        <span
          className="absolute inset-0 flex items-center justify-center font-bold text-[#9a9aa8]"
          style={{ fontSize: Math.round(size * 0.45) }}
        >
          {getMonogram(url)}
        </span>
      )}

      <img
        src={getFaviconUrl(url, requestedSize)}
        alt={getDomainLabel(url) ?? ""}
        loading="lazy"
        className={`relative h-full w-full object-contain transition-opacity ${isLoading ? "opacity-0" : "opacity-100"}`}
        onError={() => setIsBroken(true)}
        onLoad={(e) => {
          isDefaultGlobe(e.currentTarget, requestedSize) ? setIsBroken(true) : setIsLoading(false);
        }}
      />
    </span>
  );
};

export default Favicon;
