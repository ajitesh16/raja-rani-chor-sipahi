import { NextResponse } from "next/server";
import { isValidRoomCode, normalizeRoomCode } from "@/lib/gameLogic";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { hashSessionToken, readSessionTokenFromRequest } from "@/lib/session";
import { friendlyError, requireSupabase } from "@/lib/serverHelpers";

export async function GET(request, { params }) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`check:${ip}`, 40, 60_000);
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

  const { data: room, error } = await supabase
    .from("rooms")
    .select("id, room_code, status, current_round, expires_at")
    .eq("room_code", roomCode)
    .maybeSingle();

  if (error || !room) {
    console.error("ROOM LOOKUP DEBUG:", {
      searchedRoomCode: roomCode,
      errorMessage: error?.message,
      errorCode: error?.code,
      errorDetails: error?.details,
      errorHint: error?.hint,
      roomFound: Boolean(room),
    });

    return friendlyError("ROOM_NOT_FOUND", 404);
  }

  // Check if caller already has a valid session cookie for this room (supports reconnect!)
  const existingToken = readSessionTokenFromRequest(request, roomCode);
  let alreadyMember = false;
  let existingPlayerName = null;
  if (existingToken) {
    const tokenHash = hashSessionToken(existingToken);
    const { data: existingPlayer } = await supabase
      .from("players")
      .select("id, player_name")
      .eq("room_id", room.id)
      .eq("session_token_hash", tokenHash)
      .maybeSingle();
    if (existingPlayer) {
      alreadyMember = true;
      existingPlayerName = existingPlayer.player_name;
    }
  }

  const { count } = await supabase
    .from("players")
    .select("id", { count: "exact", head: true })
    .eq("room_id", room.id);

  const playerCount = count ?? 0;

  if (!alreadyMember) {
    if (new Date(room.expires_at).getTime() < Date.now()) {
      return friendlyError("ROOM_EXPIRED", 410);
    }
    if (room.status === "completed") {
      return friendlyError("ROOM_ENDED", 409);
    }
    if (room.status !== "waiting") {
      return friendlyError("GAME_ALREADY_STARTED", 409);
    }
    if (playerCount >= 4) {
      return friendlyError("ROOM_FULL", 409);
    }
  }

  return NextResponse.json({
    roomCode: room.room_code,
    status: room.status,
    playerCount,
    maxPlayers: 4,
    alreadyMember,
    existingPlayerName,
  });
}
