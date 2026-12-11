import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Download, Loader2, Moon, Sun, Upload } from "lucide-react";

import useBanner from "@/entrypoints/bookmarks/hooks/useBanner";
import { refreshBookmarkData, useBookmarkStore } from "../store/bookmarkStore";

import { importBookmarks } from "@/lib/import";
import { exportBookmarks } from "@/lib/export";

import Switch from "../components/Switch";
import ErrorAlert from "@/components/ErrorAlert";
import SettingItem from "../components/SettingItem";

import { THEME_MODE_DARK, THEME_MODE_LIGHT } from "@/constants";

import type { Theme } from "@/types";

interface Props {
  theme: Theme;
  onToggleTheme: () => void;
}

const Settings = ({ theme, onToggleTheme }: Props) => {
  const navigate = useNavigate();
  const { showBanner, toggleBanner } = useBanner();
  const [error, setError] = useState<string | null>(null);

  const isImporting = useBookmarkStore((store) => store.isImporting);
  const setIsImporting = useBookmarkStore((store) => store.setIsImporting);

  const segmentedButtonClass = (isActive: boolean) =>
    `flex h-7 items-center gap-1.5 rounded-[7px] px-2.5 text-[12.5px] ${
      isActive
        ? "bg-hover text-ink shadow-[inset_0_0_0_1px_var(--line)]"
        : "text-muted hover:text-ink"
    }`;

  return (
    <div className="h-screen scrollbar-thin overflow-y-auto">
      <div className="mx-auto flex max-w-xl flex-col gap-7 px-6 py-8">
        <Link
          to="/"
          className="text-muted hover:text-ink flex w-fit items-center gap-2 text-[13px]"
        >
          <ArrowLeft size={16} />
          Back to dashboard
        </Link>

        <h1 className="text-[22px] font-semibold tracking-tight">Settings</h1>

        {error && <ErrorAlert message={error} onDismiss={() => setError(null)} />}

        <div className="flex flex-col">
          <SettingItem title="Appearance" description="Switch between light and dark mode.">
            <div role="group" aria-label="Theme" className="control flex h-auto gap-0.5 p-[3px]">
              <button
                type="button"
                onClick={() => theme !== THEME_MODE_LIGHT && onToggleTheme()}
                className={segmentedButtonClass(theme === THEME_MODE_LIGHT)}
              >
                <Sun size={13} /> Light
              </button>

              <button
                type="button"
                onClick={() => theme !== THEME_MODE_DARK && onToggleTheme()}
                className={segmentedButtonClass(theme === THEME_MODE_DARK)}
              >
                <Moon size={13} /> Dark
              </button>
            </div>
          </SettingItem>

          <SettingItem title="Show support banner" description="Switch to hide the support banner.">
            <Switch checked={showBanner} onChange={toggleBanner} label="Show support banner." />
          </SettingItem>

          <SettingItem
            title="Export bookmarks"
            description={`Download all bookmarks as an .html file.`}
          >
            <button
              type="button"
              onClick={() => {
                exportBookmarks().catch((err: unknown) => {
                  setError(err instanceof Error ? err.message : String(err));
                });
              }}
              className="control flex items-center gap-2 px-3 text-[13px]"
            >
              <Download size={15} />
              Export
            </button>
          </SettingItem>

          <SettingItem title="Import bookmarks" description={`Import bookmarks (.html supported)`}>
            <label
              className={`control relative flex items-center gap-2 px-3 text-[13px] ${isImporting ? "opacity-60" : "cursor-pointer"}`}
            >
              {isImporting ? (
                <>
                  <Loader2 size={15} className="animate-spin" /> Importing
                </>
              ) : (
                <>
                  <Upload size={15} /> Import
                </>
              )}
              <input
                type="file"
                accept=".html,text/html"
                disabled={isImporting}
                className="absolute inset-0 cursor-pointer opacity-0"
                onChange={(e) => {
                  const file = e.target.files?.[0];

                  if (!file) {
                    return;
                  }

                  setIsImporting(true);

                  importBookmarks(file)
                    .then(() => {
                      navigate("/");
                    })
                    .catch((err: unknown) => {
                      setError(err instanceof Error ? err.message : String(err));
                    })
                    .finally(() => {
                      // sync as we have turned off listener while import
                      refreshBookmarkData();
                      setIsImporting(false);
                    });
                }}
              />
            </label>
          </SettingItem>
        </div>
      </div>
    </div>
  );
};

export default Settings;
