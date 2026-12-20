import { NextResponse } from "next/server";
import { assignCharacters } from "@/lib/gameLogic";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { cryptoRandomInt } from "@/lib/session";
import { authenticateRoomPlayer, broadcastRoomPulse, friendlyError } from "@/lib/serverHelpers";

export async function POST(request, { params }) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`start:${ip}`, 20, 60_000);
  if (!rl.allowed) return friendlyError("RATE_LIMITED", 429);

  const { code } = await params;
  const auth = await authenticateRoomPlayer(request, code);
  if (auth.errorResponse) return auth.errorResponse;

  const { supabase, room, player } = auth;

  if (room.host_player_id !== player.id) {
    return friendlyError("NOT_HOST", 403);
  }

  if (room.status === "completed") {
    return friendlyError("ROOM_ENDED", 409);
  }

  const { data: players } = await supabase
    .from("players")
    .select("id")
    .eq("room_id", room.id)
    .order("seat_number", { ascending: true });

  if (!players || players.length !== 4) {
    return friendlyError("NEED_FOUR_PLAYERS", 400);
  }

  // Load previous round assignments so we avoid repeating characters for anyone!
  let previousMap = null;
  if (room.current_round > 0) {
    const { data: prevRound } = await supabase
      .from("rounds")
      .select("id")
      .eq("room_id", room.id)
      .eq("round_number", room.current_round)
      .maybeSingle();

    if (prevRound) {
      const { data: prevAssigns } = await supabase
        .from("round_assignments")
        .select("player_id, character")
        .eq("round_id", prevRound.id);

      if (prevAssigns && prevAssigns.length === 4) {
        previousMap = Object.fromEntries(
          prevAssigns.map((a) => [a.player_id, a.character])
        );
      }
    }
  }

  const playerIds = players.map((p) => p.id);
  const assignments = assignCharacters(playerIds, previousMap, cryptoRandomInt);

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
