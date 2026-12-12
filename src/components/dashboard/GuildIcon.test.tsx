// @vitest-environment jsdom
import { describe, it, expect, afterEach } from "vitest";
import { render, screen, cleanup, fireEvent } from "@testing-library/react";
import GuildIcon from "./GuildIcon";

afterEach(cleanup);

describe("GuildIcon", () => {
  it("shows the server's icon from Discord's CDN", () => {
    render(<GuildIcon guild={{ id: "g1", name: "Dawnwalker", icon: "abc" }} />);
    expect(screen.getByRole("img").getAttribute("src")).toBe("https://cdn.discordapp.com/icons/g1/abc.png");
  });

  it("falls back to the initial when the icon fails to load (stale hash)", () => {
    render(<GuildIcon guild={{ id: "g1", name: "Dawnwalker", icon: "stale" }} />);
    fireEvent.error(screen.getByRole("img"));
    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.getByText("D")).toBeTruthy();
  });

  it("shows the initial when the server has no icon", () => {
    render(<GuildIcon guild={{ id: "g1", name: "Celery Curses", icon: null }} />);
    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.getByText("C")).toBeTruthy();
  });
});
