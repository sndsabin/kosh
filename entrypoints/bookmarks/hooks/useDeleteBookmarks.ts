import { createElement } from "react";

import { useBookmarkStore } from "../store/bookmarkStore";
import { useConfirmStore } from "../store/confirmStore";
import { useDashboardStore } from "../store/dashboardStore";

import { pluralize } from "@/lib/formatter";

import DeletePreview from "../components/DeletePreview";

const useDeleteBookmarks = () => {
  const setError = useDashboardStore((state) => state.setError);
  const bookmarks = useBookmarkStore((state) => state.bookmarks);
  const deleteBookmark = useBookmarkStore((state) => state.deleteBookmark);

  const confirmDelete = useConfirmStore((state) => state.confirm);

  return async (ids: string[]): Promise<{ deleted: boolean; failedIds: string[] }> => {
    if (ids.length === 0) {
      return {
        deleted: false,
        failedIds: [],
      };
    }

    const items = bookmarks.filter((bookmark) => ids.includes(bookmark.id));
    const count = items.length;

    const confirmed = await confirmDelete(
      count === 1
        ? {
            title: "Delete this bookmark?",
            body: `${items[0]?.title || ""} will be removed from your brower's bookmarks.`,
            actionLabel: `Delete`,
          }
        : {
            title: `Delete ${count} ${pluralize(count, "bookmark")}?`,
            body: "These will be removed from your browser's bookmarks.",
            actionLabel: `Delete ${count}`,
            detail: createElement(DeletePreview, { bookmarkItems: items }),
          },
    );

    if (!confirmed) {
      return {
        deleted: false,
        failedIds: [],
      };
    }

    const results = await Promise.allSettled(ids.map((id) => deleteBookmark(id)));

    const failedIds = results.flatMap((result, i) => {
      return result.status === "rejected" ? [ids[i]!] : [];
    });

    if (failedIds.length > 0) {
      setError(`${failedIds.length} bookmark(s) couldn't be deleted.`);
    }

    return {
      deleted: true,
      failedIds: failedIds,
    };
  };
};

export default useDeleteBookmarks;
