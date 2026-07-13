import { transfermarktSearchUrl } from "@/lib/matchTransfermarkt";

interface PlayerLinkProps {
  player: {
    name: string;
    transfermarktUrl?: string | null;
  };
  className?: string;
}

export function PlayerLink({ player, className = "" }: PlayerLinkProps) {
  const href = player.transfermarktUrl ?? transfermarktSearchUrl(player.name);
  
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`hover:underline hover:text-emerald-400 transition-colors text-slate-100 font-semibold cursor-pointer ${className}`}
    >
      {player.name}
    </a>
  );
}
