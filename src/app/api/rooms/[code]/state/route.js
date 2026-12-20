import { NextResponse } from "next/server";
import { buildRankedLeaderboard } from "@/lib/gameLogic";
import { authenticateRoomPlayer } from "@/lib/serverHelpers";

export async function GET(request, { params }) {
  const { code } = await params;
  const auth = await authenticateRoomPlayer(request, code);
  if (auth.errorResponse) return auth.errorResponse;

  const { supabase, room, player: me } = auth;

  // Fetch public player info (NEVER include session_token_hash)
  const { data: playersRaw } = await supabase
    .from("players")
    .select(
      "id, player_name, avatar_id, seat_number, is_host, total_points, connection_status, last_seen_at, joined_at"
    )
    .eq("room_id", room.id)
    .order("seat_number", { ascending: true });

  const nowMs = Date.now();
  const players = (playersRaw || []).map((p) => {
    const ageMs = nowMs - new Date(p.last_seen_at).getTime();
    let liveStatus = p.connection_status;
    if (ageMs > 45_000) liveStatus = "offline";
    else if (ageMs > 20_000 && liveStatus === "online") liveStatus = "away";

    return {
      id: p.id,
      playerName: p.player_name,
      avatarId: p.avatar_id,
      seatNumber: p.seat_number,
      isHost: p.id === room.host_player_id,
      totalPoints: p.total_points,
      connectionStatus: liveStatus,
      isMe: p.id === me.id,
    };
  });

  // Base response (safe for every phase)
  const payload = {
    room: {
      id: room.id,
      roomCode: room.room_code,
      hostPlayerId: room.host_player_id,
      status: room.status,
      currentRound: room.current_round,
      stateVersion: room.state_version,
      lastEvent: room.last_event,
      createdAt: room.created_at,
      endedAt: room.ended_at,
    },
    me: {
      id: me.id,
      playerName: me.player_name,
      avatarId: me.avatar_id,
      seatNumber: me.seat_number,
      isHost: me.id === room.host_player_id,
      totalPoints: me.total_points,
    },
    players,
    leaderboard: buildRankedLeaderboard(
      players.map((p) => ({
        id: p.id,
        playerName: p.playerName,
        avatarId: p.avatarId,
        seatNumber: p.seatNumber,
        isHost: p.isHost,
        isMe: p.isMe,
        total_points: p.totalPoints,
      }))
    ),
    round: null,
    roundHistory: [],
  };

  // Current round info (strictly privacy-filtered!)
  if (room.current_round > 0 && room.status !== "waiting") {
    const { data: currentRound } = await supabase
      .from("rounds")
      .select(
        "id, round_number, status, sipahi_player_id, guess_submitted, guessed_player_id, actual_chor_player_id, guess_correct, completed_at"
      )
      .eq("room_id", room.id)
      .eq("round_number", room.current_round)
      .maybeSingle();

    if (currentRound) {
      const { data: assignments } = await supabase
        .from("round_assignments")
        .select("player_id, character, is_revealed, points_awarded")
        .eq("round_id", currentRound.id);

      const safeAssignments = assignments || [];
      const myAssign = safeAssignments.find((a) => a.player_id === me.id);
      const revealedPlayerIds = safeAssignments
        .filter((a) => a.is_revealed)
        .map((a) => a.player_id);

      const isOfficiallyRevealed =
        currentRound.guess_submitted ||
        currentRound.status === "revealed" ||
        (room.status === "completed" && currentRound.guess_correct !== null);

      const isGuessingPhase = currentRound.status === "guessing";

      payload.round = {
        id: currentRound.id,
        roundNumber: currentRound.round_number,
        status: currentRound.status,
        revealedPlayerIds,
        revealedCount: revealedPlayerIds.length,
        // STRICT PRIVACY: only return caller's own character AFTER they explicitly click reveal
        // (or once the round is officially revealed).
        myAssignment: myAssign
          ? {
              isRevealed: myAssign.is_revealed,
              character:
                myAssign.is_revealed || isOfficiallyRevealed
                  ? myAssign.character
                  : null,
              pointsAwarded: isOfficiallyRevealed ? myAssign.points_awarded : null,
            }
          : null,
        // STRICT PRIVACY: Sipahi identity is ONLY exposed once ALL 4 players revealed!
        sipahiPlayerId:
          isGuessingPhase || isOfficiallyRevealed
            ? currentRound.sipahi_player_id
            : null,
        guessSubmitted: currentRound.guess_submitted,
        // STRICT PRIVACY: guess target, actual Chor, and outcome ONLY after official reveal!
        guessedPlayerId: isOfficiallyRevealed ? currentRound.guessed_player_id : null,
        actualChorPlayerId: isOfficiallyRevealed
          ? currentRound.actual_chor_player_id
          : null,
        guessCorrect: isOfficiallyRevealed ? currentRound.guess_correct : null,
        // Full reveal table ONLY after Sipahi confirms guess
        results: isOfficiallyRevealed
          ? safeAssignments.map((a) => {
              const p = players.find((pl) => pl.id === a.player_id);
              return {
                playerId: a.player_id,
                playerName: p?.playerName || "Player",
                avatarId: p?.avatarId || "lotus",
                seatNumber: p?.seatNumber || 0,
                isMe: a.player_id === me.id,
                character: a.character,
                pointsAwarded: a.points_awarded ?? 0,
              };
            })
          : null,
      };
    }

    // Completed round history (only rounds whose guess was officially revealed)
    const { data: pastRounds } = await supabase
      .from("rounds")
      .select("id, round_number, guess_correct, guessed_player_id, actual_chor_player_id, sipahi_player_id")
      .eq("room_id", room.id)
      .eq("guess_submitted", true)
      .order("round_number", { ascending: false })
      .limit(10);

    if (pastRounds && pastRounds.length > 0) {
      const roundIds = pastRounds.map((r) => r.id);
      const { data: pastAssigns } = await supabase
        .from("round_assignments")
        .select("round_id, player_id, character, points_awarded")
        .in("round_id", roundIds);

      payload.roundHistory = pastRounds.map((r) => ({
        roundNumber: r.round_number,
        guessCorrect: r.guess_correct,
        entries: (pastAssigns || [])
          .filter((a) => a.round_id === r.id)
          .map((a) => {
            const p = players.find((pl) => pl.id === a.player_id);
            return {
              playerId: a.player_id,
              playerName: p?.playerName || "Player",
              character: a.character,
              pointsAwarded: a.points_awarded ?? 0,
            };
          }),
      }));
    }
  }

  return NextResponse.json(payload, {
    headers: {
      "Cache-Control": "no-store, no-cache, must-revalidate",
    },
  });
}
