import { useState, useRef, type DragEvent, useEffect } from "react";
import { ChevronRight, Folder, FolderPlus, Pencil, Trash2 } from "lucide-react";

import { useConfirmStore } from "../store/confirmStore";
import { useBookmarkStore } from "../store/bookmarkStore";
import { useDashboardStore } from "../store/dashboardStore";

import { getTreeIndent } from "@/lib/folder";

import IconButton from "./IconButton";

import {
  DRAG_TYPE_FOLDER,
  DRAG_TYPE_BOOKMARK,
  ALL_BOOKMARKS_FOLDER,
  AUTO_EXPAND_DELAY_MS,
  DRAGITEM_TYPE_FOLDER,
  KEY_ENTER,
  KEY_ESCAPE,
} from "@/constants";

import type { FolderTreeNode } from "@/types";

interface Props {
  node: FolderTreeNode;
  depth: number;
}

const SidebarItem = ({ node, depth }: Props) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [renaming, setRenaming] = useState<string | null>(null);
  const [newFolder, setNewFolder] = useState<string | null>(null);
  const [expanding, setExpanding] = useState(false);
  const [isDraggedOver, setIsDraggedOver] = useState(false);
  const expandTimer = useRef<number | undefined>(undefined);

  const setError = useDashboardStore((state) => state.setError);
  const dragItem = useDashboardStore((state) => state.dragItem);
  const setDragItem = useDashboardStore((state) => state.setDragItem);
  const setSelectedFolder = useDashboardStore((state) => state.setSelectedFolder);
  const isSelected = useDashboardStore((state) => state.selectedFolder.id === node.id);

  const moveFolder = useBookmarkStore((state) => state.moveFolder);
  const createFolder = useBookmarkStore((store) => store.createFolder);
  const renameFolder = useBookmarkStore((state) => state.renameFolder);
  const deleteFolder = useBookmarkStore((state) => state.deleteFolder);
  const moveBookmark = useBookmarkStore((state) => state.moveBookmark);

  const confirmDeletion = useConfirmStore((state) => state.confirm);

  const indent = getTreeIndent(depth);
  const hasChildren = node.children.length > 0;
  const childIndent = getTreeIndent(depth + 1);

  useEffect(() => {
    return () => clearTimeout(expandTimer.current);
  }, []);

  const commitRename = async () => {
    const name = renaming?.trim();
    setRenaming(null);

    if (!name || name === node.title) {
      return;
    }

    try {
      await renameFolder(node.id, name);

      if (isSelected) {
        setSelectedFolder(node.id, name); // to reflect title change in header
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  const commitNewFolder = async () => {
    const name = newFolder?.trim();
    setNewFolder(null);

    if (!name) {
      return;
    }

    try {
      await createFolder(name, node.id);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  const handleDelete = async () => {
    const confirmed = await confirmDeletion({
      title: `Delete ${node.title} folder?`,
      body: "Folders and bookmarks will be deleted as well.",
      actionLabel: "Delete folder",
    });

    if (!confirmed) {
      return;
    }

    try {
      await deleteFolder(node.id);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : String(err));
    }

    if (isSelected) {
      setSelectedFolder(ALL_BOOKMARKS_FOLDER, ALL_BOOKMARKS_FOLDER);
    }
  };

  const handleDragStart = (e: DragEvent) => {
    e.stopPropagation();
    e.dataTransfer.setData(DRAG_TYPE_FOLDER, node.id);
    e.dataTransfer.effectAllowed = "move";
    setDragItem({
      type: DRAGITEM_TYPE_FOLDER,
      id: node.id,
    });
  };

  const stopExpandTimer = () => {
    clearTimeout(expandTimer.current);
    expandTimer.current = undefined;
    setExpanding(false);
  };

  const handleDragOver = (e: DragEvent) => {
    e.stopPropagation();

    if (!dragItem) {
      return;
    }

    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setIsDraggedOver(true);

    // open a closed folder if the drag stays over it
    if (hasChildren && !isExpanded && expandTimer.current === undefined) {
      setExpanding(true);
      expandTimer.current = window.setTimeout(() => {
        setIsExpanded(true);
        stopExpandTimer();
      }, AUTO_EXPAND_DELAY_MS);
    }
  };

  const handleDragLeave = (e: DragEvent) => {
    if (e.currentTarget.contains(e.relatedTarget as Node | null)) {
      return;
    }

    setIsDraggedOver(false);
    stopExpandTimer();
  };

  const handleDrop = async (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggedOver(false);
    stopExpandTimer();
    setDragItem(null);

    const folderId = e.dataTransfer.getData(DRAG_TYPE_FOLDER);
    const bookmarkId = e.dataTransfer.getData(DRAG_TYPE_BOOKMARK);

    try {
      if (folderId) {
        await moveFolder(folderId, node.id);
      }

      if (bookmarkId) {
        await moveBookmark(bookmarkId, node.id);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  const isBeingDragged = dragItem?.type === DRAGITEM_TYPE_FOLDER && dragItem.id === node.id;

  return (
    <>
      {renaming !== null ? (
        <div style={{ paddingLeft: indent + 24 }} className="flex h-9 items-center gap-1.5 pr-1.5">
          <Folder size={15} className="text-muted shrink-0" />
          <input
            autoFocus
            value={renaming}
            onChange={(e) => setRenaming(e.target.value)}
            onFocus={(e) => e.currentTarget.select()}
            onKeyDown={(e) => {
              if (e.key === KEY_ENTER) {
                commitRename();
              }

              if (e.key === KEY_ESCAPE) {
                setRenaming(null);
              }
            }}
            onBlur={commitRename}
            className="bg-elevated text-ink h-7 w-full rounded-[7px] px-2 text-[13.5px] shadow-[0_0_0_1.5px_var(--color-accent)] outline-none"
          />
        </div>
      ) : (
        <div
          role="button"
          draggable
          title={node.title}
          onDragStart={handleDragStart}
          onDragEnd={() => setDragItem(null)}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => setSelectedFolder(node.id, node.title)}
          style={{ paddingLeft: indent }}
          className={`group relative flex h-9 cursor-pointer items-center gap-1.5 overflow-hidden rounded-[10px] pr-1.5 text-[13.5px] font-medium ${
            isDraggedOver
              ? "bg-accent/14 text-ink shadow-[inset_0_0_0_1.5px_var(--color-accent)]"
              : isSelected
                ? "bg-accent/15 text-accent-ink"
                : "text-ink-2 hover:bg-hover hover:text-ink"
          } ${isBeingDragged ? "opacity-40" : ""}`}
        >
          {Array.from({ length: depth }, (_, i) => (
            <span
              key={i}
              aria-hidden="true"
              className="bg-line pointer-events-none absolute inset-y-0 w-px"
              style={{ left: getTreeIndent(i) + 8 }}
            ></span>
          ))}

          {hasChildren ? (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsExpanded((prev) => !prev);
              }}
              aria-label={`${isExpanded ? "Collapse" : "Expand"} ${node.title}`}
              className="text-muted hover:text-ink flex h-[18px] w-[18px] shrink-0 items-center justify-center"
            >
              <ChevronRight
                size={13}
                strokeWidth={2.5}
                className={`transition-transform ${isExpanded ? "rotate-90" : ""}`}
              />
            </button>
          ) : (
            <span aria-hidden="true" className="w-[18px] shrink-0" />
          )}
          <Folder size={15} className="shrink-0" />
          <span className="min-w-0 flex-1 truncate">{node.title}</span>

          {expanding && (
            <span
              aria-hidden="true"
              className="bg-accent absolute bottom-0 left-0 h-0.5"
              style={{ animation: `kosh-fill ${AUTO_EXPAND_DELAY_MS}ms linear forwards` }}
            />
          )}

          {!dragItem && (
            <span className="absolute inset-y-0 right-0 hidden items-center gap-px rounded-r-[10px] pr-1.5 pl-1 shadow-[-10px_0_8px_var(--surface)] [background:linear-gradient(var(--hover),var(--hover)),var(--surface)] group-focus-within:flex group-hover:flex">
              <IconButton
                size="sm"
                title={`Add subfolder inside ${node.title}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setIsExpanded(true);
                  setNewFolder("");
                }}
              >
                <FolderPlus size={13} />
              </IconButton>

              <IconButton
                size="sm"
                title={`Rename ${node.title}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setRenaming(node.title);
                }}
              >
                <Pencil size={13} />
              </IconButton>

              <IconButton
                size="sm"
                title={`Delete ${node.title}`}
                danger
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete();
                }}
              >
                <Trash2 size={13} />
              </IconButton>
            </span>
          )}
        </div>
      )}

      {hasChildren && isExpanded && (
        <>
          {node.children.map((childNode) => {
            return <SidebarItem key={childNode.id} node={childNode} depth={depth + 1} />;
          })}
        </>
      )}

      {newFolder !== null && (
        <div
          style={{ paddingLeft: childIndent + 24 }}
          className="flex h-9 items-center gap-1.5 pr-1.5"
        >
          <Folder size={15} className="text-muted shrink-0" />
          <input
            autoFocus
            value={newFolder}
            onChange={(e) => setNewFolder(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === KEY_ENTER) {
                commitNewFolder();
              }

              if (e.key === KEY_ESCAPE) {
                setNewFolder(null);
              }
            }}
            onBlur={commitNewFolder}
            placeholder="Folder name"
            className="bg-elevated text-ink h-7 w-full rounded-[7px] px-2 text-[13.5px] shadow-[0_0_0_1.5px_var(--color-accent)] outline-none"
          />
        </div>
      )}
    </>
  );
};

export default SidebarItem;
