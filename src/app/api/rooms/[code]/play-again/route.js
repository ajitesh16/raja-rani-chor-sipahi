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

  const { data, error } = await supabase.rpc("reset_game_for_play_again", {
    p_room_id: room.id,
    p_host_player_id: player.id,
  });

  if (error) {
    console.error("reset_game_for_play_again failed:", error.message);
    return friendlyError("Could not reset the room. Please try again.", 500);
  }

  if (data?.error) {
    return friendlyError(data.error, data.error === "NOT_HOST" ? 403 : 400);
  }

  await broadcastRoomPulse(supabase, room.room_code, "game_reset");

  return NextResponse.json({
    status: data.status,
    roomCode: data.room_code,
  });
}
