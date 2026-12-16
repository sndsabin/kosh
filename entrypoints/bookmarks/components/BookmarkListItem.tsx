import { Check, Copy, Folder, Trash2 } from "lucide-react";

import { getHostName } from "@/lib/url";
import { formatDate } from "@/lib/formatter";

import Checkbox from "./Checkbox";
import IconButton from "./IconButton";
import Favicon from "@/components/Favicon";
import useBookmarkActions from "../hooks/useBookmarkActions";

import type { Bookmark } from "@/types";

interface Props {
  bookmark: Bookmark;
  selected: boolean;
  duplicate: boolean;
  folderPath: string | null;
  onToggleSelect: () => void;
  onDelete: () => void;
}
const BookmarkListItem = ({
  bookmark,
  selected,
  duplicate,
  folderPath,
  onToggleSelect,
  onDelete,
}: Props) => {
  const host = getHostName(bookmark.url);
  const { copied, copy, onDragStart, onDragEnd, isDragging } = useBookmarkActions(bookmark);

  return (
    <div
      role="listitem"
      draggable
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      className={`group has-[a:focus-visible]:ring-accent relative flex h-14 items-center gap-3.5 rounded-xl px-3 has-[a:focus-visible]:ring-2 ${
        selected ? "bg-accent/10" : "hover:bg-hover"
      } ${isDragging ? "opacity-35" : ""}`}
    >
      <Checkbox
        checked={selected}
        label={`Select ${bookmark.title}`}
        onToggle={onToggleSelect}
        className="relative z-10"
      />

      <Favicon url={bookmark.url} folderId={bookmark.folderId} size={28} />

      <div className="flex min-w-0 flex-[3_1_240px] flex-col gap-0.5">
        <span className="flex min-w-0 items-center gap-2" title={bookmark.title}>
          <a
            href={bookmark.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-ink truncate text-sm font-medium after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
          >
            <span title={bookmark.title}>{bookmark.title}</span>
          </a>

          {duplicate && (
            <span className="shrink-0 rounded-full bg-amber-500 px-2 py-0.5 text-[11px] font-semibold text-[#1f1300]">
              Duplicate
            </span>
          )}
        </span>

        <span className="text-muted truncate text-xs">{host}</span>
      </div>

      {folderPath && (
        <span
          title={folderPath}
          className="text-muted relative z-10 flex min-w-0 flex-[2_1_160px] items-center gap-2 text-xs max-lg:hidden"
        >
          <Folder size={12} className="shrink-0" />
          <span className="truncate">{folderPath}</span>
        </span>
      )}

      <span className="text-muted w-[92px] shrink-0 text-right text-xs max-sm:hidden">
        {formatDate(bookmark.createdAt)}
      </span>

      <div className="relative z-10 flex w-16 shrink-0 justify-end gap-0.5 opacity-0 group-focus-within:opacity-100 group-hover:opacity-100">
        <IconButton title={copied ? "Copied" : "Copy link"} onClick={copy}>
          {copied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
        </IconButton>

        <IconButton title="Delete bookmark" danger onClick={onDelete}>
          <Trash2 size={14} />
        </IconButton>
      </div>
    </div>
  );
};

export default BookmarkListItem;
