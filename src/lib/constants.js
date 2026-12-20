export const CHARACTER_IDS = ["RAJA", "RANI", "SIPAHI", "CHOR"];

export const CHARACTERS = {
  RAJA: {
    id: "RAJA",
    title: "Raja",
    subtitle: "The Royal King",
    points: 1000,
    pointsLabel: "1000 pts",
    tagline: "Rules the durbar with a golden crown.",
    description:
      "The undisputed monarch of the royal court. Earns 1000 points safely every single round.",
    gradient: "from-amber-400 via-yellow-500 to-purple-800",
    bgSurface: "bg-gradient-to-br from-amber-50 via-yellow-50 to-purple-100",
    borderColor: "border-amber-400",
    badgeClass: "bg-amber-500/20 text-amber-200 border-amber-400/50",
    accentHex: "#F59E0B",
    secondaryHex: "#4C1D95",
  },
  RANI: {
    id: "RANI",
    title: "Rani",
    subtitle: "The Graceful Queen",
    points: 800,
    pointsLabel: "800 pts",
    tagline: "Graceful, sharp, and always safe.",
    description:
      "The radiant queen of the palace. Always earns a royal 800 points every round.",
    gradient: "from-pink-500 via-rose-500 to-purple-700",
    bgSurface: "bg-gradient-to-br from-pink-50 via-rose-50 to-purple-100",
    borderColor: "border-pink-400",
    badgeClass: "bg-pink-500/20 text-pink-200 border-pink-400/50",
    accentHex: "#EC4899",
    secondaryHex: "#7E22CE",
  },
  SIPAHI: {
    id: "SIPAHI",
    title: "Sipahi",
    subtitle: "The Brave Guard",
    points: 600,
    pointsLabel: "600 pts*",
    tagline: "Spotted by all. Must catch the Chor!",
    description:
      "The fearless royal protector whose identity is revealed. Catch the Chor to earn 600 points, or walk away with 0!",
    gradient: "from-sky-500 via-blue-600 to-indigo-800",
    bgSurface: "bg-gradient-to-br from-sky-50 via-blue-50 to-indigo-100",
    borderColor: "border-sky-400",
    badgeClass: "bg-sky-500/20 text-sky-200 border-sky-400/50",
    accentHex: "#0284C7",
    secondaryHex: "#FBBF24",
  },
  CHOR: {
    id: "CHOR",
    title: "Chor",
    subtitle: "The Sly Thief",
    points: 0,
    pointsLabel: "0 or 600 pts",
    tagline: "Keep a poker face and fool the Sipahi!",
    description:
      "The mischievous trickster hiding in plain sight. Escape suspicion to steal 600 points, or get caught for 0!",
    gradient: "from-teal-700 via-teal-800 to-orange-600",
    bgSurface: "bg-gradient-to-br from-teal-50 via-emerald-50 to-orange-100",
    borderColor: "border-orange-400",
    badgeClass: "bg-orange-500/20 text-orange-200 border-orange-400/50",
    accentHex: "#0F766E",
    secondaryHex: "#F97316",
  },
};

export const AVATARS = [
  { id: "lotus", label: "Lotus", bg: "from-pink-500 to-rose-600", ring: "ring-pink-300" },
  { id: "peacock", label: "Peacock", bg: "from-teal-500 to-cyan-600", ring: "ring-teal-300" },
  { id: "diya", label: "Diya", bg: "from-amber-400 to-orange-600", ring: "ring-amber-300" },
  { id: "crown", label: "Royal", bg: "from-purple-500 to-indigo-700", ring: "ring-purple-300" },
  { id: "sun", label: "Surya", bg: "from-yellow-400 to-amber-600", ring: "ring-yellow-300" },
  { id: "moon", label: "Chandra", bg: "from-indigo-500 to-violet-700", ring: "ring-indigo-300" },
  { id: "gem", label: "Ratna", bg: "from-emerald-500 to-teal-700", ring: "ring-emerald-300" },
  { id: "star", label: "Tara", bg: "from-coral-400 to-rose-600", ring: "ring-rose-300" },
];

export const ROOM_CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // excludes O, 0, I, 1
export const ROOM_CODE_LENGTH = 6;
export const REQUIRED_PLAYERS = 4;

export const FRIENDLY_ERRORS = {
  ROOM_NOT_FOUND: "We couldn't find a room with that code. Double-check and try again!",
  ROOM_EXPIRED: "This royal room has expired. Ask your host to create a fresh room!",
  ROOM_ENDED: "This game has already ended. Create a new room to play another match!",
  GAME_ALREADY_STARTED: "Oops! This game has already begun and isn't accepting new players.",
  ROOM_FULL: "This room is already full (4/4 players). Try joining another room or create one!",
  DUPLICATE_NAME: "Someone in this room already picked that name. Choose a different nickname!",
  NOT_HOST: "Only the room host can perform this royal action.",
  NEED_FOUR_PLAYERS: "All 4 players must join before starting the game!",
  ROUND_ALREADY_ACTIVE: "A round is already in progress. Finish it before starting the next one!",
  INVALID_ASSIGNMENTS: "Could not distribute chits properly. Please try again.",
  GAME_NOT_ACTIVE: "This game is not currently active.",
  ROUND_NOT_FOUND: "We couldn't find the current round. Try refreshing your screen.",
  CANNOT_REVEAL_NOW: "Chits cannot be revealed right now.",
  ASSIGNMENT_NOT_FOUND: "Your chit wasn't found for this round. Please refresh.",
  GUESS_ALREADY_SUBMITTED: "The Sipahi has already locked in a guess for this round!",
  NOT_GUESSING_PHASE: "Wait until all 4 players reveal their chits before guessing!",
  NOT_SIPAHI: "Shh! Only the Sipahi is allowed to catch the Chor.",
  CANNOT_GUESS_SELF: "You are the Sipahi! Pick one of the other 3 players.",
  INVALID_TARGET_PLAYER: "That player isn't in this round. Pick one of the other 3 players.",
  UNAUTHORIZED: "Your session for this room couldn't be verified. Please rejoin from the room link.",
  SUPABASE_NOT_CONFIGURED:
    "The multiplayer server isn't configured yet. Add your Supabase environment variables to connect.",
  RATE_LIMITED: "Whoa, slow down! Too many requests at once. Try again in a few seconds.",
};
