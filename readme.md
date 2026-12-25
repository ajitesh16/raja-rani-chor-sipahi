# 👑 Raja Rani Chor Sipahi

### A Classic Indian Childhood Game - Reimagined for Multiplayer on the Web

<p align="center">
  <a href="https://raja-rani-chor-sipahi-sable.vercel.app/">
    <strong>🎮 Play Live Game</strong>
  </a>
  &nbsp; • &nbsp;
  <a href="https://github.com/ajitesh16/raja-rani-chor-sipahi">
    <strong>💻 View Source Code</strong>
  </a>
</p>

---

## 📖 About the Project

**Raja Rani Chor Sipahi** is a real-time multiplayer browser game inspired by the traditional Indian childhood game played using four chits.

The game brings back the nostalgia of playing with friends while adding a modern digital experience. Players can create private rooms, invite friends using a room code, receive secret character assignments, and compete across multiple rounds.

Designed for four players, the game combines traditional gameplay with a responsive interface, real-time room synchronization, private player assignments, and cumulative scoring.

**No downloads required. Just create a room, invite your friends, and play!**

## ✨ Features

- **Multiplayer Rooms:** Create a room or join an existing room using a unique room code.
- **Four-Player Gameplay:** Supports exactly four players per game.
- **Secret Character Assignments:** Each player privately sees their assigned character.
- **Traditional Scoring System:** Automatic score calculation based on the original game rules.
- **Sipahi's Guess:** The Sipahi attempts to identify the player assigned as Chor.
- **Multiple Rounds:** Play consecutive rounds with cumulative scores.
- **Real-Time Synchronization:** Room and game state updates powered by Supabase.
- **Player Reconnection:** Supports reconnecting to an existing game session.
- **Host Management:** Handles host disconnection and transfers host responsibility when appropriate.
- **Unique Player Avatars:** Choose from themed avatars when joining a room.
- **Responsive Interface:** Play using desktop computers, tablets, or mobile phones.
- **Game Controls:** Start a round, reveal chits, continue to the next round, end the game, or play again.

## 🎭 Characters & Scoring

The game consists of four traditional characters, each with a different score.

| Character | Points | Role |
|---|---:|---|
| 👑 Raja | 1,000 | The King |
| 👸 Rani | 800 | The Queen |
| 🕵️ Sipahi | 600 | The Soldier |
| 🥷 Chor | 0 / 600 | The Thief |

### Scoring Rules

- **Raja:** 1,000 points.
- **Rani:** 800 points.
- **Sipahi:** 600 points if the correct Chor is identified; otherwise, 0.
- **Chor:** 0 points if caught; otherwise, 600 points.

Scores accumulate across multiple rounds.

## 🕹️ How to Play

1. Open the [live game](https://raja-rani-chor-sipahi-sable.vercel.app/).
2. One player creates a room.
3. Share the room code or invitation link with three friends.
4. All four players join the room using their names and selected avatars.
5. The host starts the game once all players have joined.
6. Each player receives a secret character assignment.
7. The Sipahi attempts to identify the player who is Chor.
8. Points are calculated automatically according to the game rules.
9. Continue playing additional rounds and compete for the highest cumulative score!

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| Next.js 15 | React framework and application routing |
| React 19 | User interface |
| JavaScript | Application logic |
| Tailwind CSS | Styling and responsive design |
| Supabase | Database, backend services and real-time functionality |
| Framer Motion | UI animations |
| Lucide React | Interface icons |
| Canvas Confetti | Celebration effects |

## 🏗️ Application Architecture

The application uses a Next.js-based frontend with server-side API routes and Supabase as its backend infrastructure.

**High-level architecture:**

```text
              Players / Browsers
                      |
                      v
              Next.js Application
                      |
          +-----------+-----------+
          |                       |
          v                       v
     React UI              Next.js API Routes
                                  |
                                  v
                               Supabase
                                  |
                   +--------------+--------------+
                   |              |              |
                   v              v              v
                 Rooms          Players         Rounds
                   |
                   v
             Game Assignments
```

## 🚀 Getting Started

Follow these instructions to run the project locally.

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- Git
- A Supabase account

### 1. Clone the Repository

```bash
git clone https://github.com/ajitesh16/raja-rani-chor-sipahi.git
```

### 2. Navigate to the Project Directory

```bash
cd raja-rani-chor-sipahi
```

### 3. Install Dependencies

```bash
npm install
```

On Windows PowerShell, if the npm command is blocked, use:

```powershell
npm.cmd install
```

### 4. Configure Environment Variables

Create a `.env.local` file in the project's root directory.

Add the following variables using your own Supabase project credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
NEXT_PUBLIC_APP_URL=http://localhost:3000
SESSION_TOKEN_PEPPER=your_secure_random_secret
```

**Important:** Never commit `.env.local` or expose your Supabase service role key. Keep all private credentials secure.

### 5. Start the Development Server

```bash
npm run dev
```

On Windows PowerShell:

```powershell
npm.cmd run dev
```

### 6. Open the Application

Visit:

```text
http://localhost:3000
```

The application should now be running locally.

## 🌐 Live Deployment

The project is deployed on Vercel.

| Resource | Link |
|---|---|
| 🎮 Live Application | https://raja-rani-chor-sipahi-sable.vercel.app/ |
| 💻 GitHub Repository | https://github.com/ajitesh16/raja-rani-chor-sipahi |
| 🚀 Hosting Platform | https://vercel.com/ |

The application is connected to GitHub for automatic deployments when changes are pushed to the main branch.

## 📁 Project Structure

The project follows a Next.js App Router structure.

```text
raja-rani-chor-sipahi/
│
├── public/
│
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── rooms/
│   │   ├── room/
│   │   ├── layout.jsx
│   │   └── page.jsx
│   │
│   ├── components/
│   │   ├── PlayerAvatar.jsx
│   │   └── ...
│   │
│   └── lib/
│       ├── constants.js
│       └── ...
│
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

*Note: This is a high-level overview; some files and folders have been omitted for readability.*

## 🔒 Security & Privacy

- Player sessions are authenticated using room-specific session handling.
- Private character assignments are protected from other players.
- Server-side APIs handle important game operations and scoring-related actions.
- Sensitive credentials are stored in environment variables.
- `.env.local` is excluded from Git using `.gitignore`.

## 👨‍💻 Developer

**Ajitesh**

- GitHub: [@ajitesh16](https://github.com/ajitesh16)
- Project Repository: [Raja Rani Chor Sipahi](https://github.com/ajitesh16/raja-rani-chor-sipahi)

## 🙌 Acknowledgements

Inspired by the traditional Indian childhood game **Raja Rani Chor Sipahi** and the memories of playing it with friends.

Built with the goal of bringing a classic offline experience to the modern web.

If you enjoy the project, consider giving the repository a ⭐ on GitHub!

---

## 📜 License

No open-source license has been specified for this project yet.

Until a license is added to the repository, all rights are reserved by the project owner.
