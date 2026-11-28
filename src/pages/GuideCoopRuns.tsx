import { Link } from "react-router-dom";
import { Bell, ArrowLeft, Gamepad2, Filter, AtSign, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import Footer from "@/components/Footer";
import Seo from "@/components/Seo";
import GuideJsonLd from "@/components/GuideJsonLd";
import { getDiscordBotInviteUrl } from "@/lib/discord";
import { Twemoji } from "@/lib/twemoji";

const TITLE = "Co-op speedruns in Discord: the whole team in one post | speedrun.watch";
const DESCRIPTION =
  "speedrun.watch posts co-op speedruns to Discord with every runner in the run named and mentioned. Track games like Left 4 Dead 2, Sven Co-op and Valheim, and keep only the co-op categories.";
const URL = "https://speedrun.watch/guides/coop-runs";

const HOSTING_URL = "https://2hours.gg/?utm_source=speedrun.watch&utm_medium=referral&utm_campaign=private-ad";

const SRC = "https://www.speedrun.com";

// Co-op categories link straight to their speedrun.com leaderboards (weblinks
// from the speedrun.com API). Only categories where most verified runs have two
// or more players (checked November 2026). Players = team sizes seen in runs.
const BOARDS = [
  {
    game: "Left 4 Dead 2",
    url: `${SRC}/l4d2`,
    categories: [
      { name: "Main Campaigns Co-op", url: `${SRC}/l4d2?h=main-campaigns-co-op&x=vdo3l9dp` },
      { name: "All Campaigns Co-op", url: `${SRC}/l4d2?h=all-campaigns-co-op&x=ndx4v052` },
      { name: "Per-map Co-op", url: `${SRC}/l4d2/levels?h=co-op-any-difficulty&x=824ql3k5` },
    ],
    players: "2 to 4",
  },
  {
    game: "Left 4 Dead",
    url: `${SRC}/l4d`,
    categories: [
      { name: "Original Campaigns Co-op", url: `${SRC}/l4d?h=original-campaigns-co-op&x=zd3y93y2` },
      { name: "All Campaigns Co-op", url: `${SRC}/l4d?h=all-campaigns-co-op&x=xd1gj7d8` },
      { name: "Per-map Co-op", url: `${SRC}/l4d/levels?h=co-op&x=rkll5rkn` },
    ],
    players: "2 to 4",
  },
  {
    game: "Sven Co-op",
    url: `${SRC}/sven_coop`,
    categories: [
      { name: "Half-Life", url: `${SRC}/sven_coop?h=half-life&x=7kj3v4g2` },
      { name: "Opposing Force", url: `${SRC}/sven_coop?h=opposing-force&x=wk6np6e2` },
      { name: "Blue Shift", url: `${SRC}/sven_coop?h=blue-shift&x=n2yoqxed` },
    ],
    players: "2 to 6",
  },
  {
    game: "Killing Floor 2",
    url: `${SRC}/killing_floor_2`,
    categories: [
      { name: "2 Players", url: `${SRC}/killing_floor_2/levels?h=2-players&x=z277n542` },
      { name: "3 Players", url: `${SRC}/killing_floor_2/levels?h=3-players&x=ndxpjrv2` },
      { name: "4 Players", url: `${SRC}/killing_floor_2/levels?h=4-players&x=w201peok` },
      { name: "6 Players", url: `${SRC}/killing_floor_2/levels?h=6-players&x=vdoq0p9k` },
    ],
    players: "2 to 6",
  },
  {
    game: "Valheim",
    url: `${SRC}/valheim`,
    categories: [
      { name: "Multiplayer Individual Boss", url: `${SRC}/valheim?h=multiplayer-individual-boss&x=mkevrgx2` },
    ],
    players: "2 to 10",
  },
  {
    game: "Counter-Strike: Global Offensive",
    url: `${SRC}/csgo`,
    categories: [
      { name: "Gun Range (Co-op)", url: `${SRC}/csgo?h=gun-range-co-op&x=n2yo398d` },
      { name: "Weapons Course (Co-op)", url: `${SRC}/csgo?h=weapons-course-co-op&x=9kvyyn8k` },
    ],
    players: "2",
  },
  {
    game: "Counter-Strike 2",
    url: `${SRC}/cs2`,
    categories: [{ name: "Wingman Duo", url: `${SRC}/cs2?h=wingman-duo&x=vdo9q11d` }],
    players: "2",
  },
  {
    game: "SCP: Secret Laboratory",
    url: `${SRC}/scpsl`,
    categories: [{ name: "Co-op", url: `${SRC}/scpsl?h=co-op&x=5dw764ek` }],
    players: "2 to 4",
  },
];

const STEPS = [
  {
    Icon: Gamepad2,
    title: "Track the game",
    body: "Add a co-op game to a channel in the dashboard. New verified runs post there with the time, the place and a link.",
  },
  {
    Icon: Filter,
    title: "Keep only the co-op categories",
    body: "Use the category filter to post only the multiplayer categories, so solo runs of the same game stay out of the channel.",
  },
  {
    Icon: AtSign,
    title: "Every runner gets the credit",
    body: "The post names every player in the run. Runners who linked their speedrun.com account get an @mention.",
  },
];

const FAQ = [
  {
    q: "Does every runner in a co-op run get mentioned?",
    a: "Yes, if they linked their speedrun.com account to speedrun.watch. Runners who have not linked are still named in the post, just without the @mention.",
  },
  {
    q: "Can I post only co-op runs from a game that also has solo categories?",
    a: "Yes. Pick the co-op categories with the category filter on that game. Other categories will not post in that channel.",
  },
  {
    q: "Can I follow one co-op team?",
    a: "Yes. Use the runner filter, or a personal runner feed, to post only runs that include the runners you pick.",
  },
  {
    q: "My co-op game is not in the list above. Does it still work?",
    a: "Yes. The list above is just a few popular leaderboards. Any game on speedrun.com works the same way.",
  },
];

// Example post, same shape as the bot's real embed (backend/bot/src/bot.js
// getEmbed). Runner and moderator names are made up.
const EXAMPLE = {
  mentions: ["@Kestrel", "@mothwing"],
  embedTitle: "Kestrel·🇫🇷, mothwing·🇨🇦, Dax·🇩🇪 and Lumi·🇧🇷 set a new WR in Main Campaigns Co-op!",
  title: "Main Campaigns Co-op - 1h 52m 07s",
  game: "Left 4 Dead 2",
  fields: [
    { name: "Type", value: "Full Game" },
    { name: "Category", value: "Main Campaigns Co-op" },
    { name: "Place", value: "1st" },
    { name: "\u200B", value: "Watch on YouTube", link: true },
  ],
  footer: "Approved by Vexa • www.speedrun.watch",
};

const CoopEmbedPreview = () => (
  <figure className="mb-12">
    <div className="rounded-lg overflow-hidden border border-white/5 bg-discord-dark p-4">
      {EXAMPLE.mentions.length > 0 && (
        <p className="ml-[52px] mb-1 text-sm text-gray-200">
          <Twemoji text="⚡" />{" "}
          {EXAMPLE.mentions.map((m) => (
            <span key={m} className="mr-1 rounded bg-discord-blurple/30 px-1 text-[#c9cdfb]">
              {m}
            </span>
          ))}
        </p>
      )}
      <div className="flex items-start">
        <img src="/favicon-96x96.png" alt="" className="w-10 h-10 rounded-full mr-3 shrink-0" />
        <div className="min-w-0 w-full">
          <div className="flex items-center mb-1">
            <span className="font-medium text-white mr-2">speedrun.watch</span>
            <span className="bg-blue-600/90 text-[10px] font-medium px-1.5 py-0.5 rounded text-white">APP</span>
          </div>
          <div className="border-l-4 border-green-500/70 bg-discord-darker/60 rounded-r pl-3 pr-3 py-3">
            <p className="flex items-start gap-2 mb-2 text-sm font-medium text-white">
              <Trophy className="w-4 h-4 text-yellow-500 mt-0.5 shrink-0" aria-hidden="true" />
              <span>
                <Twemoji text={EXAMPLE.embedTitle} />
              </span>
            </p>
            <p className="mb-1 font-bold text-blue-400">{EXAMPLE.title}</p>
            <p className="mb-3 text-sm text-white">{EXAMPLE.game}</p>
            <dl className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-3 text-sm">
              {EXAMPLE.fields.map(({ name, value, link }) => (
                <div key={value}>
                  <dt className="text-gray-400">{name}</dt>
                  <dd className={link ? "text-blue-400" : "text-gray-200"}>{value}</dd>
                </div>
              ))}
            </dl>
            <p className="pt-2 border-t border-white/5 text-xs text-gray-400">{EXAMPLE.footer}</p>
          </div>
        </div>
      </div>
    </div>
    <figcaption className="mt-2 text-sm text-gray-500">
      Example post for a 4-player run. Runners who linked their speedrun.com account get the @mention above the post.
    </figcaption>
  </figure>
);

const linkClass = "text-blue-400 hover:text-blue-300 underline underline-offset-2";

const GuideCoopRuns = () => {
  return (
    <div className="min-h-screen bg-discord-darker text-white flex flex-col">
      <Seo title={TITLE} description={DESCRIPTION} url={URL} type="article" />
      <GuideJsonLd
        headline="Co-op speedruns in Discord: the whole team in one post"
        description={DESCRIPTION}
        url={URL}
        breadcrumbName="Co-op speedruns"
        faq={FAQ}
      />

      <header className="bg-discord-dark py-4 border-b border-gray-800">
        <div className="container mx-auto flex justify-between items-center">
          <Link to="/" className="flex items-center space-x-2 hover:opacity-80 transition-opacity">
            <Bell className="w-6 h-6 text-discord-blurple" />
            <span className="text-xl font-bold bg-gradient-to-r from-discord-blurple to-discord-fuchsia bg-clip-text text-transparent">
              speedrun.watch
            </span>
          </Link>
        </div>
      </header>

      <main className="flex-1">
        <div className="container mx-auto py-8">
          <Link to="/guides">
            <Button variant="ghost" className="mb-6 hover:bg-discord-dark/50">
              <ArrowLeft className="w-5 h-5 mr-2" />
              All guides
            </Button>
          </Link>

          <article className="max-w-3xl mx-auto">
            <p className="text-sm font-semibold uppercase tracking-wider text-discord-blurple mb-3">Guide</p>
            <h1 className="text-3xl md:text-4xl font-bold mb-4 text-balance">Co-op speedruns</h1>
            <p className="text-lg text-gray-300 leading-relaxed mb-3">
              A co-op run is a team effort, so the post in your Discord should show the whole team.
            </p>
            <p className="text-gray-400 leading-relaxed mb-8">
              When a co-op run gets verified on speedrun.com, speedrun.watch posts it with every runner in the
              title, each with their country flag, and @mentions the ones who linked their account. Two players or
              ten, nobody gets left out.
            </p>

            <CoopEmbedPreview />

            <h2 className="text-2xl font-semibold mb-5">Popular co-op leaderboards on speedrun.com</h2>
            <p className="text-gray-400 leading-relaxed mb-5">
              In these categories on speedrun.com, most verified runs are played as a team. You can track any of
              them, or any other game, with speedrun.watch.
            </p>
            <div className="overflow-x-auto mb-12">
              <table className="w-full text-sm text-left">
                <thead className="text-gray-400 border-b border-gray-700">
                  <tr>
                    <th className="py-2 pr-4 font-semibold">Game</th>
                    <th className="py-2 pr-4 font-semibold">Co-op categories</th>
                    <th className="py-2 font-semibold whitespace-nowrap">Players</th>
                  </tr>
                </thead>
                <tbody>
                  {BOARDS.map(({ game, url, categories, players }) => (
                    <tr key={game} className="border-b border-gray-800 align-top">
                      <td className="py-2 pr-4 font-medium">
                        <a href={url} target="_blank" rel="noopener noreferrer" className="text-white hover:underline underline-offset-2">
                          {game}
                        </a>
                      </td>
                      <td className="py-2 pr-4 text-gray-400">
                        {categories.map((c, i) => (
                          <span key={c.name}>
                            {i > 0 && ", "}
                            <a href={c.url} target="_blank" rel="noopener noreferrer" className={linkClass}>
                              {c.name}
                            </a>
                          </span>
                        ))}
                      </td>
                      <td className="py-2 text-gray-300 whitespace-nowrap tabular-nums">{players}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h2 className="text-2xl font-semibold mb-5">Post co-op runs to Discord</h2>
            <ol className="space-y-3 mb-4">
              {STEPS.map(({ Icon, title, body }, i) => (
                <li key={title} className="bg-discord-dark rounded-lg p-5 flex gap-4">
                  <span className="w-9 h-9 rounded-full bg-discord-blurple text-white font-bold flex items-center justify-center shrink-0 tabular-nums">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="font-semibold text-white flex items-center gap-2 mb-1">
                      <Icon className="w-4 h-4 text-discord-blurple" aria-hidden="true" />
                      {title}
                    </h3>
                    <p className="text-sm text-gray-400 leading-relaxed">{body}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="text-gray-400 leading-relaxed mb-12">
              Set it up in the{" "}
              <Link to="/dashboard" className={linkClass}>
                dashboard
              </Link>
              . New here? First{" "}
              <a href={getDiscordBotInviteUrl()} target="_blank" rel="noopener noreferrer" className={linkClass}>
                add the bot to your server
              </a>
              .
            </p>

            <h2 className="text-2xl font-semibold mb-5">FAQ</h2>
            <div className="space-y-4 mb-12">
              {FAQ.map(({ q, a }) => (
                <div key={q} className="bg-discord-dark rounded-lg p-5">
                  <h3 className="font-semibold text-white mb-1">{q}</h3>
                  <p className="text-sm text-gray-400 leading-relaxed">{a}</p>
                </div>
              ))}
            </div>

            <p className="text-sm text-gray-400 leading-relaxed mb-4">
              Tip: running as a team? A dedicated server keeps the ping fair for everyone. You can start one by
              the hour on{" "}
              <a href={HOSTING_URL} target="_blank" rel="noopener" className={linkClass}>
                2hours.gg
              </a>{" "}
              (made by the same developer as speedrun.watch).
            </p>

            <p className="text-sm text-gray-400 leading-relaxed mb-12">
              Related:{" "}
              <Link to="/guides/personal-feed" className={linkClass}>
                personal runner feed
              </Link>{" "}
              &middot;{" "}
              <Link to="/guides/runner-role" className={linkClass}>
                the Runner role
              </Link>{" "}
              &middot;{" "}
              <Link to="/guides" className={linkClass}>
                all guides
              </Link>
            </p>

            <div className="bg-discord-dark rounded-lg p-6 sm:p-8 text-center">
              <h2 className="text-xl font-semibold mb-2">Add speedrun.watch to your server</h2>
              <p className="text-gray-400 mb-5 max-w-md mx-auto">
                It is free. Co-op runs, solo runs and world records, all posted for you.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <a href={getDiscordBotInviteUrl()} target="_blank" rel="noopener noreferrer">
                  <Button className="bg-discord-blurple hover:bg-discord-blurple/90 text-white w-full sm:w-auto">
                    Add to Discord
                  </Button>
                </a>
                <Link to="/dashboard">
                  <Button variant="outline" className="bg-transparent text-gray-100 border-gray-600 hover:bg-discord-darker hover:text-white w-full sm:w-auto">
                    Open dashboard
                  </Button>
                </Link>
              </div>
            </div>
          </article>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default GuideCoopRuns;
