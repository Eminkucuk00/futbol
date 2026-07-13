export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, password } = body;

    if (!name || !email || !password) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json({ error: "Bu e-posta adresi zaten kullanımda." }, { status: 400 });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create user and a default team in a transaction
    const result = await prisma.$transaction(async (tx: any) => {
      const newUser = await tx.user.create({
        data: {
          name,
          email,
          passwordHash,
        },
      });

      // Create initial team
      const newTeam = await tx.team.create({
        data: {
          name: `${name} FC`,
          budget: 100000000.0, // 100M initial budget
          formation: "4-3-3",
          userId: newUser.id,
        },
      });

      // Distribute a few random free agents/players to the team to start with
      const freePlayers = await tx.player.findMany({
        where: { teamId: null },
        take: 11,
      });

      if (freePlayers.length > 0) {
        await tx.player.updateMany({
          where: { id: { in: freePlayers.map((p: any) => p.id) } },
          data: { teamId: newTeam.id },
        });
      }

      return newUser;
    });

    return NextResponse.json({ success: true, userId: result.id });
  } catch (error: any) {
    console.error("Registration error:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
