import { NextResponse } from "next/server";
import { AVATARS } from "@/lib/constants";
import { generateRoomCode, pickAvatarId, validatePlayerName } from "@/lib/gameLogic";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import {
  attachSessionCookie,
  cryptoRandomInt,
  generateSessionToken,
  hashSessionToken,
} from "@/lib/session";
import { friendlyError, requireSupabase } from "@/lib/serverHelpers";

export async function POST(request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`create:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return friendlyError("RATE_LIMITED", 429, { retryAfter: rl.retryAfterSeconds });
  }

  const { supabase, errorResponse } = requireSupabase();
  if (errorResponse) return errorResponse;

  let body;
  try {
    body = await request.json();
  } catch {
    return friendlyError("Please send valid request details.", 400);
  }

  const nameCheck = validatePlayerName(body?.playerName);
  if (!nameCheck.ok) {
    return friendlyError(nameCheck.error, 400);
  }

  const avatarId =
    AVATARS.find((a) => a.id === body?.avatarId)?.id ||
    pickAvatarId([], AVATARS, cryptoRandomInt);

  const sessionToken = generateSessionToken();
  const sessionTokenHash = hashSessionToken(sessionToken);

  // Retry up to 5 times in the ultra-rare case of a room code collision
  let createdData = null;
  let lastError = null;
  for (let attempt = 0; attempt < 5; attempt++) {
    const roomCode = generateRoomCode(cryptoRandomInt);
    const { data, error } = await supabase.rpc("create_game_room", {
      p_room_code: roomCode,
      p_player_name: nameCheck.value,
      p_avatar_id: avatarId,
      p_session_token_hash: sessionTokenHash,
    });

    if (!error && data && !data.error) {
      createdData = data;
      break;
    }

    lastError = error;
    // Retry only on unique collision (23505)
    if (error && error.code !== "23505") {
      break;
    }
  }

  if (!createdData) {
    console.error("create_game_room failed:", lastError?.message || lastError);
    return friendlyError("Could not create a room right now. Please try again.", 500);
  }

  const response = NextResponse.json(
    {
      roomCode: createdData.room_code,
      playerId: createdData.player_id,
      seatNumber: createdData.seat_number,
    },
    { status: 201 }
  );

  return attachSessionCookie(response, createdData.room_code, sessionToken);
}
