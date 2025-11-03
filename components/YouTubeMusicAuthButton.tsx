// YouTubeMusicAuthButton.tsx - Updated version
'use client';

import { signIn } from "next-auth/react";

export default function YouTubeMusicAuthButton() {
  const handleSignIn = async (e: React.MouseEvent) => {
    e.preventDefault();
    console.log('1. YouTube Music sign-in initiated');
    
    try {
      console.log('2. Calling signIn with Google provider...');
      const result = await signIn('google');
    //    { 
    //     // callbackUrl: "/create-playlist",
    //     // redirect: true
    //   });
      
      console.log('3. Sign in result:', result);
      
      if (result?.error) {
        console.error('4. OAuthSignin Error:', result.error);
        console.error('5. Full error details:', result);
        
        // More specific error handling
        if (result.error === 'OAuthSignin') {
          console.error('OAuthSignin error - check:');
          console.error('- Google Client ID/Secret in .env');
          console.error('- Authorized redirect URIs in Google Cloud Console');
          console.error('- YouTube Data API enabled');
        }
        return;
      }
      
      if (result?.url) {
        console.log('4. Success! Redirecting to:', result.url);
        window.location.href = result.url;
      }
    } catch (error) {
      console.error('Unexpected error during sign in:', error);
    }
  };

  return (
    <button
      onClick={handleSignIn}
      className="rounded-md border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-100 transition hover:border-emerald-400 hover:bg-slate-800"
    >
      Login with YouTube Music
    </button>
  );
}