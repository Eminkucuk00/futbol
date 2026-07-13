/**
 * Position name translations and utilities
 */

const POSITION_TR: Record<string, string> = {
  Goalkeeper: "Kaleci",
  Defender: "Defans",
  Midfielder: "Orta Saha",
  Offence: "Forvet",
  Forward: "Forvet",
};

export function positionToTurkish(position: string): string {
  return POSITION_TR[position] || position;
}

/**
 * Format market value for display
 */
export function formatMarketValue(value: number | string): string {
  const num = Number(value);
  if (num >= 1_000_000) {
    return `€${(num / 1_000_000).toFixed(1)}M`;
  }
  if (num >= 1_000) {
    return `€${(num / 1_000).toFixed(0)}K`;
  }
  return `€${num.toLocaleString("tr-TR")}`;
}

/**
 * Format date for Turkish locale display
 */
export function formatDateTR(date: Date | string | null | undefined): string {
  if (!date) return "Belirsiz";
  return new Date(date).toLocaleDateString("tr-TR");
}
