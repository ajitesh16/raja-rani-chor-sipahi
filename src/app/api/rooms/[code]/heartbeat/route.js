
import { NextResponse } from "next/server";
import {
  authenticateRoomPlayer,
  broadcastRoomPulse,
} from "@/lib/serverHelpers";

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
    // Optional request body.
  }

  // Update this player's heartbeat first.
  const { error: heartbeatError } = await supabase
    .from("players")
    .update({
      connection_status: "online",
      last_seen_at: new Date().toISOString(),
    })
    .eq("id", player.id)
    .eq("room_id", room.id);

  if (heartbeatError) {
    console.error("Heartbeat update failed:", heartbeatError.message);
    return NextResponse.json(
      { error: "HEARTBEAT_FAILED" },
      { status: 500 }
    );
  }

  let hostTransferred = false;

  // Attempt recovery only when explicitly requested by a non-host.
  if (claimHost && room.host_player_id !== player.id) {
    const { data, error } = await supabase.rpc(
      "transfer_room_host_if_stale",
      {
        p_room_id: room.id,
        p_new_host_player_id: player.id,
      }
    );

    if (error) {
      console.error("Host recovery failed:", error.message);
      return NextResponse.json(
        { error: "HOST_RECOVERY_FAILED" },
        { status: 500 }
      );
    }

    if (data?.error) {
      return NextResponse.json(
        { error: data.error },
        { status: 400 }
      );
    }

    hostTransferred = data?.transferred === true;

    if (hostTransferred) {
      await broadcastRoomPulse(
        supabase,
        room.room_code,
        "host_transferred"
      );
    }
  }

  return NextResponse.json({
    ok: true,
    hostTransferred,
  });
}
