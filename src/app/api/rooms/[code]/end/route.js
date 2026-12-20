import { NextResponse } from "next/server";
import { authenticateRoomPlayer, broadcastRoomPulse, friendlyError } from "@/lib/serverHelpers";

export async function POST(request, { params }) {
  const { code } = await params;
  const auth = await authenticateRoomPlayer(request, code);
  if (auth.errorResponse) return auth.errorResponse;

  const { supabase, room, player } = auth;

  if (room.host_player_id !== player.id) {
    return friendlyError("NOT_HOST", 403);
  }

  const { data, error } = await supabase.rpc("end_game_room", {
    p_room_id: room.id,
    p_host_player_id: player.id,
  });

  if (error) {
    console.error("end_game_room failed:", error.message);
    return friendlyError("Could not end the game right now. Please try again.", 500);
  }

  if (data?.error) {
    return friendlyError(data.error, data.error === "NOT_HOST" ? 403 : 400);
  }

  await broadcastRoomPulse(supabase, room.room_code, "game_ended");

  return NextResponse.json({
    status: data.status,
    alreadyEnded: data.already_ended,
  });
}
