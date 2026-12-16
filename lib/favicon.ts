import { getDomainLabel } from "./url";

export function getFaviconUrl(url: string, size = 32) {
  try {
    const hostname = new URL(url).hostname;
    return `https://www.google.com/s2/favicons?domain=${hostname}&sz=${size}`;
  } catch {
    return "";
  }
}

export function isDefaultGlobe(img: HTMLImageElement, requestedSize: number) {
  // the default for non-existing favicon will always be 16x16
  // https://stackoverflow.com/questions/54970570/use-google-favicon-but-dont-get-default-globe-when-no-favicon-exists
  return requestedSize > 16 && img.naturalWidth > 0 && img.naturalHeight <= 16;
}

export function getMonogram(url: string) {
  const domainLabel = getDomainLabel(url);
  return (domainLabel?.[0] ?? "?").toUpperCase();
}
