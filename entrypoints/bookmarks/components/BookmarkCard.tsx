import { Check, Copy, Folder, Trash2 } from "lucide-react";

import useBookmarkActions from "../hooks/useBookmarkActions";

import { getColor } from "@/lib/color";
import { getHostName } from "@/lib/url";
import { formatDate, shortenFolderPath } from "@/lib/formatter";

import Checkbox from "./Checkbox";
import IconButton from "./IconButton";
import Favicon from "@/components/Favicon";

import type { Bookmark } from "@/types";

interface Props {
  bookmark: Bookmark;
  selected: boolean;
  selectionActive: boolean;
  duplicate: boolean;
  folderPath: string | null;
  onDelete: () => void;
  onToggleSelect: () => void;
}

const BookmarkCard = ({
  bookmark,
  selected,
  selectionActive,
  duplicate,
  folderPath,
  onToggleSelect,
  onDelete,
}: Props) => {
  const { copied, copy, onDragStart, onDragEnd, isDragging } = useBookmarkActions(bookmark);

  const color = getColor(bookmark.folderId);
  const host = getHostName(bookmark.url);

  return (
    <article
      draggable
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      className={`group bg-surface rounded-card has-[a:focus-visible]:ring-accent relative flex flex-col has-[a:focus-visible]:ring-2 ${
        selected
          ? "shadow-[0_0_0_1px_var(--selected-ring)]"
          : "shadow-[0_0_0_1px_var(--line)] hover:shadow-[0_0_0_1px_rgb(56_189_248/0.45)]"
      } ${isDragging ? "outline-muted opacity-35 outline-[1.5px] -outline-offset-[1.5px] outline-dashed" : ""}`}
    >
      <a
        href={bookmark.url}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-card absolute inset-0"
      ></a>
      <div
        className="rounded-t-card pointer-events-none relative flex h-[88px] items-center justify-center overflow-hidden"
        style={{
          background: `radial-gradient(120% 90% at 50% 0%, color-mix(in srgb, ${color} var(--thumb-tint), transparent), color-mix(in srgb, ${color} var(--thumb-tint-edge), transparent) 70%)`,
        }}
      >
        <Favicon url={bookmark.url} folderId={bookmark.folderId} size={44} />

        <div
          className={`pointer-events-auto absolute top-2.5 left-2.5 z-10 ${selected || selectionActive ? "" : "opacity-0 group-focus-within:opacity-100 group-hover:opacity-100"}`}
        >
          <Checkbox
            variant="overlay"
            checked={selected}
            label={`Select ${bookmark.title}`}
            onToggle={onToggleSelect}
            className="h-[22px] w-[22px] rounded-[7px]"
          />
        </div>

        <div className="pointer-events-auto absolute top-2.5 right-2.5 z-10 hidden gap-0.5 rounded-[9px] bg-black/60 p-[3px] text-white backdrop-blur-md group-focus-within:flex group-hover:flex">
          <IconButton
            title={copied ? "Copied" : "Copy link"}
            onClick={copy}
            className="h-7 w-7 !text-white hover:!bg-white/15"
          >
            {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
          </IconButton>

          <IconButton
            title="Delete Bookmark"
            danger
            onClick={onDelete}
            className="h-7 w-7 !text-red-400 hover:!bg-white/15"
          >
            <Trash2 size={14} />
          </IconButton>
        </div>

        {duplicate && (
          <span className="absolute top-2.5 right-2.5 rounded-full bg-amber-500 px-2 py-0.5 text-[11px] font-semibold text-[#1f1300] group-focus-within:hidden group-hover:hidden">
            Duplicate
          </span>
        )}
      </div>

      <div className="pointer-events-none relative flex flex-col gap-2 px-3.5 pt-3 pb-3.5">
        <div className="group/title pointer-events-auto relative">
          <a
            href={bookmark.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-ink line-clamp-2 h-10 text-sm leading-5 font-medium break-words focus-visible:outline-none"
          >
            {bookmark.title}
          </a>

          <div
            role="tooltip"
            className="bg-elevated text-ink invisible absolute bottom-[calc(100%+6px)] left-0 z-20 max-w-[calc(100%+16px)] rounded-[9px] px-2.5 py-1.5 text-xs leading-snug break-words shadow-[0_0_0_1px_var(--line),0_10px_24px_-8px_rgb(0_0_0/0.5)] transition-[visibility] delay-0 duration-0 group-hover/title:visible group-hover/title:delay-500"
          >
            {bookmark.title}
          </div>
        </div>

        <div className="text-muted flex flex-col gap-1 text-xs">
          <div className="flex gap-1">
            <span className="min-w-0 flex-1 truncate">{host}</span>
            <span className="shrink-0">{formatDate(bookmark.createdAt)}</span>
          </div>

          {folderPath && (
            <div className="group/path pointer-events-auto relative mt-2 min-w-0">
              <a
                href={bookmark.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-w-0 items-center gap-1.5"
              >
                <Folder size={12} className="shrink-0" />
                <span className="truncate">{shortenFolderPath(folderPath)}</span>
              </a>

              <div
                role="tootip"
                className="bg-elevated text-ink invisible absolute bottom-[calc(100%+6px)] left-0 z-20 max-w-[calc(100%+16px)] rounded-[9px] px-2.5 py-1.5 text-xs leading-snug break-words shadow-[0_0_0_1px_var(--line),0_10px_24px_-8px_rgb(0_0_0/0.5)] transition-[visibility] delay-0 duration-0 group-hover/path:visible group-hover/path:delay-300"
              >
                {folderPath}
              </div>
            </div>
          )}
        </div>
      </div>
    </article>
  );
};

export default BookmarkCard;
