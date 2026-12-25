// App shell: responsive navigation, footer, route outlet, and progress tracking.
import * as React from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { TooltipProvider } from "./ui/overlays";
import { markVisited } from "../lib/progress";
import { cn } from "../lib/cn";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/books", label: "Books" },
  { to: "/tutorials", label: "Tutorials" },
  { to: "/training", label: "Training Kit" },
  { to: "/app", label: "Live App" },
  { to: "/game", label: "3D Game" },
  { to: "/library", label: "Library" },
  { to: "/progress", label: "Progress" },
  { to: "/worksheets", label: "Worksheets" },
];

export function Layout() {
  const [open, setOpen] = React.useState(false);
  const location = useLocation();
  React.useEffect(() => {
    markVisited(location.pathname);
    setOpen(false);
  }, [location.pathname]);

  return (
    <TooltipProvider>
      <div className="flex min-h-screen flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-2">
          Skip to content
        </a>
        <header className="no-print sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
            <NavLink to="/" className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-500 font-display text-lg font-bold text-white">T</span>
              <span className="font-display text-lg font-bold text-brand-700">
                TTX Forge Academy
                <span className="ml-2 rounded-full bg-flame-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-flame-600">
                  Draft Edition
                </span>
              </span>
            </NavLink>
            <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
              {NAV.map((n) => (
                <NavLink
                  key={n.to}
                  to={n.to}
                  end={n.to === "/"}
                  className={({ isActive }) =>
                    cn(
                      "rounded-lg px-3 py-2 text-sm font-semibold",
                      isActive ? "bg-brand-500 text-white" : "text-ink-soft hover:bg-brand-50 hover:text-brand-700",
                    )
                  }
                >
                  {n.label}
                </NavLink>
              ))}
            </nav>
            <button
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold lg:hidden"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-label="Toggle navigation"
            >
              ☰ Menu
            </button>
          </div>
          {open && (
            <nav className="border-t border-slate-200 bg-white px-4 py-2 lg:hidden" aria-label="Mobile">
              <div className="grid grid-cols-2 gap-1 sm:grid-cols-3">
                {NAV.map((n) => (
                  <NavLink
                    key={n.to}
                    to={n.to}
                    end={n.to === "/"}
                    className={({ isActive }) =>
                      cn(
                        "rounded-lg px-3 py-2 text-sm font-semibold",
                        isActive ? "bg-brand-500 text-white" : "text-ink-soft hover:bg-brand-50",
                      )
                    }
                  >
                    {n.label}
                  </NavLink>
                ))}
              </div>
            </nav>
          )}
        </header>
        <main id="main" className="mx-auto w-full max-w-7xl flex-1 px-4 py-6">
          <Outlet />
        </main>
        <footer className="no-print border-t border-slate-200 bg-white">
          <div className="mx-auto max-w-7xl px-4 py-6 text-xs text-ink-soft">
            <p className="font-semibold text-ink">TTX Forge Academy — an open ecosystem for cyber tabletop excellence.</p>
            <p className="mt-1">
              Text and figures CC BY-SA 4.0 · Code MIT · FOSS-only build (React, Vite, Tailwind, Radix, three.js — see THIRD_PARTY_NOTICES.md).
              All case-study material (Merlion Pay Pte. Ltd.) is illustrative sample data; nothing here is legal or regulatory advice.
              Your progress and library never leave this browser.
            </p>
          </div>
        </footer>
      </div>
    </TooltipProvider>
  );
}
