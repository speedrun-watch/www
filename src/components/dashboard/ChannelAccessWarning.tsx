import { AlertTriangle } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { BotChannelAccess } from "@/types/dashboard";
import { describeMissing } from "@/lib/channelAccess";

// Shown when the API reports the bot lacks a permission a post needs in this
// channel (e.g. an @everyone overwrite denying Send Messages). Linking stays
// allowed; this only says what's wrong and how to fix it.

const isBlocked = (access?: BotChannelAccess): access is BotChannelAccess => !!access && !access.canPost;

function fixText(access: BotChannelAccess): string {
  return `Fix: Edit Channel → Permissions → add the ${access.botRoleName || "speedrun.watch"} role → allow ${describeMissing(access.missing)}.`;
}

/** Linked channel: posts are failing right now, so say it loudly. */
export const ChannelAccessNotice = ({ access }: { access?: BotChannelAccess }) => {
  if (!isBlocked(access)) return null;
  return (
    <div role="alert" className="flex items-start gap-1.5 text-xs text-amber-400 bg-amber-400/10 rounded px-2 py-1.5 mb-3">
      <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
      <span>
        speedrun.watch can't post here — missing <strong>{describeMissing(access.missing)}</strong>. {fixText(access)}
      </span>
    </div>
  );
};

/** Unlinked channel: a heads-up before someone links a game here. */
export const ChannelAccessChip = ({ access }: { access?: BotChannelAccess }) => {
  if (!isBlocked(access)) return null;
  const label = `speedrun.watch can't post here — missing ${describeMissing(access.missing)}`;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span
          tabIndex={0}
          aria-label={label}
          className="ml-2 inline-flex items-center gap-1 rounded bg-amber-400/10 px-1.5 py-0.5 text-[11px] font-normal text-amber-400"
        >
          <AlertTriangle className="w-3 h-3" />
          Can't post
        </span>
      </TooltipTrigger>
      <TooltipContent className="max-w-xs">
        <p>{label}. {fixText(access)}</p>
      </TooltipContent>
    </Tooltip>
  );
};
