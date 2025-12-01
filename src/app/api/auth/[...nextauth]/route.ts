import NextAuth, { type NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import SpotifyProvider from "next-auth/providers/spotify";

const NEXTAUTH_BASE_URL = process.env.NEXTAUTH_URL ?? "http://localhost:3000";
const SPOTIFY_REDIRECT_URI =
  process.env.SPOTIFY_REDIRECT_URI ??
  `${NEXTAUTH_BASE_URL}/api/auth/callback/spotify`;

export const authOptions: NextAuthOptions = {
  providers: [
    SpotifyProvider({
      authorization: {
        params: {
          scope:
            "user-read-email playlist-read-private playlist-modify-private playlist-modify-public user-top-read",
          redirect_uri: SPOTIFY_REDIRECT_URI,
        },
      },
      clientId: process.env.SPOTIFY_CLIENT_ID ?? "",
      clientSecret: process.env.SPOTIFY_CLIENT_SECRET ?? "",
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      authorization: {
        params: {
          scope:
            "openid email profile https://www.googleapis.com/auth/youtube https://www.googleapis.com/auth/youtube.force-ssl",
        },
      },
    }),
    // ... spotify provider
  ],
  
  callbacks: {
    async signIn({ user, account }) {
      console.log("🔍 SIGN IN CALLBACK - User:", user?.email);
      console.log("🔍 SIGN IN CALLBACK - Account provider:", account?.provider);
    async signIn({ user, account }) {
      console.log("🔍 SIGN IN CALLBACK - User:", user?.email);
      console.log("🔍 SIGN IN CALLBACK - Account provider:", account?.provider);
      return true;
    },
    
    async jwt({ token, account }) {
      if (account) {
        token.access_token = account.access_token;
        token.provider = account.provider;
      }
      return token;
    },
    async session({ session, token }) {
      console.log('🔍 SESSION CALLBACK - Session created for:', session.user?.email);
      return {
        ...session,
        token,
        accessToken: token.access_token,
        provider: token.provider,
      };
    },
  },
  pages: {
    signIn: "/",
    signOut: "/",
    error: "/",
  },
  debug: true,
  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };

