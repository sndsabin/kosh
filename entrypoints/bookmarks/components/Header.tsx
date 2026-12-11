import {
  LayoutGrid,
  List,
  Moon,
  PanelLeft,
  Search,
  Sun,
  ChevronDown,
  ArrowDownWideNarrow,
} from "lucide-react";

import { useDashboardStore } from "../store/dashboardStore";

import { formatTitle } from "@/lib/formatter";

import IconButton from "./IconButton";

import {
  THEME_MODE_DARK,
  VIEW_MODE_GRID,
  VIEW_MODE_LIST,
  SORT_MODE_OLDEST,
  SORT_MODE_RECENT,
  SORT_MODE_ALPHABETIC,
} from "@/constants";

import type { SortMode, Theme } from "@/types";

interface Props {
  theme: Theme;
  onToggleTheme: () => void;
}

const Header = ({ theme, onToggleTheme }: Props) => {
  const query = useDashboardStore((state) => state.query);
  const setQuery = useDashboardStore((state) => state.setQuery);
  const sortMode = useDashboardStore((state) => state.sortMode);
  const setSortMode = useDashboardStore((state) => state.setSortMode);
  const viewMode = useDashboardStore((state) => state.viewMode);
  const setViewMode = useDashboardStore((state) => state.setViewMode);
  const selectedFolderName = useDashboardStore((state) => state.selectedFolder.name);
  const isSidebarOpen = useDashboardStore((state) => state.isSidebarOpen);
  const toggleSidebar = useDashboardStore((state) => state.toggleSidebar);

  const title = formatTitle(selectedFolderName);

  const segmentedButtonClass = (isActive: boolean) =>
    `flex w-[30px] items-center justify-center rounded-[7px] ${isActive ? "bg-hover text-ink shadow-[inset_0_0_0_1px_var(--line)]" : "text-muted hover:text-ink"}`;

  return (
    <header className="flex flex-wrap items-center gap-2.5">
      <IconButton
        onClick={toggleSidebar}
        className="h-9 w-9"
        title={isSidebarOpen ? "Close sidebar" : "Open sidebar"}
      >
        <PanelLeft size={18} />
      </IconButton>

      <div className="ml-1 flex min-w-[140px] flex-1 basis-0 items-baseline gap-1.5">
        <h1 className="truncate text-xl font-semibold tracking-tight" title={title}>
          {title}
        </h1>
      </div>

      <label className="control relative flex w-[340px] max-w-full items-center pr-3 pl-9">
        <Search size={15} className="text-muted pointer-events-none absolute left-3" />
        <input
          type="text"
          value={query ?? ""}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search bookmarks"
          className="placeholder:text-muted min-w-0 flex-1 bg-transparent text-[13.5px] outline-none"
        />
      </label>

      <div className="relative">
        <ArrowDownWideNarrow
          size={14}
          className="text-muted pointer-events-none absolute top-1/2 left-3 -translate-y-1/2"
        />
        <select
          id="sort-order"
          value={sortMode}
          onChange={(e) => {
            setSortMode(e.target.value as SortMode);
          }}
          className="control cursor-pointer appearance-none py-0 pr-8 pl-8 text-[13.5px] outline-none"
        >
          <option value={SORT_MODE_RECENT}>Recent</option>
          <option value={SORT_MODE_OLDEST}>Oldest</option>
          <option value={SORT_MODE_ALPHABETIC}>A–Z</option>
        </select>

        <ChevronDown
          size={13}
          className="text-muted pointer-events-none absolute top-1/2 right-3 -translate-y-1/2"
        />
      </div>

      <div role="group" aria-label="View" className="control flex gap-0.5 p-[3px]">
        <button
          type="button"
          onClick={() => setViewMode(VIEW_MODE_LIST)}
          aria-label="List view"
          className={segmentedButtonClass(viewMode === VIEW_MODE_LIST)}
        >
          <List size={15} />
        </button>
        <button
          type="button"
          onClick={() => setViewMode(VIEW_MODE_GRID)}
          aria-label="Grid view"
          className={segmentedButtonClass(viewMode === VIEW_MODE_GRID)}
        >
          <LayoutGrid size={15} />
        </button>
      </div>

      <button
        onClick={onToggleTheme}
        aria-label={theme === THEME_MODE_DARK ? "Switch to light mode" : "Switch to dark mode"}
        className="control text-ink-2 hover:text-ink flex w-9 items-center justify-center"
      >
        {theme === THEME_MODE_DARK ? <Sun size={16} /> : <Moon size={16} />}
      </button>
    </header>
  );
};

export default Header;
