import Fuse from "fuse.js";
import { PlayerIdentity } from "@prisma/client";

function sameDate(d1: Date | string | null | undefined, d2: Date | string | null | undefined): boolean {
  if (!d1 || !d2) return false;
  const date1 = new Date(d1);
  const date2 = new Date(d2);
  return (
    date1.getUTCFullYear() === date2.getUTCFullYear() &&
    date1.getUTCMonth() === date2.getUTCMonth() &&
    date1.getUTCDate() === date2.getUTCDate()
  );
}

export function matchTransfermarktProfile(
  player: { name: string; birthDate?: Date | null },
  identityDb: PlayerIdentity[]
): string | null {
  if (!identityDb || identityDb.length === 0) return null;

  const fuse = new Fuse(identityDb, { keys: ["name"], threshold: 0.3 });
  const candidates = fuse.search(player.name);

  const match = candidates.find(c =>
    !player.birthDate || sameDate(c.item.birthDate, player.birthDate)
  );

  return match?.item.transfermarktUrl ?? null;
}

export function transfermarktSearchUrl(playerName: string): string {
  const query = encodeURIComponent(playerName);
  return `https://www.transfermarkt.com/schnellsuche/ergebnis/schnellsuche?query=${query}`;
}
