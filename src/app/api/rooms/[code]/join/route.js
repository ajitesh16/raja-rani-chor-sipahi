import { NextResponse } from "next/server";
import { AVATARS } from "@/lib/constants";
import {
  isValidRoomCode,
  normalizeRoomCode,
  pickAvatarId,
  validatePlayerName,
} from "@/lib/gameLogic";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import {
  attachSessionCookie,
  cryptoRandomInt,
  generateSessionToken,
  hashSessionToken,
  readSessionTokenFromRequest,
} from "@/lib/session";
import { broadcastRoomPulse, friendlyError, requireSupabase } from "@/lib/serverHelpers";

export async function POST(request, { params }) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`join:${ip}`, 25, 60_000);
  if (!rl.allowed) {
    return friendlyError("RATE_LIMITED", 429);
  }

  const { code } = await params;
  const roomCode = normalizeRoomCode(code);
  if (!isValidRoomCode(roomCode)) {
    return friendlyError("ROOM_NOT_FOUND", 404);
  }

  const { supabase, errorResponse } = requireSupabase();
  if (errorResponse) return errorResponse;

  // If player already has a valid session for this room, let them reconnect seamlessly
  const existingToken = readSessionTokenFromRequest(request, roomCode);
  if (existingToken) {
    const tokenHash = hashSessionToken(existingToken);
    const { data: room } = await supabase
      .from("rooms")
      .select("id, room_code")
      .eq("room_code", roomCode)
      .maybeSingle();

    if (room) {
      const { data: existingPlayer } = await supabase
        .from("players")
        .select("id, seat_number")
        .eq("room_id", room.id)
        .eq("session_token_hash", tokenHash)
        .maybeSingle();

      if (existingPlayer) {
        return NextResponse.json({
          roomCode: room.room_code,
          playerId: existingPlayer.id,
          seatNumber: existingPlayer.seat_number,
          reconnected: true,
        });
      }
    }
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return friendlyError("Please enter your name to join the room.", 400);
  }

  const nameCheck = validatePlayerName(body?.playerName);
  if (!nameCheck.ok) {
    return friendlyError(nameCheck.error, 400);
  }

  // Pick unused avatar if possible
  const { data: roomRow } = await supabase
    .from("rooms")
    .select("id")
    .eq("room_code", roomCode)
    .maybeSingle();

  let usedAvatars = [];
  if (roomRow) {
    const { data: existingPlayers } = await supabase
      .from("players")
      .select("avatar_id")
      .eq("room_id", roomRow.id);
    usedAvatars = (existingPlayers || []).map((p) => p.avatar_id);
  }

  const requestedAvatar = AVATARS.find((a) => a.id === body?.avatarId)?.id;
  const avatarId =
    requestedAvatar && !usedAvatars.includes(requestedAvatar)
      ? requestedAvatar
      : pickAvatarId(usedAvatars, AVATARS, cryptoRandomInt);

  const sessionToken = generateSessionToken();
  const sessionTokenHash = hashSessionToken(sessionToken);

  const { data, error } = await supabase.rpc("join_game_room", {
    p_room_code: roomCode,
    p_player_name: nameCheck.value,
    p_avatar_id: avatarId,
    p_session_token_hash: sessionTokenHash,
  });

  if (error) {
    console.error("join_game_room failed:", error.message);
    return friendlyError("Could not join the room right now. Please try again.", 500);
  }

  if (data?.error) {
    const statusMap = {
      ROOM_NOT_FOUND: 404,
      ROOM_EXPIRED: 410,
      ROOM_ENDED: 409,
      GAME_ALREADY_STARTED: 409,
      ROOM_FULL: 409,
      DUPLICATE_NAME: 409,
    };
    return friendlyError(data.error, statusMap[data.error] || 400);
  }

  await broadcastRoomPulse(supabase, data.room_code, "player_joined");

  const response = NextResponse.json(
    {
      roomCode: data.room_code,
      playerId: data.player_id,
      seatNumber: data.seat_number,
    },
    { status: 201 }
  );

  return attachSessionCookie(response, data.room_code, sessionToken);
}
