import { NextResponse } from "next/server";
import { authenticateRoomPlayer, broadcastRoomPulse } from "@/lib/serverHelpers";

export async function POST(request, { params }) {
  const { code } = await params;
  const auth = await authenticateRoomPlayer(request, code);
  if (auth.errorResponse) return auth.errorResponse;

  const { supabase, room, player } = auth;

  let claimHost = false;
  try {
    const body = await request.json();
    claimHost = Boolean(body?.claimHost);
  } catch {
    // optional body
  }

  await supabase
    .from("players")
    .update({
      connection_status: "online",
      last_seen_at: new Date().toISOString(),
    })
    .eq("id", player.id);

  // Safe host recovery: if current host has been offline > 60 seconds and caller requests recovery
  let hostTransferred = false;
  if (claimHost && room.host_player_id !== player.id) {
    const { data: hostPlayer } = await supabase
      .from("players")
      .select("id, last_seen_at")
      .eq("id", room.host_player_id)
      .maybeSingle();

    const hostAgeMs = hostPlayer
      ? Date.now() - new Date(hostPlayer.last_seen_at).getTime()
      : Infinity;

    if (hostAgeMs > 60_000) {
      await supabase
        .from("players")
        .update({ is_host: false })
        .eq("room_id", room.id);
      await supabase
        .from("players")
        .update({ is_host: true })
        .eq("id", player.id);
      await supabase
        .from("rooms")
        .update({
          host_player_id: player.id,
          state_version: room.state_version + 1,
          last_event: "host_transferred",
        })
        .eq("id", room.id);

      hostTransferred = true;
      await broadcastRoomPulse(supabase, room.room_code, "host_transferred");
    }
  }

  return NextResponse.json({ ok: true, hostTransferred });
}
