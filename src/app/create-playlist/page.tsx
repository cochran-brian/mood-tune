'use client'
import { useSession } from "next-auth/react";
import LogoutButton from "@components/LogoutButton";


export default function CreatePlaylistPage() {
  const { data: session, status } = useSession();

  console.log(session);

  if (status === "loading") {
    return (
      <div className='p-6'>
        <p className='text-white font-normal text-xl mt-5 mb-2'>Loading...</p>
      </div>
    )
  }

  if (status === "authenticated") {
     return (
      <div className="p-10 text-white">
        <h1 className="text-3xl font-bold mb-4">Welcome, {session.user?.name}</h1>
        <p className="opacity-70 mb-8">You’re signed in with Spotify.</p>

        <LogoutButton/>

        {/* Add your playlist creation UI here */}
      </div>
    );
  }
}


