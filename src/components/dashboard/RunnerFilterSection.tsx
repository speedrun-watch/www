import { useState, useEffect, useRef, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { Loader2, Plus, X } from "lucide-react";
import api from "@/lib/api";
import type { SrcRunner } from "@/types/dashboard";

// Search-and-add control for runner routing. Self-contained: it searches
// speedrun.com users via the API, caches resolved names, and resolves names
// for already-stored ids (usernames aren't stored — only the immutable id).
export const RunnerFilterSection = ({
  runnerIds,
  onChange,
}: {
  runnerIds: string[];
  onChange: (ids: string[]) => void;
}) => {
  const [term, setTerm] = useState("");
  const [results, setResults] = useState<SrcRunner[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [names, setNames] = useState<Record<string, string>>({});
  const namesRef = useRef(names);
  namesRef.current = names;
  const containerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Resolve display names for ids we don't yet know (e.g. persisted on reload).
  const runnerKey = runnerIds.join("|");
  useEffect(() => {
    let alive = true;
    const missing = runnerIds.filter(id => !namesRef.current[id]);
    if (missing.length === 0) return;
    Promise.all(
      missing.map(id =>
        api
          .get(`/api/runners/${id}`)
          .then(res => [id, res.data.runner?.name || id] as [string, string])
          .catch(() => [id, id] as [string, string]),
      ),
    ).then(pairs => {
      if (alive) setNames(prev => ({ ...prev, ...Object.fromEntries(pairs) }));
    });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runnerKey]);

  // Debounced search against the SRC user lookup. `alive` guards against a
  // slow earlier request resolving after a newer one (stale results).
  useEffect(() => {
    const q = term.trim();
    if (!q) { setResults([]); setIsSearching(false); setSearchError(false); setHasSearched(false); return; }
    let alive = true;
    setIsSearching(true);
    setOpen(true);
    const t = setTimeout(() => {
      api
        .get(`/api/search/runners/${encodeURIComponent(q)}`)
        .then(res => { if (alive) { setResults(res.data.runners || []); setSearchError(false); } })
        .catch(() => { if (alive) { setResults([]); setSearchError(true); } })
        .finally(() => { if (alive) { setIsSearching(false); setHasSearched(true); } });
    }, 400);
    return () => { alive = false; clearTimeout(t); };
  }, [term]);

  // Dismiss the results dropdown on outside click.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  // Keyboard nav: reset the highlight when the result set changes, and keep the
  // active option scrolled into view as the user arrows through.
  useEffect(() => { setActiveIndex(-1); }, [results]);
  useEffect(() => {
    if (activeIndex < 0) return;
    listRef.current?.querySelector(`#runner-opt-${activeIndex}`)?.scrollIntoView?.({ block: "nearest" });
  }, [activeIndex]);

  const addRunner = (runner: SrcRunner) => {
    if (isSearching) return; // don't commit a stale result while a newer search is pending
    if (!runnerIds.includes(runner.id)) onChange([...runnerIds, runner.id]);
    setNames(prev => ({ ...prev, [runner.id]: runner.name }));
    setTerm("");
    setResults([]);
    setOpen(false);
  };
  const removeRunner = (id: string) => onChange(runnerIds.filter(x => x !== id));

  const onInputKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      setOpen(false);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActiveIndex(i => (results.length === 0 ? -1 : Math.min(i + 1, results.length - 1)));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex(i => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const pick =
        activeIndex >= 0 && activeIndex < results.length
          ? results[activeIndex]
          : results.find(r => !runnerIds.includes(r.id));
      if (pick && !runnerIds.includes(pick.id)) addRunner(pick);
    }
  };

  return (
    <div className="space-y-2" ref={containerRef}>
      {runnerIds.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {runnerIds.map(id => {
            const label = names[id] ?? "…";
            return (
              <span
                key={id}
                className="inline-flex items-center gap-1 rounded bg-discord-blurple/20 text-gray-200 text-xs pl-2 pr-1 py-1"
              >
                <span
                  className={`max-w-[12rem] truncate ${names[id] ? "" : "text-gray-400 italic"}`}
                  title={names[id] ?? undefined}
                >
                  {label}
                </span>
                <button
                  type="button"
                  onClick={() => removeRunner(id)}
                  className="p-1 -mr-0.5 text-gray-400 hover:text-red-400"
                  aria-label={`Remove ${label}`}
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            );
          })}
        </div>
      )}

      <div className="relative">
        <input
          type="text"
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          onKeyDown={onInputKeyDown}
          onFocus={() => { if (term.trim()) setOpen(true); }}
          role="combobox"
          aria-expanded={open && term.trim().length > 0}
          aria-controls="runner-listbox"
          aria-autocomplete="list"
          aria-activedescendant={activeIndex >= 0 ? `runner-opt-${activeIndex}` : undefined}
          aria-label="Search a speedrun.com username to add as a runner filter"
          placeholder="Search a speedrun.com username…"
          className="w-full rounded-md border border-gray-700 bg-discord-darker px-2.5 py-1.5 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:border-discord-blurple"
        />
        {open && term.trim() && (
          <div
            ref={listRef}
            id="runner-listbox"
            role="listbox"
            className="absolute z-10 mt-1 w-full rounded-md border border-gray-700 bg-discord-darker shadow-lg max-h-48 overflow-y-auto"
          >
            {isSearching && results.length === 0 ? (
              <div className="flex items-center gap-2 px-2.5 py-2 text-xs text-gray-400">
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Searching…
              </div>
            ) : searchError ? (
              <div className="px-2.5 py-2 text-xs text-red-400">Couldn't reach speedrun.com — try again.</div>
            ) : results.length === 0 && hasSearched ? (
              <div className="px-2.5 py-2 text-xs text-gray-400">No runners found</div>
            ) : (
              results.map((runner, idx) => {
                const alreadyAdded = runnerIds.includes(runner.id);
                return (
                  <button
                    key={runner.id}
                    id={`runner-opt-${idx}`}
                    role="option"
                    aria-selected={idx === activeIndex}
                    type="button"
                    disabled={alreadyAdded}
                    onClick={() => addRunner(runner)}
                    onMouseEnter={() => setActiveIndex(idx)}
                    className={`flex w-full items-center justify-between px-2.5 py-1.5 text-left text-sm text-gray-200 disabled:opacity-50 ${idx === activeIndex ? "bg-discord-dark/70" : "hover:bg-discord-dark/70"}`}
                  >
                    <span className="truncate">{runner.name}</span>
                    {alreadyAdded ? (
                      <span className="text-[11px] text-gray-400">added</span>
                    ) : (
                      <Plus className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                    )}
                  </button>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default RunnerFilterSection;
