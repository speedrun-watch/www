// Discord permission names the API reports in botAccess.missing, as Discord
// shows them in its UI.
const PERMISSION_LABELS: Record<string, string> = {
  VIEW_CHANNEL: "View Channel",
  SEND_MESSAGES: "Send Messages",
  EMBED_LINKS: "Embed Links",
};

export function describeMissing(missing: string[]): string {
  return missing.map((name) => PERMISSION_LABELS[name] ?? name).join(", ");
}
