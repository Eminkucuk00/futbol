import https from "https";
import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/prisma";

function parseCSVLine(line: string) {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

function mapPosition(pos: string): string {
  // Take first position if multiple are listed, e.g. "CAM, CM" -> "CAM"
  const cleanPos = pos.split(",")[0].trim().toUpperCase();
  if (cleanPos === "GK") return "Goalkeeper";
  if (["CB", "LB", "RB", "LCB", "RCB", "LWB", "RWB"].includes(cleanPos)) return "Defender";
  if (["CM", "CDM", "CAM", "LM", "RM", "LCM", "RCM", "LDM", "RDM"].includes(cleanPos)) return "Midfielder";
  return "Offence"; // ST, CF, LW, RW, LF, RF, LS, RS
}

async function main() {
  console.log("Downloading EAFC 26 players CSV dataset (approx 15MB)...");

  // Fetch the CSV file from EAFC 26 database hub
  const csvData = await new Promise<string>((resolve, reject) => {
    https.get("https://raw.githubusercontent.com/ismailoksuz/EAFC26-DataHub/main/data/players.csv", (res) => {
      let body = "";
      res.on("data", (chunk) => {
        body += chunk;
      });
      res.on("end", () => {
        resolve(body);
      });
      res.on("error", (err) => {
        reject(err);
      });
    });
  });

  console.log("Parsing EAFC 26 CSV data...");
  const lines = csvData.split(/\r?\n/);

  // Clean the database
  console.log("Cleaning database...");
  await prisma.lineupPosition.deleteMany({});
  await prisma.lineup.deleteMany({});
  await prisma.transfer.deleteMany({});
  await prisma.player.deleteMany({});
  await prisma.team.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.playerIdentity.deleteMany({});

  // Create default user
  const passwordHash = bcrypt.hashSync("password123", 10);
  const defaultUser = await prisma.user.create({
    data: {
      email: "admin@futbol.com",
      name: "Teknik Direktör",
      passwordHash,
    },
  });

  // Create default team
  const defaultTeam = await prisma.team.create({
    data: {
      name: "Şampiyon FC",
      budget: 150000000.0,
      formation: "4-3-3",
      userId: defaultUser.id,
    },
  });

  const playersToInsert: any[] = [];
  const identitiesToInsert: any[] = [];
  const processedExternalIds = new Set<string>();

  console.log(`Processing ${lines.length - 1} raw EAFC 26 player rows...`);

  // Skip line 0 (headers)
  for (let i = 1; i < lines.length; i++) {
    if (!lines[i]) continue;
    const parts = parseCSVLine(lines[i]);
    if (parts.length < 25) continue;

    const externalId = parts[0];
    if (processedExternalIds.has(externalId)) continue;

    const shortName = parts[5];
    const longName = parts[6] || shortName;
    const rawPositions = parts[7] || "ST";
    const overall = parseInt(parts[8]) || 70;
    const valueEur = parseFloat(parts[10]) || 0;
    const age = parseInt(parts[12]) || 25;
    const dobString = parts[13];
    const photoUrl = parts[parts.length - 1] || null;

    // Filter overall >= 60 to populate all active European & Turkish leagues players
    if (overall >= 60) {
      const birthDate = dobString ? new Date(dobString) : null;
      const position = mapPosition(rawPositions);

      playersToInsert.push({
        externalId,
        name: longName,
        position,
        age,
        birthDate,
        rating: overall,
        marketValue: valueEur,
        photoUrl,
        teamId: defaultTeam.id, // Put directly in the starting player pool
      });

      identitiesToInsert.push({
        name: longName,
        birthDate,
        transfermarktUrl: `https://www.transfermarkt.com/${longName.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-")}/profil/spieler/${externalId}`,
      });

      processedExternalIds.add(externalId);
    }
  }

  console.log(`Inserting ${playersToInsert.length} EAFC 26 players (overall >= 60) into database...`);
  
  // Insert in batches of 100 for SQLite compatibility
  const batchSize = 100;
  for (let i = 0; i < playersToInsert.length; i += batchSize) {
    const batch = playersToInsert.slice(i, i + batchSize);
    await prisma.player.createMany({
      data: batch,
    });
  }

  console.log(`Inserting ${identitiesToInsert.length} player identities for search...`);
  for (let i = 0; i < identitiesToInsert.length; i += batchSize) {
    const batch = identitiesToInsert.slice(i, i + batchSize);
    await prisma.playerIdentity.createMany({
      data: batch,
    });
  }

  console.log("Seeding completed successfully with EAFC 26 data!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
