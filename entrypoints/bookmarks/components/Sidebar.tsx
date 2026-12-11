import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Bookmark, CircleAlert, Copy, Info, Settings, ArrowUpRight } from "lucide-react";

import { useBookmarkStore } from "../store/bookmarkStore";
import { useDashboardStore } from "../store/dashboardStore";

import { buildFolderTree } from "@/lib/folder";
import { findDuplicates } from "@/lib/bookmark";

import logo from "@/assets/logo.svg";

import SidebarItem from "./SidebarItem";

import {
  ALL_BOOKMARKS_FOLDER,
  AUTO_SCROLL_EDGE_PX,
  DUPLICATES_FOLDER,
  ISSUES_URL,
} from "@/constants";
import { clearSidebarWidth, getSidebarWidth, setSidebarWidth } from "@/lib/storage";

const MIN_WIDTH = 220;
const MAX_WIDTH = 440;

const navClass = (active: boolean) =>
  `flex h-9 w-full items-center gap-2.5 rounded-[10px] px-2.5 text-left text-[13.5px] font-medium ${
    active ? "bg-accent/15 text-accent-ink" : "text-ink-2 hover:bg-hover hover:text-ink"
  }`;

const getDefaultWidth = () => Math.round(Math.min(300, Math.max(240, window.innerWidth * 0.18)));

interface Props {
  title: string;
}

const Sidebar = ({ title }: Props) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isResizing, setIsResizing] = useState(false);
  const [userWidth, setUserWidth] = useState<number | null>(null);
  const [defaultWidth, setDefaultWidth] = useState(getDefaultWidth);

  const folders = useBookmarkStore((state) => state.folders);
  const bookmarks = useBookmarkStore((state) => state.bookmarks);

  const dragItem = useDashboardStore((state) => state.dragItem);
  const isOpen = useDashboardStore((state) => state.isSidebarOpen);
  const selectedFolder = useDashboardStore((state) => state.selectedFolder);
  const setSelectedFolder = useDashboardStore((state) => state.setSelectedFolder);

  const width = userWidth ?? defaultWidth;

  useEffect(() => {
    getSidebarWidth().then((width) => {
      if (width) {
        setUserWidth(width);
      }
    });

    const onResize = () => setDefaultWidth(getDefaultWidth());

    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const startResize = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = width;

    let latest = startWidth;
    setIsResizing(true);

    const onMove = (ev: globalThis.PointerEvent) => {
      latest = Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, startWidth + ev.clientX - startX));
      setUserWidth(latest);
    };

    const onUp = () => {
      setIsResizing(false);
      setSidebarWidth(latest);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  const folderTree = useMemo(() => {
    return buildFolderTree(folders);
  }, [folders]);

  const duplicateCount = useMemo(() => {
    return findDuplicates(bookmarks).length;
  }, [bookmarks]);

  // auto-scroll the folder list when a drag gets near its top or bottom edge
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    const el = scrollRef.current;

    if (!el || !dragItem) {
      return;
    }

    const rect = el.getBoundingClientRect();

    if (e.clientY < rect.top + AUTO_SCROLL_EDGE_PX) {
      el.scrollBy({ top: -10 });
    } else if (e.clientY > rect.bottom - AUTO_SCROLL_EDGE_PX) {
      el.scrollBy({ top: 10 });
    }
  };

  return (
    <aside
      style={{ width: width }}
      className={`bg-surface relative flex h-full shrink-0 flex-col gap-5 px-3 pt-5 pb-4 ${isOpen ? "" : "hidden"}`}
    >
      <div className="flex items-center gap-2.5 px-2">
        <img src={logo} alt="logo" className="h-7 w-7" />
        <div className="flex flex-col leading-tight">
          <span className="text-[15px] font-semibold tracking-tight">{title}</span>
        </div>
      </div>

      <nav className="flex flex-col gap-0.5">
        <button
          onClick={() => setSelectedFolder(ALL_BOOKMARKS_FOLDER, ALL_BOOKMARKS_FOLDER)}
          className={navClass(selectedFolder.id === ALL_BOOKMARKS_FOLDER)}
        >
          <Bookmark size={16} />
          <span className="flex-1">All Bookmarks</span>
          <span
            className={`text-xs tabular-nums ${selectedFolder.id === ALL_BOOKMARKS_FOLDER ? "" : "text-muted"}`}
          >
            {bookmarks.length}
          </span>
        </button>

        {duplicateCount > 0 && (
          <button
            type="button"
            onClick={() => setSelectedFolder(DUPLICATES_FOLDER, DUPLICATES_FOLDER)}
            className={navClass(selectedFolder.id === DUPLICATES_FOLDER)}
          >
            <Copy size={16} />
            <span className="flex-1">Duplicates</span>
            <span
              className={`text-xs tabular-nums ${selectedFolder.id === DUPLICATES_FOLDER ? "" : "text-muted"}`}
            >
              {duplicateCount}
            </span>
          </button>
        )}
      </nav>

      <div className="flex min-h-0 flex-1 flex-col">
        <div className="text-muted px-2.5 pb-1.5 text-[11.5px] font-semibold tracking-[0.06em] uppercase">
          Folders
        </div>
        <div
          ref={scrollRef}
          onDragOver={handleDragOver}
          className="-mr-1 min-h-0 flex-1 scrollbar-thin space-y-px overflow-y-auto pr-1"
        >
          {folderTree.map((node) => (
            <SidebarItem key={node.id} node={node} depth={0} />
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-0.5">
        <a
          href={ISSUES_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="text-ink-2 hover:bg-hover hover:text-ink flex h-9 items-center gap-2.5 rounded-[10px] px-2.5 text-[13.5px]"
        >
          <CircleAlert size={16} />
          <span className="flex-1">Report an issue</span>
          <ArrowUpRight size={12} className="text-muted" />
        </a>
        <Link
          to="/settings"
          className="text-ink-2 hover:bg-hover hover:text-ink flex h-9 items-center gap-2.5 rounded-[10px] px-2.5 text-[13.5px]"
        >
          <Settings size={16} />
          Settings
        </Link>
        <Link
          to="/about"
          className="text-ink-2 hover:bg-hover hover:text-ink flex h-9 items-center gap-2.5 rounded-[10px] px-2.5 text-[13.5px]"
        >
          <Info size={16} />
          About
        </Link>
      </div>

      <div
        role="separator"
        title="Drag to resize, double-click to reset"
        onPointerDown={startResize}
        onDoubleClick={() => {
          setUserWidth(null);
          clearSidebarWidth();
        }}
        className="group/resize absolute inset-y-0 -right-1 z-10 w-2 cursor-col-resize"
      >
        <span
          className={`absolute inset-y-0 left-1/2 w-px ${isResizing ? "bg-accent" : "group-hover/resize:bg-line bg-transparent"}`}
        ></span>
      </div>
    </aside>
  );
};

export default Sidebar;
