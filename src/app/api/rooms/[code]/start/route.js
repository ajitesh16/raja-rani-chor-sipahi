
import { NextResponse } from "next/server";
import { assignCharacters } from "@/lib/gameLogic";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { cryptoRandomInt } from "@/lib/session";
import {
  authenticateRoomPlayer,
  broadcastRoomPulse,
  friendlyError,
} from "@/lib/serverHelpers";

export async function POST(request, { params }) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`start:${ip}`, 20, 60_000);
  if (!rl.allowed) return friendlyError("RATE_LIMITED", 429);

  const { code } = await params;
  const auth = await authenticateRoomPlayer(request, code);
  if (auth.errorResponse) return auth.errorResponse;

  const { supabase, room, player } = auth;

  // Only the host can start a round.
  if (room.host_player_id !== player.id) {
    return friendlyError("NOT_HOST", 403);
  }

  if (room.status === "completed") {
    return friendlyError("ROOM_ENDED", 409);
  }

  // A new round can only start after the previous round is revealed.
  if (room.current_round > 0) {
    const { data: previousRound, error: previousRoundError } = await supabase
      .from("rounds")
      .select("status, guess_submitted")
      .eq("room_id", room.id)
      .eq("round_number", room.current_round)
      .maybeSingle();

    if (previousRoundError) {
      console.error("Previous round lookup failed:", previousRoundError.message);
      return friendlyError("Could not verify the previous round.", 500);
    }

    if (
      !previousRound ||
      previousRound.status !== "revealed" ||
      !previousRound.guess_submitted
    ) {
      return friendlyError("PREVIOUS_ROUND_NOT_COMPLETED", 409);
    }
  }

  const { data: players, error: playersError } = await supabase
    .from("players")
    .select("id")
    .eq("room_id", room.id)
    .order("seat_number", { ascending: true });

  if (playersError) {
    console.error("Player lookup failed:", playersError.message);
    return friendlyError("Could not load room players.", 500);
  }

  if (!players || players.length !== 4) {
    return friendlyError("NEED_FOUR_PLAYERS", 400);
  }

  // Independently randomize all four characters every round.
  // Previous-round assignments are intentionally ignored.
  const playerIds = players.map((p) => p.id);
  const assignments = assignCharacters(playerIds, null, cryptoRandomInt);

  const { data, error } = await supabase.rpc("start_round_atomic", {
    p_room_id: room.id,
    p_host_player_id: player.id,
    p_assignments: assignments,
  });

  if (error) {
    console.error("start_round_atomic failed:", error.message);
    return friendlyError("Could not start the round. Please try again.", 500);
  }

  if (data?.error) {
    const statusMap = {
      NOT_HOST: 403,
      NEED_FOUR_PLAYERS: 400,
      ROUND_ALREADY_ACTIVE: 409,
      ROOM_ENDED: 409,
    };
    return friendlyError(data.error, statusMap[data.error] || 400);
  }

  await broadcastRoomPulse(
    supabase,
    room.room_code,
    data.round_number === 1 ? "game_started" : "next_round_started"
  );

  return NextResponse.json({
    roundNumber: data.round_number,
    status: data.status,
  });
}
