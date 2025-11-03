// route.ts - Add this right after imports
import NextAuth, { type NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";

// DEBUG: Check environment variables
console.log('🔍 === NextAuth Environment Check ===');
console.log('GOOGLE_CLIENT_ID:', process.env.GOOGLE_CLIENT_ID ? '✅ SET' : '❌ MISSING');
console.log('GOOGLE_CLIENT_SECRET:', process.env.GOOGLE_CLIENT_SECRET ? '✅ SET' : '❌ MISSING');
console.log('NEXTAUTH_URL:', process.env.NEXTAUTH_URL || '❌ MISSING');
console.log('NEXTAUTH_SECRET:', process.env.NEXTAUTH_SECRET ? '✅ SET' : '❌ MISSING');
console.log('Client ID:', process.env.GOOGLE_CLIENT_ID);
console.log('Client Secret length:', process.env.GOOGLE_CLIENT_SECRET);
console.log('NextAuth URL:', process.env.NEXTAUTH_URL);
console.log('====================================');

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