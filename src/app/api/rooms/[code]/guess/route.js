import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { authenticateRoomPlayer, broadcastRoomPulse, friendlyError } from "@/lib/serverHelpers";

export async function POST(request, { params }) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`guess:${ip}`, 20, 60_000);
  if (!rl.allowed) return friendlyError("RATE_LIMITED", 429);

  const { code } = await params;
  const auth = await authenticateRoomPlayer(request, code);
  if (auth.errorResponse) return auth.errorResponse;

  const { supabase, room, player } = auth;

  let body;
  try {
    body = await request.json();
  } catch {
    return friendlyError("Please select a player before confirming your guess.", 400);
  }

  const guessedPlayerId = body?.guessedPlayerId;
  if (typeof guessedPlayerId !== "string" || !/^[0-9a-f-]{36}$/i.test(guessedPlayerId)) {
    return friendlyError("INVALID_TARGET_PLAYER", 400);
  }

  const { data, error } = await supabase.rpc("submit_sipahi_guess", {
    p_room_id: room.id,
    p_caller_player_id: player.id,
    p_guessed_player_id: guessedPlayerId,
  });

  if (error) {
    console.error("submit_sipahi_guess failed:", error.message);
    return friendlyError("Could not submit your guess. Please try again.", 500);
  }

  if (data?.error) {
    const statusMap = {
      NOT_SIPAHI: 403,
      GUESS_ALREADY_SUBMITTED: 409,
      NOT_GUESSING_PHASE: 409,
      CANNOT_GUESS_SELF: 400,
      INVALID_TARGET_PLAYER: 400,
      GAME_NOT_ACTIVE: 409,
    };
    return friendlyError(data.error, statusMap[data.error] || 400);
  }

  await broadcastRoomPulse(supabase, room.room_code, "round_revealed");

  return NextResponse.json({
    guessCorrect: data.guess_correct,
    guessedPlayerId: data.guessed_player_id,
    actualChorPlayerId: data.actual_chor_player_id,
    roundNumber: data.round_number,
  });
}
