// @vitest-environment jsdom
// The filter picker moved out of ChannelList.tsx; expanding a category's
// subcategories once crashed the whole dashboard (an icon import got lost in
// the move), so pin the expand/collapse path.
import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TooltipProvider } from "@/components/ui/tooltip";
import FilterPicker from "./FilterPicker";
import type { Game } from "@/types/dashboard";

beforeEach(() => {
  // Live "runs matching this filter" sample from speedrun.com.
  vi.stubGlobal("fetch", vi.fn(async () => ({ ok: true, json: async () => ({ data: [] }) })));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const noop = () => {};

describe("FilterPicker", () => {
  it("expands and collapses a category's subcategories", async () => {
    render(
      <TooltipProvider>
        <FilterPicker
          game={{ id: "gm1", gameName: "Celeste" } as Game}
          channelId="c1"
          categoryData={[{ id: "cat1", name: "Any%", type: "per-game" }, { id: "cat2", name: "100%", type: "per-game" }]}
          variableData={[{ id: "v1", name: "Difficulty", categoryId: "cat1", scope: "full-game", values: [{ id: "e", label: "Easy" }] }]}
          platformData={[]}
          isFetching={false}
          onUpdateCategoryFilter={noop}
          onUpdateCategoryValueFilters={noop}
          onUpdateGlobalValueFilters={noop}
          onUpdateLevelValueFilters={noop}
          onUpdatePlatformFilter={noop}
          onUpdateRunnerFilter={noop}
          onUpdateCustomMessage={noop}
        />
      </TooltipProvider>,
    );

    await userEvent.click(screen.getByRole("button", { name: "Expand subcategories" }));
    expect(screen.getByRole("button", { name: "Collapse subcategories" })).toBeTruthy();
    expect(screen.getByText("Easy")).toBeTruthy();
  });
});
