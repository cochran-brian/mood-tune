# MoodTune — AI-Crafted Personalized Playlist Generator
*Describe your mood and get a personalized Spotify playlist powered by AI.*

Team: Seoeun Jung, Brian Cochran, Ssu Hsuan (Sherry) Hsieh, Grace Lu  
Course Project: CS 222 — Spring 2025

## Overview
MoodTune is a full-stack application that turns plain-text mood descriptions into personalized Spotify playlists.  
It uses:

- OpenAI LLM reasoning to interpret emotional context, genre preferences, and vibes  
- Spotify OAuth + Web API to integrate user listening habits  
- A modern Next.js frontend with dynamic animations  

Playlists can be previewed and saved directly to the user’s Spotify library.


## Motivation
Typical “mood playlists” are generic and don’t reflect personal listening habits.  
MoodTune solves this by:

- Letting users describe music in natural language  
- Using AI to understand emotional tone and musical preferences  
- Matching recommendations to each user’s actual listening history  
- Presenting results in a clean, animated UI  


## Architecture

<img width="756" height="408" alt="Screenshot 2025-12-10 at 4 04 21 PM" src="https://github.com/user-attachments/assets/00fa7649-272f-4d2e-9693-ec22bef7cd85" />

### Components
- Frontend: Next.js, React, TypeScript, Framer Motion  
- Backend: Node.js, Next.js API Routes  
- AI: OpenAI LLM  
- Auth: Spotify OAuth via NextAuth  
- Data: Spotify Web API (top tracks, search, create playlist)

## Features

### AI-Generated Personalized Playlists
- Users type any mood (e.g., *“Chill evening studying”*)  
- LLM interprets emotion + user taste  
- Spotify search retrieves real tracks  

### Spotify Integration
- Secure OAuth login  
- Fetches listening history  
- One-click playlist creation  

### Modern Animated UI
- Framer Motion transitions  
- Mood suggestion emojis  
- Playlist preview + loading states  

## Tech Stack

Frontend
- Next.js  
- React  
- TypeScript  
- Framer Motion  
- Tailwind-style CSS  

Backend
- Node.js  
- Next.js API Routes  
- OpenAI Chat API  
- Spotify Web API  

Auth
- NextAuth  
- Spotify OAuth  

## How It Works

### User Describes Their Mood
Example:  
> “Calm but focused, want soft beats for studying.”

### Spotify Listening History Fetched
```ts
GET https://api.spotify.com/v1/me/top/tracks
```

### OpenOpenAI LLM Generates Candidate Tracks
```ts
POST https://api.openai.com/v1/chat/completions
```

Output includes:
- Emotional interpretation  
- Recommended genres  
- Track + artist suggestions  

### Spotify Search Resolves Track URIs  
Backend matches LLM suggestions with actual Spotify tracks.

### Playlist Preview Shown to User

### User Saves Playlist  
```ts
POST https://api.spotify.com/v1/users/{userId}/playlists
```

## API Routes

| Route | Purpose |
|-------|---------|
| `/api/top-tracks` | Fetch user listening history |
| `/api/generate-playlist` | OpenAI reasoning → recommended playlist |
| `/api/create-spotify-playlist` | Saves playlist to Spotify |


## Development Notes

### Issues Encountered
- Apple Music API paywall → integration blocked early  
- YouTube Music API instability → poor documentation, difficult maintenance  
- Authentication conflicts → Spotify and YouTube flows conflicted late in development  

### Lessons Learned
- Pivot early when a dependency fails  
- Avoid late-stage architecture merges  
- Verify API feasibility before committing development time  


## Running Locally

### Install Dependencies
```bash
npm install
```

### Configure `.env.local`
```
SPOTIFY_CLIENT_ID=
SPOTIFY_CLIENT_SECRET=
OPENAI_API_KEY=
NEXTAUTH_SECRET=
NEXTAUTH_URL=http://localhost:3000
```

### Start Dev Server
```bash
npm run dev
```

Visit http://localhost:3000

---

## Future Improvements
- Add support for YouTube Music and Apple Music  
- Enhanced reasoning using audio features (valence, tempo, energy)  
- User playlist history + journaling  
- Improved multi-prompt playlist workflows  

---

## Team
- Seoeun Jung — Frontend, UI/UX  
- Brian Cochran — Backend, testing  
- Ssu Hsuan (Sherry) Hsieh — Backend, OAuth, integration
- Grace Lu — Frontend, OAuth  

---

## Acknowledgements
Built for CS 222 using:

- OpenAI API  
- Spotify Web API  
- Next.js  
- NextAuth  
