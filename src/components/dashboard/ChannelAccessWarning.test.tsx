// @vitest-environment jsdom
import { describe, it, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ChannelAccessNotice, ChannelAccessChip } from "./ChannelAccessWarning";
import { describeMissing } from "@/lib/channelAccess";

afterEach(cleanup);
const blocked = { canPost: false, missing: ["SEND_MESSAGES", "EMBED_LINKS"], botRoleName: "speedrun.watch" };

describe("describeMissing", () => {
  it("uses Discord's labels and keeps unknown names as-is", () => {
    expect(describeMissing(["VIEW_CHANNEL", "SEND_MESSAGES", "EMBED_LINKS", "OTHER"]))
      .toBe("View Channel, Send Messages, Embed Links, OTHER");
  });
});

describe("ChannelAccessNotice", () => {
  it("names the missing permissions and the exact fix", () => {
    render(<ChannelAccessNotice access={blocked} />);
    const alert = screen.getByRole("alert");
    expect(alert.textContent).toContain("can't post here");
    expect(alert.textContent).toContain("Send Messages, Embed Links");
    expect(alert.textContent).toContain("add the speedrun.watch role");
  });

  it("falls back to the default role name", () => {
    render(<ChannelAccessNotice access={{ ...blocked, botRoleName: null }} />);
    expect(screen.getByRole("alert").textContent).toContain("speedrun.watch role");
  });

  it("renders nothing when the bot can post or access is unknown", () => {
    const { container } = render(<><ChannelAccessNotice access={{ canPost: true, missing: [], botRoleName: null }} /><ChannelAccessNotice access={undefined} /></>);
    expect(container.textContent).toBe("");
  });
});

describe("ChannelAccessChip", () => {
  it("shows a labelled chip only when the bot can't post", () => {
    render(<TooltipProvider><ChannelAccessChip access={blocked} /><ChannelAccessChip access={undefined} /></TooltipProvider>);
    expect(screen.getAllByLabelText(/can't post here — missing Send Messages, Embed Links/)).toHaveLength(1);
  });
});
