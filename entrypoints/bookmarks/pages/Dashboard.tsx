import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

import { useBookmarkStore } from "../store/bookmarkStore";
import { useDashboardStore } from "../store/dashboardStore";

import { getAppName } from "@/lib/info";

import useBanner from "@/entrypoints/bookmarks/hooks/useBanner";
import useMediaQuery from "@/entrypoints/bookmarks/hooks/useMediaQuery";

import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import ErrorAlert from "@/components/ErrorAlert";
import BookmarkLayout from "../components/BookmarkLayout";

import type { Theme } from "@/types";
import { SUPPORT_URL } from "@/constants";

interface Props {
  theme: Theme;
  onToggleTheme: () => void;
}

const SIDEBAR_BREAKPOINT = 1024;

const Dashboard = ({ theme, onToggleTheme }: Props) => {
  const location = useLocation();
  const { showBanner } = useBanner();
  const isWideEnough = useMediaQuery(`(min-width: ${SIDEBAR_BREAKPOINT}px)`);

  const [isLoading, setIsLoading] = useState(true);

  const error = useDashboardStore((state) => state.error);
  const setError = useDashboardStore((state) => state.setError);
  const setIsSidebarOpen = useDashboardStore((state) => state.setIsSidebarOpen);
  const intializeLayoutViewMode = useDashboardStore((state) => state.initializeViewMode);

  const initializeBookmarks = useBookmarkStore((state) => state.initalize);

  useEffect(() => {
    setIsLoading(true);
    intializeLayoutViewMode();
    initializeBookmarks()
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "failed to load bookmarks");
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  useEffect(() => {
    setError(null);
  }, [location.key]);

  useEffect(() => {
    setIsSidebarOpen(isWideEnough);
  }, [isWideEnough]);

  return (
    <div className="relative flex h-screen w-full overflow-hidden">
      <Sidebar title={getAppName()!} />

      <main className="flex min-w-0 flex-1 scrollbar-thin flex-col gap-6 overflow-y-auto px-5 pt-6 pb-7 md:px-9">
        <Header theme={theme} onToggleTheme={onToggleTheme} />

        {error && <ErrorAlert message={error} onDismiss={() => setError(null)} />}

        {showBanner && (
          <p className="text-muted -my-2.5 text-center text-xs">
            If you find this extension useful, please consider{" "}
            <a
              href={SUPPORT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-ink-2 decoration-ink-2/40 underline underline-offset-2 hover:decoration-current"
            >
              supporting it
            </a>
            .
          </p>
        )}

        {isLoading ? (
          <div className="text-muted flex flex-1 items-center justify-center py-24 text-sm">
            Loading bookmarks…
          </div>
        ) : (
          <BookmarkLayout />
        )}
      </main>
    </div>
  );
};

export default Dashboard;
