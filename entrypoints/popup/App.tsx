import { useState, useEffect, useMemo } from "react";
import { ExternalLink, Search } from "lucide-react";

import useTheme from "@/hooks/useTheme";

import { getAppName } from "@/lib/info";
import { getBookmarks } from "@/lib/bookmark";
import { getHostName, openDashboard, openUrl } from "@/lib/url";

import logo from "@/assets/logo.svg";
import Favicon from "@/components/Favicon";
import ErrorAlert from "@/components/ErrorAlert";

import type { Bookmark } from "@/types";

const MAX_RESULTS = 10;

const App = () => {
  useTheme();

  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);

  useEffect(() => {
    getBookmarks()
      .then((bookmarks) => {
        const sortedBookmarks = [...bookmarks.bookmarks].sort((a, b) => b.createdAt - a.createdAt);
        setBookmarks(sortedBookmarks);
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "failed to load bookmarks");
      });
  }, []);

  const filteredBookmarks = useMemo(() => {
    const trimmedQuery = query.trim().toLowerCase();

    if (!trimmedQuery) {
      return bookmarks.slice(0, MAX_RESULTS);
    }

    const result = bookmarks.filter((bookmark) => {
      return (
        bookmark.title.toLowerCase().includes(trimmedQuery) ||
        bookmark.url.toLowerCase().includes(trimmedQuery)
      );
    });

    return result.slice(0, MAX_RESULTS);
  }, [query, bookmarks]);

  return (
    <div className="bg-surface text-ink flex h-[480px] w-[360px] flex-col overflow-hidden">
      <header className="flex items-center gap-2.5 px-3.5 pt-3.5 pb-3">
        <img src={logo} alt="logo" className="h-6 w-6" />
        <span className="mr-auto truncate text-sm font-semibold tracking-tight">
          {getAppName()}
        </span>

        <button
          onClick={() => openDashboard()}
          className="control flex h-7 shrink-0 items-center gap-1.5 px-2.5 text-xs font-medium"
        >
          Dashboard
          <ExternalLink size={12} />
        </button>
      </header>

      {error && <ErrorAlert message={error} className="mx-3 mb-2" />}

      <label className="control relative mx-3 mb-2 flex h-[38px] shrink-0 items-center pr-3 pl-9">
        <Search size={15} className="text-muted pointer-events-none absolute left-3" />
        <input
          autoFocus
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search bookmarks"
          className="placeholder:text-muted min-w-0 flex-1 bg-transparent text-[13.5px] outline-none"
        />
      </label>

      <div className="flex scrollbar-thin flex-col gap-px overflow-y-auto px-1.5 pb-2">
        {bookmarks.length === 0 ? (
          <p className="text-muted mt-10 text-center text-xs">No bookmarks found.</p>
        ) : (
          filteredBookmarks.map((bookmark) => (
            <button
              key={bookmark.id}
              title={bookmark.title}
              onClick={() => openUrl(bookmark.url)}
              className="hover:bg-hover flex w-full items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-left"
            >
              <Favicon url={bookmark.url} folderId={bookmark.folderId} size={22} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-medium">{bookmark.title}</span>
                <span className="text-muted block truncate text-[11.5px]">
                  {getHostName(bookmark.url)}
                </span>
              </span>
            </button>
          ))
        )}
      </div>
    </div>
  );
};

export default App;
