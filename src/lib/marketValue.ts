import { Player } from "@prisma/client";

const POSITION_BASE_VALUE: Record<string, number> = {
  Goalkeeper: 5000000,
  Defender: 8000000,
  Midfielder: 10000000,
  Offence: 12000000,
  Forward: 12000000,
};

function ageCurve(age: number): number {
  if (age < 18) return 0.5;
  if (age >= 18 && age <= 23) {
    return 0.6 + (age - 18) * 0.08; // 0.6 to 1.0
  }
  if (age >= 24 && age <= 29) {
    return 1.1; // Peak age factor
  }
  if (age >= 30 && age <= 34) {
    return Math.max(0.4, 1.0 - (age - 29) * 0.1); // 0.9 down to 0.5
  }
  return Math.max(0.1, 0.4 - (age - 34) * 0.08); // Decline after 34
}

function contractDecay(contractUntil: Date | null): number {
  if (!contractUntil) return 1.0;
  
  const now = new Date();
  const timeDiff = contractUntil.getTime() - now.getTime();
  const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
  
  if (daysDiff <= 0) return 0.2; // Contract expired
  if (daysDiff < 180) return 0.5; // Less than 6 months
  if (daysDiff < 365) return 0.7; // Less than 1 year
  if (daysDiff < 730) return 0.9; // Less than 2 years
  return 1.0; // 2+ years
}

export function calculateMarketValue(player: Omit<Player, "marketValue">): number {
  const position = player.position || "Midfielder";
  const base = POSITION_BASE_VALUE[position] || 10000000;
  
  const ageFactor = ageCurve(player.age);
  const perfFactor = 1 + (player.rating - 70) * 0.03;
  const minutesFactor = Math.min(player.minutesPlayed / 2500, 1.2);
  const contractFactor = contractDecay(player.contractUntil);

  const calculatedValue = base * ageFactor * perfFactor * minutesFactor * contractFactor;
  
  return Math.max(100000, Math.round(calculatedValue)); // Minimum value 100,000
}
