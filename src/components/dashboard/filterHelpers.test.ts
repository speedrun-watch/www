import { describe, it, expect } from "vitest";
import { toggleId, groupLevelVariables } from "./filterHelpers";

describe("toggleId", () => {
  it("adds a missing id and removes a present one", () => {
    expect(toggleId(["a"], "b")).toEqual(["a", "b"]);
    expect(toggleId(["a", "b"], "a")).toEqual(["b"]);
  });
});

describe("groupLevelVariables", () => {
  it("merges same-named per-level copies and unions value labels in first-seen order", () => {
    const groups = groupLevelVariables([
      { id: "v1", name: "Difficulty", values: [{ id: "e1", label: "Easy" }, { id: "h1", label: "Hard" }] },
      { id: "v2", name: "Difficulty", values: [{ id: "h2", label: "Hard" }, { id: "x2", label: "Expert" }] },
    ] as never);
    expect(groups).toEqual([{
      name: "Difficulty",
      options: [
        { label: "Easy", pairs: [{ variableId: "v1", valueId: "e1" }] },
        { label: "Hard", pairs: [{ variableId: "v1", valueId: "h1" }, { variableId: "v2", valueId: "h2" }] },
        { label: "Expert", pairs: [{ variableId: "v2", valueId: "x2" }] },
      ],
    }]);
  });
});
