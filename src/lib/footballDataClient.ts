export interface FootballDataPlayer {
  id: number;
  name: string;
  position: string;
  dateOfBirth: string;
  nationality: string;
}

export interface FootballDataTeam {
  id: number;
  name: string;
  shortName: string;
  tla: string;
  crest: string;
  squad: FootballDataPlayer[];
}

const MOCK_TEAMS: FootballDataTeam[] = [
  {
    id: 81,
    name: "FC Barcelona",
    shortName: "Barça",
    tla: "FCB",
    crest: "https://crests.football-data.org/81.png",
    squad: [
      { id: 371, name: "Marc-André ter Stegen", position: "Goalkeeper", dateOfBirth: "1992-04-30", nationality: "Germany" },
      { id: 372, name: "Ronald Araújo", position: "Defender", dateOfBirth: "1999-03-07", nationality: "Uruguay" },
      { id: 373, name: "Jules Koundé", position: "Defender", dateOfBirth: "1998-11-12", nationality: "France" },
      { id: 374, name: "Frenkie de Jong", position: "Midfielder", dateOfBirth: "1997-05-12", nationality: "Netherlands" },
      { id: 375, name: "Pedri", position: "Midfielder", dateOfBirth: "2002-11-25", nationality: "Spain" },
      { id: 376, name: "Gavi", position: "Midfielder", dateOfBirth: "2004-08-05", nationality: "Spain" },
      { id: 377, name: "Robert Lewandowski", position: "Offence", dateOfBirth: "1988-08-21", nationality: "Poland" },
      { id: 378, name: "Lamine Yamal", position: "Offence", dateOfBirth: "2007-07-13", nationality: "Spain" },
      { id: 379, name: "Raphinha", position: "Offence", dateOfBirth: "1996-12-14", nationality: "Brazil" },
    ],
  },
  {
    id: 86,
    name: "Real Madrid CF",
    shortName: "Real Madrid",
    tla: "RMA",
    crest: "https://crests.football-data.org/86.png",
    squad: [
      { id: 381, name: "Thibaut Courtois", position: "Goalkeeper", dateOfBirth: "1992-05-11", nationality: "Belgium" },
      { id: 382, name: "Antonio Rüdiger", position: "Defender", dateOfBirth: "1993-03-03", nationality: "Germany" },
      { id: 383, name: "Éder Militão", position: "Defender", dateOfBirth: "1998-01-18", nationality: "Brazil" },
      { id: 384, name: "Jude Bellingham", position: "Midfielder", dateOfBirth: "2003-06-29", nationality: "England" },
      { id: 385, name: "Federico Valverde", position: "Midfielder", dateOfBirth: "1998-07-22", nationality: "Uruguay" },
      { id: 386, name: "Luka Modrić", position: "Midfielder", dateOfBirth: "1985-09-09", nationality: "Croatia" },
      { id: 387, name: "Vinícius Júnior", position: "Offence", dateOfBirth: "2000-07-12", nationality: "Brazil" },
      { id: 388, name: "Kylian Mbappé", position: "Offence", dateOfBirth: "1998-12-20", nationality: "France" },
      { id: 389, name: "Rodrygo", position: "Offence", dateOfBirth: "2001-01-09", nationality: "Brazil" },
    ],
  },
  {
    id: 65,
    name: "Manchester City FC",
    shortName: "Man City",
    tla: "MCI",
    crest: "https://crests.football-data.org/65.png",
    squad: [
      { id: 391, name: "Ederson", position: "Goalkeeper", dateOfBirth: "1993-08-17", nationality: "Brazil" },
      { id: 392, name: "Rúben Dias", position: "Defender", dateOfBirth: "1997-05-14", nationality: "Portugal" },
      { id: 393, name: "John Stones", position: "Defender", dateOfBirth: "1994-05-28", nationality: "England" },
      { id: 394, name: "Rodri", position: "Midfielder", dateOfBirth: "1996-06-22", nationality: "Spain" },
      { id: 395, name: "Kevin De Bruyne", position: "Midfielder", dateOfBirth: "1991-06-28", nationality: "Belgium" },
      { id: 396, name: "Bernardo Silva", position: "Midfielder", dateOfBirth: "1994-08-10", nationality: "Portugal" },
      { id: 397, name: "Erling Haaland", position: "Offence", dateOfBirth: "2000-07-21", nationality: "Norway" },
      { id: 398, name: "Phil Foden", position: "Offence", dateOfBirth: "2000-05-28", nationality: "England" },
      { id: 399, name: "Jeremy Doku", position: "Offence", dateOfBirth: "2002-05-27", nationality: "Belgium" },
    ],
  },
];

export async function fetchTeamsAndSquads(competitionCode = "PD"): Promise<FootballDataTeam[]> {
  const apiKey = process.env.FOOTBALL_DATA_API_KEY;
  
  if (!apiKey) {
    console.warn("FOOTBALL_DATA_API_KEY not found. Using mock data instead.");
    return MOCK_TEAMS;
  }

  try {
    const response = await fetch(`https://api.football-data.org/v4/competitions/${competitionCode}/teams`, {
      headers: {
        "X-Auth-Token": apiKey,
      },
    });

    if (!response.ok) {
      throw new Error(`football-data.org API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.teams.map((team: any) => ({
      id: team.id,
      name: team.name,
      shortName: team.shortName,
      tla: team.tla,
      crest: team.crest,
      squad: (team.squad || []).map((p: any) => ({
        id: p.id,
        name: p.name,
        position: p.position,
        dateOfBirth: p.dateOfBirth,
        nationality: p.nationality,
      })),
    }));
  } catch (error) {
    console.error("Failed to fetch from football-data.org, using fallback mock data:", error);
    return MOCK_TEAMS;
  }
}
