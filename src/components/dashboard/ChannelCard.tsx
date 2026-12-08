import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Gamepad,
  X,
  Plus,
  Trophy,
  Medal,
  Zap,
  Loader2,
  Mail,
  Filter,
  ChevronDown,
  ChevronUp,
  Hash,
  HelpCircle,
  Megaphone,
} from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import GameSearch from "./GameSearch";
import RunnerFeedSection from "./RunnerFeedSection";
import FilterPicker from "./FilterPicker";
import { ChannelAccessNotice, ChannelAccessChip } from "./ChannelAccessWarning";
import type { DiscordChannel, Game, GameCategory, SubcategoryVariable, GamePlatform } from "@/types/dashboard";

export interface ChannelCardProps {
  channel: DiscordChannel;
  selectedGuildId: string;
  activeChannelId: string | null;
  gameSearchTerm: string;
  searchResults: Game[];
  isSearching: boolean;
  linkingGameIds: Set<string>;
  isUnlinkingGame: string | null;
  expandedCategoryGame: string | null;
  isFetchingCategories: string | null;
  categoryData: Record<string, GameCategory[]>;
  variableData: Record<string, SubcategoryVariable[]>;
  platformData: Record<string, GamePlatform[]>;
  onSetActiveChannelId: (channelId: string | null) => void;
  onSearchTermChange: (term: string) => void;
  onLinkGame: (channelId: string, gameId: string) => void;
  onUnlinkGame: (channelId: string, gameId: string) => void;
  onUpdateNotification: (channelId: string, gameId: string, setting: string) => void;
  onToggleCategoryPicker: (channelId: string, gameId: string) => void;
  onUpdateCategoryFilter: (channelId: string, gameId: string, categoryIds: string[]) => void;
  onUpdateCategoryValueFilters: (channelId: string, gameId: string, categoryValueFilters: Record<string, Record<string, string[]>>) => void;
  onUpdateGlobalValueFilters: (channelId: string, gameId: string, globalValueFilters: Record<string, string[]>) => void;
  onUpdateLevelValueFilters: (channelId: string, gameId: string, levelValueFilters: Record<string, Record<string, string[]>>) => void;
  onUpdatePlatformFilter: (channelId: string, gameId: string, platformIds: string[]) => void;
  onUpdateRunnerFilter: (channelId: string, gameId: string, runnerIds: string[]) => void;
  onUpdateCustomMessage: (channelId: string, gameId: string, message: string) => void;
  getCurrentNotificationSetting: (channelId: string, gameId: string) => string;
  getFilterLabel: (channelId: string, gameId: string) => string;
}

// One Discord channel on the dashboard: its header (+ Link Game), the game
// search and runner feeds when active, and the linked games with their
// notification type and filters.
const ChannelCard = ({
  channel,
  selectedGuildId,
  activeChannelId,
  gameSearchTerm,
  searchResults,
  isSearching,
  linkingGameIds,
  isUnlinkingGame,
  expandedCategoryGame,
  isFetchingCategories,
  categoryData,
  variableData,
  platformData,
  onSetActiveChannelId,
  onSearchTermChange,
  onLinkGame,
  onUnlinkGame,
  onUpdateNotification,
  onToggleCategoryPicker,
  onUpdateCategoryFilter,
  onUpdateCategoryValueFilters,
  onUpdateGlobalValueFilters,
  onUpdateLevelValueFilters,
  onUpdatePlatformFilter,
  onUpdateRunnerFilter,
  onUpdateCustomMessage,
  getCurrentNotificationSetting,
  getFilterLabel,
}: ChannelCardProps) => {
  const hasGames = !!channel.games && channel.games.length > 0;
  return (
    <div className="bg-discord-dark rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-medium flex items-center">
          {channel.type === 5 ? (
            <Megaphone className="w-5 h-5 mr-2 text-discord-blurple" />
          ) : (
            <Hash className="w-5 h-5 mr-2 text-discord-blurple" />
          )}
          {channel.name}
          {/^\d+$/.test(channel.name) && (
            <Tooltip>
              <TooltipTrigger asChild>
                <HelpCircle className="w-4 h-4 ml-1.5 text-gray-500" />
              </TooltipTrigger>
              <TooltipContent>
                <p>Maybe deleted or private</p>
              </TooltipContent>
            </Tooltip>
          )}
          {!hasGames && <ChannelAccessChip access={channel.botAccess} />}
        </h3>
        {activeChannelId !== channel.id && (
          <Button
            size="sm"
            variant="outline"
            className="bg-transparent border-white/10 text-white hover:bg-white/5"
            onClick={() => onSetActiveChannelId(channel.id)}
          >
            <Plus className="w-4 h-4 mr-1" />
            Link Game
          </Button>
        )}
      </div>

      {hasGames && <ChannelAccessNotice access={channel.botAccess} />}

      {activeChannelId === channel.id && (
        <GameSearch
          channel={channel}
          gameSearchTerm={gameSearchTerm}
          onSearchTermChange={onSearchTermChange}
          searchResults={searchResults}
          isSearching={isSearching}
          linkingGameIds={linkingGameIds}
          onLinkGame={onLinkGame}
          onClose={() => onSetActiveChannelId(null)}
        />
      )}

      {activeChannelId === channel.id && (
        <RunnerFeedSection guildId={selectedGuildId} channelId={channel.id} />
      )}

      {(!channel.games || channel.games.length === 0) ? (
        <p className="text-gray-400 text-sm italic">No games linked to this channel</p>
      ) : (
        <div className="space-y-1">
          {channel.games.map(game => (
            <div key={game.id} className="px-3 py-1.5 bg-discord-dark/30 rounded-md">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2">
                <div className="flex items-center space-x-3">
                  {game.assets && game.assets.icon && game.assets.icon.uri ? (
                    <img
                      src={game.assets.icon.uri}
                      alt={game.gameName + ' icon'}
                      className="w-5 h-5 rounded object-contain flex-shrink-0 bg-gray-800"
                    />
                  ) : (
                    <Gamepad className="w-4 h-4 text-discord-green flex-shrink-0" />
                  )}
                  {game.weblink ? (
                    <a
                      href={game.weblink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-gray-200 no-underline hover:underline"
                    >
                      {game.gameName}
                    </a>
                  ) : (
                    <span className="text-gray-200">{game.gameName}</span>
                  )}
                </div>

                <div className="flex items-center space-x-2">
                  {game.notificationCount != null && game.notificationCount > 0 && (
                    <span className="text-[11px] text-gray-500 flex items-center gap-1 mr-1">
                      <Mail className="w-3 h-3" />
                      {game.notificationCount}
                      {game.lastNotifiedAt && ` · last ${new Date(game.lastNotifiedAt).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}`}
                    </span>
                  )}
                  <Select
                    value={getCurrentNotificationSetting(channel.id, game.id)}
                    onValueChange={(value) => onUpdateNotification(channel.id, game.id, value)}
                  >
                    <SelectTrigger className="w-full lg:w-[220px] bg-discord-dark border-gray-600 text-gray-200">
                      <SelectValue placeholder="Select notification type" />
                    </SelectTrigger>
                    <SelectContent className="bg-discord-dark border-gray-600">
                      <SelectItem value="any" className="text-gray-200 focus:bg-discord-darker focus:text-white">
                        <div className="flex items-center space-x-2">
                          <Zap className="w-4 h-4 text-purple-400" />
                          <span>Any New Run</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="top-3" className="text-gray-200 focus:bg-discord-darker focus:text-white">
                        <div className="flex items-center space-x-2">
                          <Medal className="w-4 h-4 text-blue-400" />
                          <span>Top 3 Placements</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="world-records" className="text-gray-200 focus:bg-discord-darker focus:text-white">
                        <div className="flex items-center space-x-2">
                          <Trophy className="w-4 h-4 text-yellow-500" />
                          <span>World Records Only</span>
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>

                  <button
                    className="flex h-10 min-w-[145px] items-center gap-1.5 rounded-md border border-gray-600 bg-discord-dark px-2.5 text-xs text-gray-200 hover:bg-discord-dark/80 transition-colors"
                    onClick={() => onToggleCategoryPicker(channel.id, game.id)}
                  >
                    <Filter className="w-3.5 h-3.5 text-gray-400" />
                    <span>Filters: {getFilterLabel(channel.id, game.id)}</span>
                    {expandedCategoryGame === `${channel.id}-${game.id}` ? (
                      <ChevronUp className="h-3.5 w-3.5 opacity-50" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5 opacity-50" />
                    )}
                  </button>

                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-gray-400 hover:text-red-500 h-8 w-8 p-0 flex-shrink-0"
                    onClick={() => onUnlinkGame(channel.id, game.id)}
                    disabled={isUnlinkingGame === `${channel.id}-${game.id}`}
                  >
                    {isUnlinkingGame === `${channel.id}-${game.id}` ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <X className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </div>

              {/* Category / subcategory / platform filter picker */}
              {expandedCategoryGame === `${channel.id}-${game.id}` && (
                <FilterPicker
                  game={game}
                  channelId={channel.id}
                  categoryData={categoryData[game.id]}
                  variableData={variableData[game.id]}
                  platformData={platformData[game.id]}
                  isFetching={isFetchingCategories === game.id}
                  onUpdateCategoryFilter={onUpdateCategoryFilter}
                  onUpdateCategoryValueFilters={onUpdateCategoryValueFilters}
                  onUpdateGlobalValueFilters={onUpdateGlobalValueFilters}
                  onUpdateLevelValueFilters={onUpdateLevelValueFilters}
                  onUpdatePlatformFilter={onUpdatePlatformFilter}
                  onUpdateRunnerFilter={onUpdateRunnerFilter}
                  onUpdateCustomMessage={onUpdateCustomMessage}
                />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ChannelCard;
