import { Button } from "@/components/ui/button";
import ChannelListStatus from "@/components/dashboard/ChannelListStatus";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Twemoji } from "@/lib/twemoji";
import { ArrowLeft } from "lucide-react";
import RunnerRoleCard from "./RunnerRoleCard";
import ChannelCard, { type ChannelCardProps } from "./ChannelCard";
import type { DiscordChannel, Guilds } from "@/types/dashboard";

type ChannelListProps = Omit<ChannelCardProps, "channel"> & {
  channels: DiscordChannel[];
  guilds: Guilds;
  isFetchingChannels: boolean;
  channelFetchError: boolean;
  channelFetchStatus: number | null;
  onRetryChannels: () => void;
  onBackToGuilds: () => void;
  flagsEnabled: boolean;
  onToggleFlags: (next: boolean) => void;
  isUpdatingFlags: boolean;
};

const ChannelList = ({
  channels,
  guilds,
  isFetchingChannels,
  channelFetchError,
  channelFetchStatus,
  onRetryChannels,
  onBackToGuilds,
  flagsEnabled,
  onToggleFlags,
  isUpdatingFlags,
  ...cardProps
}: ChannelListProps) => {
  const { selectedGuildId } = cardProps;
  const allGuilds = [
    ...guilds.owner,
    ...guilds.admin,
    ...guilds.moderator,
    ...guilds.superadmin,
  ];

  return (
    <div>
      <div className="flex items-center mb-6">
        <Button
          variant="ghost"
          className="mr-4 hover:bg-discord-dark/50"
          onClick={onBackToGuilds}
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>

        <h1 className="text-2xl font-bold flex items-center">
          {allGuilds.find(g => g.id === selectedGuildId)?.name}'s Notification Channels
        </h1>
      </div>

      <div className="bg-discord-dark/50 rounded-lg p-4 mb-6 flex items-start gap-4">
        <div className="flex items-center gap-3 pt-0.5">
          <Switch
            id="flags-enabled"
            checked={flagsEnabled}
            onCheckedChange={onToggleFlags}
            disabled={isUpdatingFlags}
          />
          <Label htmlFor="flags-enabled" className="text-sm font-medium text-gray-200 cursor-pointer">
            Show country flags
          </Label>
        </div>
        <div className="text-xs text-gray-400 flex-1 leading-relaxed">
          When on, player names appear as <span className="text-gray-200"><Twemoji text="Runner·🇺🇸" /></span>.
          When off, just <span className="text-gray-200">Runner</span>.
          {" "}
          <span className="block mt-1">
            Note: flag emojis render as country codes (e.g. <span className="text-gray-300"><Twemoji text="🇺🇸 → US" /></span>) on Windows, which lacks native flag glyphs.
            macOS, iOS, and Android display them as proper flags. Turn this off if most of your members are on Windows.
          </span>
        </div>
      </div>

      <RunnerRoleCard selectedGuildId={selectedGuildId} />

      {isFetchingChannels || channelFetchError ? (
        <ChannelListStatus
          isFetchingChannels={isFetchingChannels}
          channelFetchStatus={channelFetchStatus}
          onRetry={onRetryChannels}
        />
      ) : (
        <div className="space-y-4">
          {channels
            .filter(channel => channel.type === 0 || channel.type === 5)
            .sort((a, b) => a.position - b.position)
            .map(channel => (
              <ChannelCard key={channel.id} channel={channel} {...cardProps} />
            ))}
        </div>
      )}
    </div>
  );
};

export default ChannelList;
