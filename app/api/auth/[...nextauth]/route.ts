import NextAuth from "next-auth";
import Discord from "next-auth/providers/discord";
import { logDiscordAuthAttempt } from "@/lib/auth-logs";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Discord({
      issuer: "https://discord.com",
    }),
  ],
  callbacks: {
    async signIn({ profile }) {
      const allowedUserId = process.env.DISCORD_ADMIN_ID?.trim();
      const userId = profile?.id ? String(profile.id) : "inconnu";
      const username =
        typeof profile?.username === "string"
          ? profile.username
          : typeof profile?.global_name === "string"
            ? profile.global_name
            : "inconnu";

      if (!allowedUserId) {
        console.warn("[Controle Securité] DISCORD_ADMIN_ID non configuré");
        await logDiscordAuthAttempt({
          discordId: userId,
          username,
          status: "denied",
        });
        return false;
      }

      const isAuthorized = userId === allowedUserId;

      await logDiscordAuthAttempt({
        discordId: userId,
        username,
        status: isAuthorized ? "success" : "denied",
      });

      if (isAuthorized) {
        console.log(`[Admin Connecté] : ${username} (${userId})`);
        return true;
      }

      console.log(`[Controle Securité] : ${username} (${userId})`);
      return false;
    },
  },
  pages: {
    signIn: "/",
    error: "/error",
  },
});

export const { GET, POST } = handlers;