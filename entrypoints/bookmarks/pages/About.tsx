import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import logo from "@/assets/logo.svg";
import { getAppName, getAppVersion } from "@/lib/info";

const About = () => {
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

        <div className="flex items-center gap-4">
          <span className="bg-surface flex h-16 w-16 items-center justify-center rounded-[18px] shadow-[inset_0_0_0_1px_var(--line)]">
            <img src={logo} alt="logo" className="h-10 w-10" />
          </span>
          <div>
            <h1 className="text-xl font-semibold tracking-tight">{getAppName()}</h1>
            <p className="text-muted mt-0.5 text-[13px]">v{getAppVersion()}</p>
          </div>
        </div>

        <p className="text-ink-2 text-sm leading-relaxed">
          A minimal bookmark manager to save, organize, tag, and quickly find your favorite web
          pages.
        </p>

        <div className="text-muted pt-4 text-[13px] shadow-[inset_0_1px_0_var(--line)]">
          <p className="text-ink font-medium">© sndsabin </p>
        </div>
      </div>
    </div>
  );
};

export default About;
