import { NextResponse } from "next/server";
import { FRIENDLY_ERRORS } from "./constants.js";
import { hashSessionToken, readSessionTokenFromRequest } from "./session.js";
import { getSupabaseAdmin } from "./supabase/server.js";
import { normalizeRoomCode } from "./gameLogic.js";

export function friendlyError(code, status = 400, extra = {}) {
  const message =
    FRIENDLY_ERRORS[code] ||
    (typeof code === "string" && code.length < 140 ? code : "Something went wrong. Please try again.");
  return NextResponse.json({ error: message, code, ...extra }, { status });
}

export function requireSupabase() {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return { errorResponse: friendlyError("SUPABASE_NOT_CONFIGURED", 503) };
  }
  return { supabase };
}

/**
 * Authenticates the caller's session cookie for a specific room code.
 * Never trusts playerId/roomId passed from the client body!
 */
export async function authenticateRoomPlayer(request, roomCodeRaw) {
  const roomCode = normalizeRoomCode(roomCodeRaw);
  const { supabase, errorResponse } = requireSupabase();
  if (errorResponse) return { errorResponse };

  const token = readSessionTokenFromRequest(request, roomCode);
  if (!token) {
    return { errorResponse: friendlyError("UNAUTHORIZED", 401) };
  }

  const tokenHash = hashSessionToken(token);

  const { data: room, error: roomErr } = await supabase
    .from("rooms")
    .select("id, room_code, host_player_id, status, current_round, state_version, last_event, created_at, ended_at, expires_at")
    .eq("room_code", roomCode)
    .maybeSingle();

  if (roomErr || !room) {
    return { errorResponse: friendlyError("ROOM_NOT_FOUND", 404) };
  }

  const { data: player, error: playerErr } = await supabase
    .from("players")
    .select("id, room_id, player_name, avatar_id, seat_number, is_host, total_points, connection_status, last_seen_at, joined_at")
    .eq("room_id", room.id)
    .eq("session_token_hash", tokenHash)
    .maybeSingle();

  if (playerErr || !player) {
    return { errorResponse: friendlyError("UNAUTHORIZED", 401) };
  }

  // Update last_seen_at asynchronously without blocking
  supabase
    .from("players")
    .update({ last_seen_at: new Date().toISOString(), connection_status: "online" })
    .eq("id", player.id)
    .then(() => {});

  return { supabase, room, player };
}

/**
 * Best-effort Realtime broadcast pulse in addition to Postgres Changes on `rooms`,
 * ensuring super snappy sync across all devices. Never includes secret data!
 */
export async function broadcastRoomPulse(supabase, roomCode, eventType) {
  try {
    const channel = supabase.channel(`room-pulse:${roomCode}`);
    await new Promise((resolve) => {
      const timeout = setTimeout(resolve, 400);
      channel.subscribe((status) => {
        if (status === "SUBSCRIBED") {
          clearTimeout(timeout);
          resolve();
        }
      });
    });
    await channel.send({
      type: "broadcast",
      event: "state_changed",
      payload: { eventType, ts: Date.now() },
    });
    await supabase.removeChannel(channel);
  } catch {
    // Postgres Changes on `rooms` + visibility refetch act as reliable fallback
  }
}
