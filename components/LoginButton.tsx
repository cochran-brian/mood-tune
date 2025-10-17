'use client'
import { signIn } from "next-auth/react";

export default function LoginButton() {
  return (
    <button
      onClick={() => signIn("spotify", {callbackUrl: "/create-playlist"})}
      className="rounded-md border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-100 transition hover:border-emerald-400"
    >
      Login with Spotify
    </button> 
  )
}
