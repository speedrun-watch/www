import type { SubcategoryVariable } from "@/types/dashboard";

// Positive-selection toggle: an id in the array means "selected". An empty
// array means no filter (everything passes) — the explicit, un-inverted model.
export function toggleId(currentIds: string[], id: string): string[] {
  return currentIds.includes(id)
    ? currentIds.filter(x => x !== id)
    : [...currentIds, id];
}

// A collapsed view of speedrun.com's duplicated single-level variables: all
// copies sharing a name become one group, and each distinct value label maps
// to every (variableId, valueId) pair that carries it across the levels.
export interface LevelVariableGroup {
  name: string;
  options: { label: string; pairs: { variableId: string; valueId: string }[] }[];
}

// Group single-level variables by name. Value labels are unioned across the
// copies (in first-seen order) so heterogeneous levels still form one list.
export function groupLevelVariables(levelVariables: SubcategoryVariable[]): LevelVariableGroup[] {
  const groups = new Map<string, Map<string, { variableId: string; valueId: string }[]>>();
  for (const v of levelVariables) {
    let byLabel = groups.get(v.name);
    if (!byLabel) {
      byLabel = new Map();
      groups.set(v.name, byLabel);
    }
    for (const val of v.values) {
      const pairs = byLabel.get(val.label) || [];
      pairs.push({ variableId: v.id, valueId: val.id });
      byLabel.set(val.label, pairs);
    }
  }
  return [...groups.entries()].map(([name, byLabel]) => ({
    name,
    options: [...byLabel.entries()].map(([label, pairs]) => ({ label, pairs })),
  }));
}
