// route.ts - Add this right after imports
import NextAuth, { type NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";

export const authOptions: NextAuthOptions = {
    // authentication method (ex: OAuth or manual auth mechanism)
    providers: [  
        SpotifyProvider({
            authorization:
                'https://accounts.spotify.com/authorize?scope=user-read-email,playlist-read-private,playlist-modify-private,playlist-modify-public,user-top-read',
            clientId: process.env.SPOTIFY_CLIENT_ID || '',
            clientSecret: process.env.SPOTIFY_CLIENT_SECRET || '',
        }),
    ],
    pages: {
        signIn:"/", // sign in happens at landing page
        signOut:"/",
        error:"/",  // if error occurs, redirect back to homepage
    },
    callbacks: {
        async jwt({ token, account }) {
            if(account){
                token.access_token = account.access_token;
            }
            return token;
        },
        async session({ session, token }) {
            return {
                ...session,
                token
            };
        },
    }
}


const handler = NextAuth(authOptions);

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      authorization: {
        params: {
          scope: "openid email profile https://www.googleapis.com/auth/youtube https://www.googleapis.com/auth/youtube.force-ssl",
            // scope: "openid email profile",
        },
      },
    }),
    // ... spotify provider
  ],
  
  callbacks: {
    async signIn({ user, account, profile }) {
      console.log('🔍 SIGN IN CALLBACK - User:', user?.email);
      console.log('🔍 SIGN IN CALLBACK - Account provider:', account?.provider);
      return true;
    },
    
    async jwt({ token, account }) {
      if (account) {
        console.log('🔍 JWT CALLBACK - OAuth account received');
        token.access_token = account.access_token;
        token.provider = account.provider;
      }
      return token;
    },
    
    async session({ session, token }) {
      console.log('🔍 SESSION CALLBACK - Session created for:', session.user?.email);
      return {
        ...session,
        accessToken: token.access_token,
        provider: token.provider,
      };
    },
  },
  
  pages: {
    signIn: "/",
    signOut: "/",
    error: "/", // Consider creating /auth/error page
  },
  
  debug: true, // Enable debug mode
  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };