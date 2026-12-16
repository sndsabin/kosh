import { useEffect, useState } from "react";
import { useDashboardStore } from "../store/dashboardStore";

import type { Bookmark } from "@/types";
import { DRAG_TYPE_BOOKMARK, DRAGITEM_TYPE_BOOKMARK } from "@/constants";

const useBookmarkActions = (bookmark: Bookmark) => {
  const [copied, setCopied] = useState(false);

  const dragItem = useDashboardStore((state) => state.dragItem);
  const setDragItem = useDashboardStore((state) => state.setDragItem);
  const setError = useDashboardStore((state) => state.setError);

  useEffect(() => {
    if (!copied) {
      return;
    }

    // reset copy after 1.5 s
    const timer = setTimeout(() => setCopied(false), 1500);

    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(bookmark.url);
      setCopied(true);
    } catch (error: unknown) {
      setError("Something went wrong while copying");
    }
  };

  const onDragStart = (e: React.DragEvent<HTMLDivElement>) => {
    if (e.dataTransfer) {
      e.dataTransfer.setData(DRAG_TYPE_BOOKMARK, bookmark.id);
      e.dataTransfer.effectAllowed = "move";
    }

    setDragItem({
      type: DRAGITEM_TYPE_BOOKMARK,
      id: bookmark.id,
    });
  };

  const isDragging = dragItem?.type === DRAGITEM_TYPE_BOOKMARK && dragItem.id === bookmark.id;

  return {
    copied: copied,
    copy: copy,
    onDragStart: onDragStart,
    onDragEnd: () => setDragItem(null),
    isDragging: isDragging,
  };
};

export default useBookmarkActions;
