import { ALL_BOOKMARKS_FOLDER, DUPLICATES_FOLDER } from "@/constants";

const dateFromater = new Intl.DateTimeFormat(undefined, {
  month: "short",
  day: "numeric",
  year: "numeric",
});

export function formatTitle(title: string): string {
  switch (title) {
    case ALL_BOOKMARKS_FOLDER:
      return "All Bookmarks";
    case DUPLICATES_FOLDER:
      return "Duplicates";
    default:
      return title;
  }
}

export function formatDate(timestamp: number): string {
  return dateFromater.format(new Date(timestamp));
}

export function escapeHtml(val: string) {
  return val
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function msToSec(val: number) {
  return Math.floor(val / 1000);
}

export function pluralize(count: number, label: string) {
  return count === 1 ? label : `${label}s`;
}

export function shortenFolderPath(path: string) {
  const parts = path.split("/");

  return parts.length > 2 ? `${parts[0]} / ... / ${parts[parts.length - 1]}` : path;
}
