import { useEffect, useMemo, useState } from "react";
import { Bookmark as BookmarkIcon } from "lucide-react";

import { useBookmarkStore } from "../store/bookmarkStore";
import { useDashboardStore } from "../store/dashboardStore";

import { findDuplicates, getBookmarksByFolder } from "@/lib/bookmark";

import Pagination from "./Pagination";
import SelectionBar from "./SelectionBar";
import BookmarkCard from "./BookmarkCard";
import BookmarkListItem from "./BookmarkListItem";

import {
  ALL_BOOKMARKS_FOLDER,
  DUPLICATES_FOLDER,
  SORT_MODE_ALPHABETIC,
  SORT_MODE_OLDEST,
  SORT_MODE_RECENT,
  VIEW_MODE_LIST,
} from "@/constants";

import useDeleteBookmarks from "../hooks/useDeleteBookmarks";

const PAGE_SIZE = 24;

const BookmarkLayout = () => {
  const [page, setPage] = useState(1);
  const [selectedBookmarkIds, setSelectedBookmarkIds] = useState(new Set<string>());

  const query = useDashboardStore((state) => state.query);
  const sortMode = useDashboardStore((state) => state.sortMode);
  const viewMode = useDashboardStore((state) => state.viewMode);
  const selectedFolder = useDashboardStore((state) => state.selectedFolder);

  const bookmarksData = useBookmarkStore((state) => state.bookmarks);
  const foldersPath = useBookmarkStore((state) => state.foldersPath);

  const deleteWithConfirm = useDeleteBookmarks();

  const duplicates = useMemo(() => {
    return findDuplicates(bookmarksData);
  }, [bookmarksData]);

  const duplicatesIds = useMemo(() => {
    return new Set(duplicates.map((duplicate) => duplicate.id));
  }, [duplicates]);

  const bookmarksByFolder = useMemo(() => {
    return getBookmarksByFolder(bookmarksData);
  }, [bookmarksData]);

  const filtered = useMemo(() => {
    let bookmarks = bookmarksData;

    // select folders
    if (selectedFolder.id === DUPLICATES_FOLDER) {
      bookmarks = duplicates;
    } else if (selectedFolder.id !== ALL_BOOKMARKS_FOLDER) {
      bookmarks = bookmarksByFolder.get(selectedFolder.id) ?? [];
    }

    // search
    const trimmedQuery = query?.trim().toLocaleLowerCase();

    if (trimmedQuery) {
      bookmarks = bookmarks.filter((bookmark) => {
        return (
          bookmark.title.toLowerCase().includes(trimmedQuery) ||
          bookmark.url.toLowerCase().includes(trimmedQuery)
        );
      });
    }

    // sort
    switch (sortMode) {
      case SORT_MODE_RECENT:
        return [...bookmarks].sort((a, b) => b.createdAt - a.createdAt);
      case SORT_MODE_OLDEST:
        return [...bookmarks].sort((a, b) => a.createdAt - b.createdAt);
      case SORT_MODE_ALPHABETIC:
        return [...bookmarks].sort((a, b) => a.title.localeCompare(b.title));
      default:
        return bookmarks;
    }
  }, [duplicates, bookmarksByFolder, selectedFolder, query, sortMode]);

  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));

  const allSelected = useMemo(() => {
    return paged.length > 0 && paged.every((item) => selectedBookmarkIds.has(item.id));
  }, [paged, selectedBookmarkIds]);

  const toggleSelectAll = () => {
    if (selectedBookmarkIds.size) {
      setSelectedBookmarkIds(new Set());
    } else {
      setSelectedBookmarkIds(new Set(paged.map((item) => item.id)));
    }
  };

  const handleToggleSelect = (id: string) => {
    setSelectedBookmarkIds((prev) => {
      const selectedBookmarkIds = new Set(prev);

      if (selectedBookmarkIds.has(id)) {
        selectedBookmarkIds.delete(id);
      } else {
        selectedBookmarkIds.add(id);
      }

      return selectedBookmarkIds;
    });
  };

  const handleDeleteSelected = async () => {
    const { deleted, failedIds } = await deleteWithConfirm([...selectedBookmarkIds]);

    if (deleted) {
      setSelectedBookmarkIds(new Set(failedIds));
    }
  };

  const clearSelection = () => {
    setSelectedBookmarkIds(new Set());
  };

  const handleDelete = async (id: string) => {
    const { deleted } = await deleteWithConfirm([id]);

    if (deleted) {
      setSelectedBookmarkIds((prev) => {
        const selectedBookmarkIds = new Set(prev);
        selectedBookmarkIds.delete(id);
        return selectedBookmarkIds;
      });
    }
  };

  const showFolderPath = [ALL_BOOKMARKS_FOLDER, DUPLICATES_FOLDER].includes(selectedFolder.id);

  useEffect(() => {
    setSelectedBookmarkIds(new Set()); // reset select bookmark ids
  }, [selectedFolder, query, sortMode, page]);

  useEffect(() => {
    setPage((current) => Math.min(current, pageCount));
  }, [pageCount]);

  if (paged.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 py-24 text-center">
        <span className="bg-accent/10 flex h-12 w-12 items-center justify-center rounded-full">
          <BookmarkIcon size={22} className="text-accent" strokeWidth={1.75} />
        </span>
        <p className="text-muted text-sm">No bookmars found.</p>
      </div>
    );
  }

  return (
    <>
      <SelectionBar
        visible={paged.length}
        selected={selectedBookmarkIds.size}
        allSelected={allSelected}
        onToggle={toggleSelectAll}
        onDelete={handleDeleteSelected}
        onClear={clearSelection}
      />

      {viewMode === VIEW_MODE_LIST ? (
        <>
          <div role="list" className="flex flex-col gap-0.5">
            {paged.map((bookmark) => (
              <BookmarkListItem
                key={bookmark.id}
                bookmark={bookmark}
                selected={selectedBookmarkIds.has(bookmark.id)}
                duplicate={duplicatesIds.has(bookmark.id)}
                folderPath={showFolderPath ? (foldersPath.get(bookmark.folderId) ?? null) : null}
                onToggleSelect={() => handleToggleSelect(bookmark.id)}
                onDelete={() => handleDelete(bookmark.id)}
              />
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-5 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 min-[120rem]:grid-cols-6">
            {paged.map((bookmark) => (
              <BookmarkCard
                key={bookmark.id}
                bookmark={bookmark}
                selected={selectedBookmarkIds.has(bookmark.id)}
                selectionActive={selectedBookmarkIds.size > 0}
                duplicate={duplicatesIds.has(bookmark.id)}
                folderPath={showFolderPath ? (foldersPath.get(bookmark.folderId) ?? null) : null}
                onToggleSelect={() => handleToggleSelect(bookmark.id)}
                onDelete={() => deleteWithConfirm([bookmark.id])}
              />
            ))}
          </div>
        </>
      )}

      <Pagination
        page={page}
        pageSize={PAGE_SIZE}
        total={filtered.length}
        onChange={(page) => {
          setPage(page);
          clearSelection();
        }}
      />
    </>
  );
};

export default BookmarkLayout;
