// src/app/api/auth/[...nextauth]/route.ts
import NextAuth, { type NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import SpotifyProvider from "next-auth/providers/spotify";

export const authOptions: NextAuthOptions = {
  providers: [
    // Spotify OAuth
    SpotifyProvider({
      authorization:
        "https://accounts.spotify.com/authorize?scope=user-read-email,playlist-read-private,playlist-modify-private,playlist-modify-public,user-top-read",
      clientId: process.env.SPOTIFY_CLIENT_ID || "",
      clientSecret: process.env.SPOTIFY_CLIENT_SECRET || "",
    }),

    // Google OAuth (with YouTube scopes)
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      authorization: {
        params: {
          scope:
            "openid email profile https://www.googleapis.com/auth/youtube https://www.googleapis.com/auth/youtube.force-ssl",
          // scope: "openid email profile",
        },
      },
    }),
  ],

  pages: {
    signIn: "/",   // sign in happens at landing page
    signOut: "/",  // sign out back to homepage
    error: "/",    // redirect back to homepage on error
  },

  callbacks: {
    async signIn({ user, account }) {
      console.log("🔍 SIGN IN CALLBACK - User:", user?.email);
      console.log("🔍 SIGN IN CALLBACK - Account provider:", account?.provider);
      return true;
    },

    async jwt({ token, account }) {
      if (account) {
        console.log("🔍 JWT CALLBACK - OAuth account received");
        // attach provider + access token from whichever provider (Google/Spotify)
        // @ts-expect-error – next-auth's Account type doesn't include access_token by default
        token.access_token = account.access_token;
        token.provider = account.provider;
      }
      return token;
    },

    async session({ session, token }) {
      console.log(
        "🔍 SESSION CALLBACK - Session created for:",
        session.user?.email
      );
      return {
        ...session,
        accessToken: (token as any).access_token,
        provider: (token as any).provider,
      };
    },
  },

  debug: true,
  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
