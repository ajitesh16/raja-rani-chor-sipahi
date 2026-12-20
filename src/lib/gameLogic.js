import { CHARACTER_IDS, ROOM_CODE_ALPHABET, ROOM_CODE_LENGTH } from "./constants.js";

/**
 * Generates a unique-feeling uppercase room code excluding ambiguous characters.
 * Uses an injectable randomInt(max) for testability (defaults to Math.random fallback).
 */
export function generateRoomCode(randomIntFn = null) {
  let code = "";
  for (let i = 0; i < ROOM_CODE_LENGTH; i++) {
    const idx = randomIntFn
      ? randomIntFn(ROOM_CODE_ALPHABET.length)
      : Math.floor(Math.random() * ROOM_CODE_ALPHABET.length);
    code += ROOM_CODE_ALPHABET[idx];
  }
  return code;
}

/**
 * Validates and normalizes a room code (5-6 alphanumeric characters).
 */
export function normalizeRoomCode(input) {
  if (typeof input !== "string") return "";
  return input.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export function isValidRoomCode(code) {
  const normalized = normalizeRoomCode(code);
  return /^[A-Z0-9]{5,6}$/.test(normalized);
}

/**
 * Validates and cleans a player display name.
 * Returns { ok: boolean, value?: string, error?: string }.
 */
export function validatePlayerName(rawName) {
  if (typeof rawName !== "string") {
    return { ok: false, error: "Please enter your name to join the court." };
  }
  const cleaned = rawName.trim().replace(/\s+/g, " ");
  if (cleaned.length < 2) {
    return { ok: false, error: "Your name must be at least 2 characters long." };
  }
  if (cleaned.length > 20) {
    return { ok: false, error: "Please keep your name under 20 characters." };
  }
  if (!/^[\p{L}\p{N}\s.'_-]+$/u.test(cleaned)) {
    return {
      ok: false,
      error: "Use only letters, numbers, spaces, or . ' _ - in your name.",
    };
  }
  return { ok: true, value: cleaned };
}

/**
 * Returns all permutations of an array.
 */
function getPermutations(items) {
  if (items.length <= 1) return [items];
  const result = [];
  for (let i = 0; i < items.length; i++) {
    const head = items[i];
    const rest = [...items.slice(0, i), ...items.slice(i + 1)];
    for (const tail of getPermutations(rest)) {
      result.push([head, ...tail]);
    }
  }
  return result;
}

/**
 * Randomly assigns RAJA, RANI, SIPAHI, CHOR to exactly 4 player IDs.
 * If previousMap ({ [playerId]: character }) is provided, strictly picks from
 * derangements so NO player repeats their exact previous round's character!
 */
export function assignCharacters(playerIds, previousMap = null, randomIntFn = null) {
  if (!Array.isArray(playerIds) || playerIds.length !== 4) {
    throw new Error("Exactly 4 players are required to assign characters.");
  }

  const allPerms = getPermutations(CHARACTER_IDS);
  let candidates = allPerms;

  if (previousMap && Object.keys(previousMap).length === 4) {
    const derangements = allPerms.filter((perm) =>
      playerIds.every((pid, idx) => perm[idx] !== previousMap[pid])
    );
    if (derangements.length > 0) {
      candidates = derangements;
    }
  }

  const chosenIndex = randomIntFn
    ? randomIntFn(candidates.length)
    : Math.floor(Math.random() * candidates.length);
  const chosenPerm = candidates[chosenIndex];

  return playerIds.map((playerId, idx) => ({
    player_id: playerId,
    character: chosenPerm[idx],
  }));
}

/**
 * Official round scoring calculation:
 * - RAJA: always 1000
 * - RANI: always 800
 * - SIPAHI: 600 if guessCorrect, else 0
 * - CHOR: 0 if caught (guessCorrect), else 600
 */
export function calculatePointsForCharacter(character, guessCorrect) {
  switch (character) {
    case "RAJA":
      return 1000;
    case "RANI":
      return 800;
    case "SIPAHI":
      return guessCorrect ? 600 : 0;
    case "CHOR":
      return guessCorrect ? 0 : 600;
    default:
      throw new Error(`Unknown character: ${character}`);
  }
}

/**
 * Evaluates a full round's assignments and guess.
 */
export function scoreRound(assignments, guessedPlayerId) {
  const chorEntry = assignments.find((a) => a.character === "CHOR");
  if (!chorEntry) {
    throw new Error("Round assignments missing CHOR.");
  }
  const guessCorrect = chorEntry.player_id === guessedPlayerId;
  const scoredAssignments = assignments.map((a) => ({
    ...a,
    points_awarded: calculatePointsForCharacter(a.character, guessCorrect),
  }));

  return {
    guessCorrect,
    actualChorPlayerId: chorEntry.player_id,
    scoredAssignments,
  };
}

/**
 * Builds a ranked leaderboard handling tied scores with shared positions
 * (standard competition ranking: 1, 1, 3, 4).
 */
export function buildRankedLeaderboard(players) {
  const sorted = [...players].sort((a, b) => {
    const scoreDiff = (b.total_points ?? b.totalPoints ?? 0) - (a.total_points ?? a.totalPoints ?? 0);
    if (scoreDiff !== 0) return scoreDiff;
    const seatA = a.seat_number ?? a.seatNumber ?? 99;
    const seatB = b.seat_number ?? b.seatNumber ?? 99;
    return seatA - seatB;
  });

  let lastScore = null;
  let currentRank = 0;

  return sorted.map((player, index) => {
    const score = player.total_points ?? player.totalPoints ?? 0;
    if (lastScore === null || score < lastScore) {
      currentRank = index + 1;
      lastScore = score;
    }
    const isTied =
      sorted.filter((p) => (p.total_points ?? p.totalPoints ?? 0) === score).length > 1;
    return {
      ...player,
      totalPoints: score,
      rank: currentRank,
      isTied,
    };
  });
}

/**
 * Picks a random avatar ID from available avatars avoiding already used ones when possible.
 */
export function pickAvatarId(usedAvatarIds = [], avatarList = [], randomIntFn = null) {
  const available = avatarList.filter((a) => !usedAvatarIds.includes(a.id));
  const pool = available.length > 0 ? available : avatarList;
  const idx = randomIntFn
    ? randomIntFn(pool.length)
    : Math.floor(Math.random() * pool.length);
  return pool[idx]?.id || "lotus";
}
