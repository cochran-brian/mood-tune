'use client'
import { signOut } from "next-auth/react";

export default function LogoutButton() {
  return (
    <button
      onClick={() => signOut({ callbackUrl: "/" })}
      className="rounded-md border border-white/40 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:border-[#FAAB33] hover:bg-white/20"
    >
      Logout
    </button> 
  )
}
