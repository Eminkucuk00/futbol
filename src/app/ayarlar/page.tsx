import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import SettingsClient from "./SettingsClient";

export const metadata = {
  title: "Kulüp Ayarları - ProKadro",
  description: "Kulüp ismi ve teknik direktör profil bilgileri.",
};

export default async function AyarlarPage() {
  const session = await auth();

  if (!session || !session.user?.id) {
    redirect("/login");
  }

  // Fetch user profile and team
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
  });

  if (!user) {
    redirect("/login?error=SessionExpired");
  }

  const team = await prisma.team.findFirst({
    where: { userId: session.user.id },
  });

  if (!team) {
    redirect("/dashboard");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-black tracking-tight text-white">Ayarlar</h1>
        <p className="text-sm text-slate-400 mt-1">
          Kişisel profilinizi ve kulüp kimlik ayarlarınızı bu sayfadan güncelleyebilirsiniz.
        </p>
      </div>

      <SettingsClient
        initialName={user.name}
        initialTeamName={team.name}
      />
    </div>
  );
}
