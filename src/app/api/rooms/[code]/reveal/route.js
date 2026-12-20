import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { authenticateRoomPlayer, broadcastRoomPulse, friendlyError } from "@/lib/serverHelpers";

export async function POST(request, { params }) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`reveal:${ip}`, 30, 60_000);
  if (!rl.allowed) return friendlyError("RATE_LIMITED", 429);

  const { code } = await params;
  const auth = await authenticateRoomPlayer(request, code);
  if (auth.errorResponse) return auth.errorResponse;

  const { supabase, room, player } = auth;

  const { data, error } = await supabase.rpc("reveal_player_chit", {
    p_room_id: room.id,
    p_player_id: player.id,
  });

  if (error) {
    console.error("reveal_player_chit failed:", error.message);
    return friendlyError("Could not reveal your chit. Please try again.", 500);
  }

  if (data?.error) {
    return friendlyError(data.error, 409);
  }

  await broadcastRoomPulse(
    supabase,
    room.room_code,
    data.round_status === "guessing" ? "sipahi_revealed" : "chit_revealed"
  );

  // Strictly return ONLY the caller's own character
  return NextResponse.json({
    character: data.character,
    isRevealed: data.is_revealed,
    revealedCount: data.revealed_count,
    roundStatus: data.round_status,
    sipahiPlayerId: data.round_status === "guessing" ? data.sipahi_player_id : null,
  });
}
