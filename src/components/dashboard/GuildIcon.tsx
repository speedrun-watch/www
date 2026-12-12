import { useState } from "react";
import type { DiscordGuild } from "@/types/dashboard";

interface GuildIconProps {
  guild: Pick<DiscordGuild, "id" | "name" | "icon">;
}

// The stored icon hash can go stale (Discord deletes the old image when a server
// changes its icon), so fall back to the initial instead of a broken image.
const GuildIcon = ({ guild }: GuildIconProps) => {
  const src = guild.icon ? `https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.png` : null;
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  return (
    <div className="flex-shrink-0 w-12 h-12 rounded-full bg-discord-blurple/20 flex items-center justify-center">
      {src && failedSrc !== src ? (
        <img
          src={src}
          alt={guild.name}
          className="w-full h-full rounded-full"
          onError={() => setFailedSrc(src)}
        />
      ) : (
        <span className="text-2xl">{guild.name.charAt(0)}</span>
      )}
    </div>
  );
};

export default GuildIcon;
