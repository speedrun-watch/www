// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TooltipProvider } from "@/components/ui/tooltip";
import ChannelCard, { type ChannelCardProps } from "./ChannelCard";
import type { DiscordChannel } from "@/types/dashboard";

afterEach(cleanup);

function cardProps(channel: Partial<DiscordChannel>, overrides: Partial<ChannelCardProps> = {}): ChannelCardProps {
  return {
    channel: { id: "c1", type: 0, flags: 0, guild_id: "g1", name: "runs", parent_id: null, position: 0, permission_overwrites: [], ...channel } as DiscordChannel,
    selectedGuildId: "g1", activeChannelId: null, gameSearchTerm: "", searchResults: [], isSearching: false,
    linkingGameIds: new Set(), isUnlinkingGame: null, expandedCategoryGame: null, isFetchingCategories: null,
    categoryData: {}, variableData: {}, platformData: {},
    onSetActiveChannelId: vi.fn(), onSearchTermChange: vi.fn(), onLinkGame: vi.fn(), onUnlinkGame: vi.fn(),
    onUpdateNotification: vi.fn(), onToggleCategoryPicker: vi.fn(), onUpdateCategoryFilter: vi.fn(),
    onUpdateCategoryValueFilters: vi.fn(), onUpdateGlobalValueFilters: vi.fn(), onUpdateLevelValueFilters: vi.fn(),
    onUpdatePlatformFilter: vi.fn(), onUpdateRunnerFilter: vi.fn(), onUpdateCustomMessage: vi.fn(),
    getCurrentNotificationSetting: () => "any", getFilterLabel: () => "All",
    ...overrides,
  };
}
const renderCard = (props: ChannelCardProps) => render(<TooltipProvider><ChannelCard {...props} /></TooltipProvider>);

describe("ChannelCard", () => {
  it("shows the channel name and an empty-state line when no games are linked", () => {
    renderCard(cardProps({ name: "runs" }));
    expect(screen.getByText("runs")).toBeTruthy();
    expect(screen.getByText(/No games linked/i)).toBeTruthy();
  });

  it("opens game search for this channel from Link Game", async () => {
    const props = cardProps({ id: "c7" });
    renderCard(props);
    await userEvent.click(screen.getByRole("button", { name: /link game/i }));
    expect(props.onSetActiveChannelId).toHaveBeenCalledWith("c7");
  });

  it("lists linked games and unlinks one", async () => {
    const props = cardProps({ id: "c1", games: [{ id: "gm1", gameName: "Celeste" }] as never });
    renderCard(props);
    expect(screen.getByText("Celeste")).toBeTruthy();
    const unlink = screen.getAllByRole("button").find((b) => b.querySelector("svg.lucide-x"));
    await userEvent.click(unlink!);
    expect(props.onUnlinkGame).toHaveBeenCalledWith("c1", "gm1");
  });

  const blocked = { canPost: false, missing: ["SEND_MESSAGES"], botRoleName: "speedrun.watch" };

  it("shows the notice (not the chip) on a linked channel the bot can't post in, and keeps Link Game enabled", () => {
    renderCard(cardProps({ games: [{ id: "gm1", gameName: "Celeste" }] as never, botAccess: blocked }));
    expect(screen.getByRole("alert").textContent).toContain("Send Messages");
    expect(screen.queryByLabelText(/can't post here/)).toBeNull();
    expect((screen.getByRole("button", { name: /link game/i }) as HTMLButtonElement).disabled).toBe(false);
  });

  it("shows the chip (not the notice) on an unlinked channel the bot can't post in", () => {
    renderCard(cardProps({ botAccess: blocked }));
    expect(screen.getByLabelText(/can't post here/)).toBeTruthy();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("shows no warning when access is unknown (older API / lookup failed)", () => {
    renderCard(cardProps({ games: [{ id: "gm1", gameName: "Celeste" }] as never }));
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.queryByLabelText(/can't post here/)).toBeNull();
  });
});
