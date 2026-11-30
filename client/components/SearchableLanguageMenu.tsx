import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Globe, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  CAREERMAP_LANGUAGES,
  getLanguageOption,
} from "@/lib/languages-catalog";

interface SearchableLanguageMenuProps {
  currentLanguage: string;
  onSelectLanguage: (code: string) => void;
  compact?: boolean;
}

export default function SearchableLanguageMenu({
  currentLanguage,
  onSelectLanguage,
  compact = false,
}: SearchableLanguageMenuProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const selected = getLanguageOption(currentLanguage);

  const filteredLanguages = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CAREERMAP_LANGUAGES;
    return CAREERMAP_LANGUAGES.filter(
      (lang) =>
        lang.englishName.toLowerCase().includes(q) ||
        lang.nativeName.toLowerCase().includes(q) ||
        lang.shortLabel.toLowerCase().includes(q) ||
        lang.code.toLowerCase().includes(q)
    );
  }, [query]);

  useEffect(() => {
    if (!open) return;

    const handleOutside = (event: MouseEvent | TouchEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleScroll = (event: Event) => {
      // Keep open when scrolling inside the dropdown list itself
      if (
        listRef.current &&
        event.target instanceof Node &&
        listRef.current.contains(event.target)
      ) {
        return;
      }
      setOpen(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside, { passive: true });
    window.addEventListener("scroll", handleScroll, { capture: true, passive: true });
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
      window.removeEventListener("scroll", handleScroll, { capture: true });
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const handleToggle = () => {
    setOpen((prev) => {
      const next = !prev;
      if (next) {
        setTimeout(() => inputRef.current?.focus(), 20);
      }
      return next;
    });
  };

  return (
    <div ref={containerRef} className="relative">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={handleToggle}
        className={
          compact
            ? "h-8 sm:h-9 px-2 gap-1 text-xs font-semibold"
            : "gap-1.5 px-2.5 text-xs font-semibold"
        }
        title="Change language"
        aria-label="Change language"
        aria-expanded={open}
      >
        <Globe className="h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400" />
        <span className="truncate max-w-[68px]">
          {compact ? (selected.code === "en" ? "EN" : selected.shortLabel) : selected.shortLabel}
        </span>
        {!compact && <ChevronDown className="h-3 w-3 opacity-60 shrink-0" />}
      </Button>

      {open && (
        <div
          className="fixed sm:absolute right-2 sm:right-0 top-14 sm:top-full sm:mt-1.5 z-[80] w-[calc(100vw-1rem)] max-w-[290px] sm:w-72 rounded-xl border border-border bg-popover text-popover-foreground shadow-2xl overflow-hidden"
          role="dialog"
          aria-label="Select Language"
        >
          <div className="p-2 border-b border-border bg-muted/30">
            <div className="relative flex items-center">
              <Search className="absolute left-2.5 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search 39 languages..."
                className="w-full h-8 pl-8 pr-8 text-xs rounded-lg border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {query && (
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    setQuery("");
                    inputRef.current?.focus();
                  }}
                  aria-label="Clear language search"
                  className="absolute right-2 p-1 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          <div
            ref={listRef}
            className="max-h-72 overflow-y-auto overscroll-contain p-1 divide-y divide-border/30"
          >
            {filteredLanguages.length === 0 ? (
              <div className="py-6 px-3 text-center text-xs text-muted-foreground">
                No language matches "{query}"
              </div>
            ) : (
              filteredLanguages.map((lang) => {
                const active = lang.code === selected.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => {
                      onSelectLanguage(lang.code);
                      setOpen(false);
                      setQuery("");
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-left text-xs transition-colors ${
                      active
                        ? "bg-blue-600/10 text-blue-700 dark:text-blue-300 font-semibold"
                        : "hover:bg-muted/70 text-foreground"
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span className="text-base leading-none shrink-0">
                        {lang.flag}
                      </span>
                      <span className="truncate font-medium">
                        {lang.englishName}
                      </span>
                      {lang.nativeName !== lang.englishName && (
                        <span className="truncate text-[11px] text-muted-foreground">
                          ({lang.nativeName})
                        </span>
                      )}
                    </span>
                    {active && (
                      <Check className="h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400" />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
