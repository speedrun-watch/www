import { useState, useEffect, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, ChevronDown, ChevronRight, AlertTriangle, HelpCircle, X, Plus } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { runMatchesFilter, mapSrcRunToSample, type SrcRunSample } from "@/lib/runFilter";
import type { Game, GameCategory, SubcategoryVariable, GamePlatform } from "@/types/dashboard";
import { toggleId, groupLevelVariables, type LevelVariableGroup } from "./filterHelpers";
import { RunnerFilterSection } from "./RunnerFilterSection";

// --- Live "how many runs match this filter?" sample -------------------------
// A recent verified-run sample fetched straight from speedrun.com (public API,
// CORS-open) lets us tell the user when their selections match nothing — e.g.
// "GoW Ragnarök on PSP", an impossible combination the AND-ed axes allow. The
// pure matching logic lives in @/lib/runFilter (unit-tested there).

const runSampleCache = new Map<string, SrcRunSample[]>();
const RUN_SAMPLE_SIZE = 200;

async function fetchRunSample(gameId: string): Promise<SrcRunSample[]> {
  const cached = runSampleCache.get(gameId);
  if (cached) return cached;
  const res = await fetch(
    `https://www.speedrun.com/api/v1/runs?game=${gameId}&status=verified&orderby=verify-date&direction=desc&max=${RUN_SAMPLE_SIZE}`,
  );
  if (!res.ok) throw new Error(`runs fetch failed: ${res.status}`);
  const json = await res.json();
  const runs: SrcRunSample[] = (json.data || []).map(mapSrcRunToSample);
  runSampleCache.set(gameId, runs);
  return runs;
}

interface FilterPickerProps {
  game: Game;
  channelId: string;
  categoryData: GameCategory[] | undefined;
  variableData: SubcategoryVariable[] | undefined;
  platformData: GamePlatform[] | undefined;
  isFetching: boolean;
  onUpdateCategoryFilter: (channelId: string, gameId: string, categoryIds: string[]) => void;
  onUpdateCategoryValueFilters: (channelId: string, gameId: string, categoryValueFilters: Record<string, Record<string, string[]>>) => void;
  onUpdateGlobalValueFilters: (channelId: string, gameId: string, globalValueFilters: Record<string, string[]>) => void;
  onUpdateLevelValueFilters: (channelId: string, gameId: string, levelValueFilters: Record<string, Record<string, string[]>>) => void;
  onUpdatePlatformFilter: (channelId: string, gameId: string, platformIds: string[]) => void;
  onUpdateRunnerFilter: (channelId: string, gameId: string, runnerIds: string[]) => void;
  onUpdateCustomMessage: (channelId: string, gameId: string, message: string) => void;
}

const FilterPicker = ({
  game,
  channelId,
  categoryData,
  variableData,
  platformData,
  isFetching,
  onUpdateCategoryFilter,
  onUpdateCategoryValueFilters,
  onUpdateGlobalValueFilters,
  onUpdateLevelValueFilters,
  onUpdatePlatformFilter,
  onUpdateRunnerFilter,
  onUpdateCustomMessage,
}: FilterPickerProps) => {
  const currentCategoryIds = game.categoryIds || [];
  const currentCategoryValueFilters = game.categoryValueFilters || {};
  const currentGlobalValueFilters = game.globalValueFilters || {};
  const currentLevelValueFilters = game.levelValueFilters || {};
  const currentPlatformIds = game.platformIds || [];
  const currentRunnerIds = game.runnerIds || [];

  const categories = categoryData || [];
  const variables = variableData || [];
  const platforms = platformData || [];

  const perGameCategories = categories.filter(c => c.type === "per-game");
  const perLevelCategories = categories.filter(c => c.type === "per-level");
  // Subcategory variables scoped to one category vs. applying to all (null).
  // single-level variables are excluded here — speedrun.com duplicates them
  // per level, so they render as collapsed groups instead.
  const globalVariables = variables.filter(v => v.categoryId === null && v.scope !== "single-level");
  const levelVariableGroups = groupLevelVariables(variables.filter(v => v.scope === "single-level"));
  const variablesByCategory = new Map<string, SubcategoryVariable[]>();
  for (const v of variables) {
    if (v.categoryId) {
      const arr = variablesByCategory.get(v.categoryId) || [];
      arr.push(v);
      variablesByCategory.set(v.categoryId, arr);
    }
  }

  // A "simple" game has a single branch category (no branch to OR over) — skip
  // the category accordion entirely and show that category's subcategories flat.
  const branchCategories = [...perGameCategories, ...perLevelCategories];
  const isMultiBranch = branchCategories.length > 1;
  const singleCategory = !isMultiBranch ? branchCategories[0] : undefined;

  // Branches whose per-branch constraints already exist start expanded so the
  // user sees their active filters.
  const [expanded, setExpanded] = useState<Set<string>>(
    () => new Set(Object.keys(currentCategoryValueFilters)),
  );
  const toggleExpand = (catId: string) =>
    setExpanded(prev => {
      const next = new Set(prev);
      if (next.has(catId)) next.delete(catId);
      else next.add(catId);
      return next;
    });

  // Recent verified-run sample, used to preview how many runs the current
  // selections would actually match (catches impossible combinations).
  const [runSample, setRunSample] = useState<SrcRunSample[] | null>(null);
  useEffect(() => {
    let alive = true;
    fetchRunSample(game.id)
      .then(runs => { if (alive) setRunSample(runs); })
      .catch(() => { if (alive) setRunSample(null); });
    return () => { alive = false; };
  }, [game.id]);

  const branchConstraintCount = (catId: string) =>
    Object.values(currentCategoryValueFilters[catId] || {}).reduce((n, ids) => n + ids.length, 0);

  const handleCategoryToggle = (catId: string) => {
    const next = toggleId(currentCategoryIds, catId);
    onUpdateCategoryFilter(channelId, game.id, next);
    // Deselecting a branch drops its per-branch subcategory constraints so a
    // hidden constraint can't keep excluding runs of a branch you unchecked.
    if (!next.includes(catId) && currentCategoryValueFilters[catId]) {
      const rest = { ...currentCategoryValueFilters };
      delete rest[catId];
      onUpdateCategoryValueFilters(channelId, game.id, rest);
    }
  };

  // Toggle a subcategory value within one branch. Selecting a value also
  // includes that branch (categoryIds), so "GoW1 → Platinum" means "only GoW1,
  // and only Platinum" rather than a stray constraint on an unselected branch.
  const handleCategoryValueToggle = (catId: string, variableId: string, valueId: string) => {
    const branch = currentCategoryValueFilters[catId] || {};
    const nextForVar = toggleId(branch[variableId] || [], valueId);
    const nextBranch = { ...branch };
    if (nextForVar.length === 0) delete nextBranch[variableId];
    else nextBranch[variableId] = nextForVar;

    const next = { ...currentCategoryValueFilters };
    if (Object.keys(nextBranch).length === 0) delete next[catId];
    else next[catId] = nextBranch;
    onUpdateCategoryValueFilters(channelId, game.id, next);

    // Auto-select the branch when it gains a constraint (multi-branch only; a
    // single-category game has no branch checkbox).
    if (isMultiBranch && next[catId] && !currentCategoryIds.includes(catId)) {
      onUpdateCategoryFilter(channelId, game.id, [...currentCategoryIds, catId]);
    }
  };

  const handleGlobalValueToggle = (variableId: string, valueId: string) => {
    const nextForVar = toggleId(currentGlobalValueFilters[variableId] || [], valueId);
    const next = { ...currentGlobalValueFilters };
    if (nextForVar.length === 0) delete next[variableId];
    else next[variableId] = nextForVar;
    onUpdateGlobalValueFilters(channelId, game.id, next);
  };

  const handlePlatformToggle = (platformId: string) =>
    onUpdatePlatformFilter(channelId, game.id, toggleId(currentPlatformIds, platformId));

  // Toggle one value label of a level-variable group. A label is "ticked" when
  // any of its (variableId, valueId) pairs is stored; toggling writes/removes
  // ALL of its pairs so the constraint covers every level's copy.
  const isLevelOptionTicked = (groupName: string, option: LevelVariableGroup["options"][number]) => {
    const group = currentLevelValueFilters[groupName] || {};
    return option.pairs.some(p => (group[p.variableId] || []).includes(p.valueId));
  };

  const handleLevelValueToggle = (groupName: string, option: LevelVariableGroup["options"][number]) => {
    const ticked = isLevelOptionTicked(groupName, option);
    const group: Record<string, string[]> = { ...(currentLevelValueFilters[groupName] || {}) };
    for (const { variableId, valueId } of option.pairs) {
      const ids = group[variableId] || [];
      const next = ticked ? ids.filter(id => id !== valueId) : [...new Set([...ids, valueId])];
      if (next.length === 0) delete group[variableId];
      else group[variableId] = next;
    }
    const next = { ...currentLevelValueFilters };
    if (Object.keys(group).length === 0) delete next[groupName];
    else next[groupName] = group;
    onUpdateLevelValueFilters(channelId, game.id, next);
  };

  const nonRunnerFilterActive =
    currentCategoryIds.length > 0 ||
    Object.keys(currentCategoryValueFilters).length > 0 ||
    Object.keys(currentGlobalValueFilters).length > 0 ||
    Object.keys(currentLevelValueFilters).length > 0 ||
    currentPlatformIds.length > 0;
  const hasAnyFilter = nonRunnerFilterActive || currentRunnerIds.length > 0;
  const clearAllFilters = () => {
    if (currentCategoryIds.length > 0) onUpdateCategoryFilter(channelId, game.id, []);
    if (Object.keys(currentCategoryValueFilters).length > 0) onUpdateCategoryValueFilters(channelId, game.id, {});
    if (Object.keys(currentGlobalValueFilters).length > 0) onUpdateGlobalValueFilters(channelId, game.id, {});
    if (Object.keys(currentLevelValueFilters).length > 0) onUpdateLevelValueFilters(channelId, game.id, {});
    if (currentPlatformIds.length > 0) onUpdatePlatformFilter(channelId, game.id, []);
    if (currentRunnerIds.length > 0) onUpdateRunnerFilter(channelId, game.id, []);
  };

  const matchCount = runSample
    ? runSample.filter(run =>
        runMatchesFilter(run, {
          categoryIds: currentCategoryIds,
          categoryValueFilters: currentCategoryValueFilters,
          globalValueFilters: currentGlobalValueFilters,
          levelValueFilters: currentLevelValueFilters,
          platformIds: currentPlatformIds,
          runnerIds: currentRunnerIds,
        }),
      ).length
    : null;

  const renderBranchVariables = (catId: string, catVars: SubcategoryVariable[]) => (
    <div className="ml-6 pl-3 border-l border-gray-700 space-y-3 mt-1 mb-2">
      {catVars.map(v => (
        <OptionGroup
          key={v.id}
          label={v.name}
          options={v.values.map(val => ({ id: val.id, label: val.label }))}
          currentIds={(currentCategoryValueFilters[catId] || {})[v.id] || []}
          onToggle={(valueId) => handleCategoryValueToggle(catId, v.id, valueId)}
        />
      ))}
    </div>
  );

  const renderBranchRow = (cat: GameCategory) => {
    const catVars = variablesByCategory.get(cat.id) || [];
    const isChecked = currentCategoryIds.includes(cat.id);
    const isOpen = expanded.has(cat.id);
    const count = branchConstraintCount(cat.id);
    return (
      <div key={cat.id}>
        <div className="flex items-center gap-2 py-0.5">
          <label className="flex items-center gap-2 flex-1 min-w-0 text-sm text-gray-300 hover:text-white cursor-pointer">
            <input
              type="checkbox"
              checked={isChecked}
              onChange={() => handleCategoryToggle(cat.id)}
              className="rounded border-gray-600 bg-discord-dark text-discord-blurple focus:ring-discord-blurple"
            />
            <span className="truncate">{cat.name}</span>
          </label>
          {count > 0 && (
            <span className="text-xs text-discord-blurple whitespace-nowrap">{count} selected</span>
          )}
          {catVars.length > 0 && (
            <button
              type="button"
              onClick={() => toggleExpand(cat.id)}
              className="text-gray-400 hover:text-white shrink-0"
              aria-label={isOpen ? "Collapse subcategories" : "Expand subcategories"}
            >
              {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            </button>
          )}
        </div>
        {isOpen && catVars.length > 0 && renderBranchVariables(cat.id, catVars)}
      </div>
    );
  };

  const hasContent = categories.length > 0 || variables.length > 0 || platforms.length > 0;

  return (
    <div className="mt-3 p-3 rounded-md bg-black/10">
      {isFetching ? (
        <div className="flex items-center space-x-2 text-gray-400 text-sm">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Loading filters from speedrun.com...</span>
        </div>
      ) : (
        <div className="space-y-4">
          {hasContent ? (
            <>
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400 font-medium">Filter notifications</span>
            {hasAnyFilter ? (
              <button
                className="text-xs text-discord-blurple hover:underline"
                onClick={clearAllFilters}
              >
                Clear filters
              </button>
            ) : (
              <span className="text-xs text-gray-500">Notifying for all runs</span>
            )}
          </div>

          {/* Live preview: how many recent verified runs this filter matches. */}
          {hasAnyFilter && matchCount !== null && runSample !== null && (
            matchCount === 0 ? (
              !nonRunnerFilterActive ? (
                // Runner-only filter: zero recent matches is expected (the point
                // is to catch the runner's FUTURE runs), so this is informational,
                // not a warning.
                <div className="text-xs text-gray-500">
                  {currentRunnerIds.length > 1 ? "These runners have" : "This runner has"} no runs in the
                  last {runSample.length} verified — their next verified run will still notify.
                </div>
              ) : (
                <div className="flex items-start gap-1.5 text-xs text-amber-400 bg-amber-400/10 rounded px-2 py-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>
                    None of the last {runSample.length} verified runs match this filter — double-check the
                    combination (e.g. a category paired with a platform it never ran on).
                  </span>
                </div>
              )
            ) : (
              <div className="text-xs text-gray-500">
                {matchCount} of the last {runSample.length} verified runs match this filter.
              </div>
            )
          )}

          {/* Categories (branches) — only when there's more than one to choose. */}
          {isMultiBranch && (
            <FilterSection
              title="Categories"
              hint={
                currentCategoryIds.length === 0
                  ? "All categories notify by default. Tick some to narrow to just those. Expand a category to also filter its subcategories."
                  : "Only the ticked categories notify. Expand a category to also filter its subcategories."
              }
            >
              {perGameCategories.map(renderBranchRow)}
              {perLevelCategories.length > 0 && (
                <>
                  <div className="text-[11px] uppercase tracking-wider text-gray-600 mt-2">Individual levels</div>
                  {perLevelCategories.map(renderBranchRow)}
                </>
              )}
            </FilterSection>
          )}

          {/* Simple game: the single category's subcategories, shown flat. */}
          {singleCategory && (variablesByCategory.get(singleCategory.id) || []).length > 0 && (
            <FilterSection title="Subcategories">
              {(variablesByCategory.get(singleCategory.id) || []).map(v => (
                <OptionGroup
                  key={v.id}
                  label={v.name}
                  options={v.values.map(val => ({ id: val.id, label: val.label }))}
                  currentIds={(currentCategoryValueFilters[singleCategory.id] || {})[v.id] || []}
                  onToggle={(valueId) => handleCategoryValueToggle(singleCategory.id, v.id, valueId)}
                />
              ))}
            </FilterSection>
          )}

          {/* Global subcategory variables (apply to every category). */}
          {globalVariables.length > 0 && (
            <FilterSection title="Applies to all categories">
              {globalVariables.map(v => (
                <OptionGroup
                  key={v.id}
                  label={v.name}
                  options={v.values.map(val => ({ id: val.id, label: val.label }))}
                  currentIds={currentGlobalValueFilters[v.id] || []}
                  onToggle={(valueId) => handleGlobalValueToggle(v.id, valueId)}
                />
              ))}
            </FilterSection>
          )}

          {/* Level-scoped subcategories: speedrun.com duplicates these per
              level (one "Raid" variable per IL), so same-named copies render
              as ONE group and a tick means "this value on any level". */}
          {levelVariableGroups.length > 0 && (
            <FilterSection
              title="Individual level subcategories"
              hint="A tick matches that value on any individual level. While one is ticked, only matching level runs notify."
            >
              {levelVariableGroups.map(g => (
                <OptionGroup
                  key={g.name}
                  label={g.name}
                  options={g.options.map(o => ({ id: o.label, label: o.label }))}
                  currentIds={g.options.filter(o => isLevelOptionTicked(g.name, o)).map(o => o.label)}
                  onToggle={(label) => {
                    const option = g.options.find(o => o.label === label);
                    if (option) handleLevelValueToggle(g.name, option);
                  }}
                />
              ))}
            </FilterSection>
          )}

          {/* Platform (the run's console/system) — a flat checklist. */}
          {platforms.length > 0 && (
            <FilterSection title="Platform">
              <OptionGroup
                options={platforms.map(p => ({ id: p.id, label: p.name }))}
                currentIds={currentPlatformIds}
                onToggle={handlePlatformToggle}
              />
            </FilterSection>
          )}

            </>
          ) : (
            <p className="text-sm text-gray-400">
              Couldn't load categories or platforms from speedrun.com — you can still filter by runner below.
            </p>
          )}

          {/* Runners — an independent axis (doesn't need the game's category /
              platform metadata), so it stays available even if that fetch failed. */}
          <FilterSection
            title="Runners"
            hint="Leave empty to notify for all runners. Add runners to post only their verified runs (multiple runners = any of them)."
          >
            <RunnerFilterSection
              runnerIds={currentRunnerIds}
              onChange={(ids) => onUpdateRunnerFilter(channelId, game.id, ids)}
            />
          </FilterSection>

          {/* Custom message rendered above the run embed. Independent of game
              metadata, so always available. */}
          <FilterSection title="Message">
            <div className="space-y-1">
              <p className="text-xs text-gray-500 leading-snug">
                Shown above the run card. Placeholders: {"{runner} {game} {category} {place} {time} {weblink}"}.
              </p>
              <textarea
                value={game.customMessage || ""}
                onChange={(e) => onUpdateCustomMessage(channelId, game.id, e.target.value.slice(0, 500))}
                maxLength={500}
                rows={2}
                placeholder="e.g. New PB by {runner}! 🎉"
                className="w-full rounded-md border border-gray-700 bg-discord-darker px-2.5 py-1.5 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:border-discord-blurple resize-y"
              />
              <div className="text-right text-[11px] text-gray-500">{(game.customMessage || "").length}/500</div>
            </div>
          </FilterSection>
        </div>
      )}
    </div>
  );
};

// A labelled band that visually separates one filter axis from the next.
const FilterSection = ({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: ReactNode;
}) => (
  <div>
    <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 border-b border-gray-700 pb-1 mb-2">
      {title}
    </div>
    {hint && <p className="text-xs text-gray-500 mb-2 leading-snug">{hint}</p>}
    <div className="space-y-3">{children}</div>
  </div>
);

interface OptionGroupProps {
  label?: string;
  options: { id: string; label: string }[];
  currentIds: string[];
  onToggle: (id: string) => void;
}

// A checkbox group using positive selection: a box is checked iff its id is in
// currentIds. An empty currentIds means "no constraint" (every option passes),
// shown as all-unchecked — no inverted "empty = all checked" magic.
const OptionGroup = ({ label, options, currentIds, onToggle }: OptionGroupProps) => {
  if (options.length === 0) return null;

  return (
    <div>
      {label && <span className="text-xs text-gray-500 uppercase tracking-wider">{label}</span>}
      <div className="mt-1 space-y-1">
        {options.map(option => {
          const isSelected = currentIds.includes(option.id);
          return (
            <label key={option.id} className="flex items-center space-x-2 text-sm text-gray-300 hover:text-white cursor-pointer py-0.5">
              <input
                type="checkbox"
                checked={isSelected}
                onChange={() => onToggle(option.id)}
                className="rounded border-gray-600 bg-discord-dark text-discord-blurple focus:ring-discord-blurple"
              />
              <span>{option.label}</span>
            </label>
          );
        })}
      </div>
    </div>
  );
};

export default FilterPicker;
