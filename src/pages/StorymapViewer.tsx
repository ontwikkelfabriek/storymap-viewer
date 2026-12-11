import { useEffect, useMemo, useState } from "react";
import {
  ChevronRight,
  ChevronDown,
  ChevronLeft,
  Moon,
  Sun,
  ArrowLeft,
} from "lucide-react";
import logo from "../assets/logo.png";
import logoDark from "../assets/logo_dark.png";
import { MENU_CONFIGS, type MenuItem, type MenuSection } from "../data/menus";

const DEFAULT_MENU_ID = "urban-rural-gradient";

// Read which menu to show from the URL path segment after the app's base path.
// e.g. "<base>/default" or "<base>/alternate". Falls back to "default".
function getMenuIdFromPath(): string {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, "");
  let path = window.location.pathname;
  if (base && path.startsWith(base)) path = path.slice(base.length);
  const segment = path.split("/").filter(Boolean)[0] ?? "";
  return segment in MENU_CONFIGS ? segment : DEFAULT_MENU_ID;
}

function MenuContent({
  menu,
  currentUrl,
  openSections,
  toggleSection,
  navigateToStory,
}: {
  menu: MenuSection[];
  currentUrl: string;
  openSections: Record<string, boolean>;
  toggleSection: (label: string) => void;
  navigateToStory: (url: string | undefined) => void;
}) {
  return (
    <>
      {menu.map((section) => (
        <div
          key={section.label}
          className="border-b border-gray-100 dark:border-gray-700 last:border-0"
        >
          <span className="block px-4 pt-3 text-xs font-normal text-gray-500 dark:text-gray-400 uppercase tracking-wide select-none">
            {section.category}
          </span>
          <button
            onClick={() => toggleSection(section.label)}
            className="flex items-center justify-between w-full px-4 py-2 text-sm font-semibold text-gray-800 dark:text-gray-100 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          >
            <span className="text-left">{section.label}</span>
            {openSections[section.label] ? (
              <ChevronDown
                size={14}
                className="text-gray-500 dark:text-gray-400"
              />
            ) : (
              <ChevronRight
                size={14}
                className="text-gray-500 dark:text-gray-400"
              />
            )}
          </button>
          {openSections[section.label] && (
            <ul className="pb-2">
              {section.items.map((item) => (
                <li key={item.label}>
                  <button
                    onClick={() => navigateToStory(item.url)}
                    className={`w-full text-left pl-6 pr-4 py-2 text-xs transition-colors ${
                      item.url && currentUrl === item.url
                        ? "bg-blue-600 text-white font-semibold"
                        : item.url
                          ? "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer"
                          : "text-gray-400 dark:text-gray-600 cursor-default"
                    }`}
                    disabled={!item.url}
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </>
  );
}

export default function StorymapViewer() {
  const [menuId, setMenuId] = useState<string>(() => getMenuIdFromPath());

  // Listen for back/forward navigation so the menu re-syncs with the URL.
  useEffect(() => {
    const onPop = () => setMenuId(getMenuIdFromPath());
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const menu = useMemo(
    () => MENU_CONFIGS[menuId] ?? MENU_CONFIGS[DEFAULT_MENU_ID] ?? [],
    [menuId],
  );

  const storyItems = useMemo(
    () =>
      menu
        .flatMap((section) => section.items)
        .filter((item): item is Required<MenuItem> => Boolean(item.url)),
    [menu],
  );

  const [currentIndex, setCurrentIndex] = useState(0);
  const [menuOpen, setMenuOpen] = useState(() => window.innerWidth >= 768);
  const [dark, setDark] = useState(true);
  const [openSections, setOpenSections] = useState<Record<string, boolean>>(
    () => Object.fromEntries(menu.map((s) => [s.label, true])),
  );

  // Reset when menu changes (e.g. user navigates to a different config).
  useEffect(() => {
    setCurrentIndex(0);
    setOpenSections(Object.fromEntries(menu.map((s) => [s.label, true])));
  }, [menu]);

  const currentStory = storyItems[currentIndex];

  function goNext() {
    setCurrentIndex((i) => Math.min(i + 1, storyItems.length - 1));
  }

  function goPrev() {
    setCurrentIndex((i) => Math.max(i - 1, 0));
  }

  function navigateToStory(url: string | undefined) {
    if (!url) return;
    const idx = storyItems.findIndex((s) => s.url === url);
    if (idx !== -1) {
      setCurrentIndex(idx);
      if (window.innerWidth < 768) setMenuOpen(false);
    }
  }

  function toggleSection(label: string) {
    setOpenSections((prev) => ({ ...prev, [label]: !prev[label] }));
  }

  if (!currentStory) {
    return (
      <div className="flex items-center justify-center w-full h-full text-gray-500">
        No stories available for menu "{menuId}".
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col w-full h-full overflow-hidden${dark ? " dark" : ""}`}
    >
      {/* ── Header (always visible) ── */}
      <header className="relative flex items-center h-12 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 shadow-sm px-3 flex-shrink-0 z-20">
        <a
          href="https://waddenland-2-rug.hub.arcgis.com/pages/storymaps"
          className="flex items-center justify-center w-9 h-9 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors mr-1"
          aria-label="Back to landing page"
        >
          <ArrowLeft size={18} className="text-gray-700 dark:text-gray-300" />
        </a>

        <a
          href="https://waddenland-2-rug.hub.arcgis.com/pages/storymaps"
          rel="noopener noreferrer"
        >
          <img
            src={dark ? logoDark : logo}
            alt="WADcouple logo"
            className="h-8 object-contain cursor-pointer"
          />
        </a>

        <div className="ml-auto" />

        <button
          onClick={() => setMenuOpen((o) => !o)}
          className="flex flex-col justify-center items-center w-9 h-9 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 gap-1.5 px-2 transition-colors"
          aria-label="Toggle menu"
        >
          <span className="block w-full h-0.5 bg-gray-700 dark:bg-gray-300 rounded" />
          <span className="block w-full h-0.5 bg-gray-700 dark:bg-gray-300 rounded" />
          <span className="block w-full h-0.5 bg-gray-700 dark:bg-gray-300 rounded" />
        </button>
      </header>

      {/* ── Subheader: current story title ── */}
      <div className="flex items-center justify-center h-7 px-4 bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex-shrink-0 z-10">
        <span className="text-xs text-gray-600 dark:text-gray-300 truncate">
          {currentStory.label}
        </span>
      </div>

      {/* ── Body: sidebar + iframe ── */}
      <div className="relative flex flex-1 overflow-hidden">
        {/* Mobile backdrop */}
        {menuOpen && (
          <div
            className="md:hidden fixed inset-0 z-20"
            onClick={() => setMenuOpen(false)}
          />
        )}

        {/* Iframe area */}
        <div className="relative flex-1 overflow-hidden">
          <iframe
            src={currentStory.url}
            className="absolute inset-0 w-full h-full border-0"
            title={currentStory.label}
            allow="fullscreen; autoplay"
          />

          {/* Bottom navigation overlaid on the iframe */}
          <div className="absolute bottom-7 left-1/2 -translate-x-1/2 z-10 flex items-center gap-4">
            <button
              onClick={goPrev}
              disabled={currentIndex === 0}
              className="flex items-center gap-2 px-5 py-3 bg-white/90 dark:bg-gray-800/90 border border-gray-200 dark:border-gray-600 rounded-full shadow-md font-semibold text-sm text-gray-700 dark:text-gray-200 hover:bg-white dark:hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              <ChevronLeft size={16} />
              Vorige
            </button>

            <div className="flex gap-1.5">
              {storyItems.map((story, i) => (
                <button
                  key={story.url}
                  onClick={() => setCurrentIndex(i)}
                  className={`w-2 h-2 rounded-full transition-all ${
                    i === currentIndex
                      ? "bg-gray-700 dark:bg-gray-200 w-4"
                      : "bg-gray-400 dark:bg-gray-500"
                  }`}
                  aria-label={`Go to ${story.label}`}
                />
              ))}
            </div>

            <button
              onClick={goNext}
              disabled={currentIndex === storyItems.length - 1}
              style={{
                backgroundColor: "#3b82f6",
                borderColor: "#2563eb",
                color: "white",
              }}
              className="flex items-center gap-2 px-5 py-3 border rounded-full shadow-md font-semibold text-sm hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              Volgende
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {/* Sidebar: overlays on mobile, pushes on desktop */}
        <aside
          className={`absolute inset-y-0 right-0 z-30 md:relative md:z-auto flex flex-col bg-white dark:bg-gray-900 border-l border-gray-200 dark:border-gray-700 flex-shrink-0 overflow-y-auto transition-all duration-300 ease-in-out
            scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600 scrollbar-track-transparent
            [&::-webkit-scrollbar]:w-1.5
            [&::-webkit-scrollbar-thumb]:bg-gray-300
            dark:[&::-webkit-scrollbar-thumb]:bg-gray-600
            [&::-webkit-scrollbar-thumb]:rounded-full
            [&::-webkit-scrollbar-track]:bg-transparent
            ${menuOpen ? "w-56" : "w-0 border-l-0 overflow-hidden"}
            overflow-x-hidden`}
        >
          <div className="w-56">
            <MenuContent
              menu={menu}
              currentUrl={currentStory.url}
              openSections={openSections}
              toggleSection={toggleSection}
              navigateToStory={navigateToStory}
            />
          </div>
        </aside>
      </div>
    </div>
  );
}
