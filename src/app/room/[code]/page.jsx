
"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
    Crown,
    Users,
    Copy,
    Check,
    LoaderCircle,
    Shield,
    Wifi,
    WifiOff,
    Play,
    ArrowLeft,
    ArrowRight,
    Sparkles,
} from "lucide-react";
import { PlayerAvatar } from "@/components/PlayerAvatar";
import GameScreen from "@/components/GameScreen";
import { AVATARS, REQUIRED_PLAYERS } from "@/lib/constants";

export default function WaitingRoomPage() {
    const params = useParams();
    const code = String(params.code || "").toUpperCase();

    const [roomData, setRoomData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [starting, setStarting] = useState(false);
    const [error, setError] = useState("");
    const [copied, setCopied] = useState(false);

    // New player invitation joining
    const [needsJoin, setNeedsJoin] = useState(false);
    const [playerName, setPlayerName] = useState("");
    const [avatarId, setAvatarId] = useState("lotus");
    const [joining, setJoining] = useState(false);

    const players = roomData?.players || [];
    const me = roomData?.me;
    const isHost = Boolean(me?.isHost);
    const playerCount = players.length;
    const isFull = playerCount === REQUIRED_PLAYERS;

    const fetchRoomState = useCallback(async () => {
        if (needsJoin) return;

        try {
            const response = await fetch(`/api/rooms/${code}/state`, {
                cache: "no-store",
            });

            const data = await response.json();

            // New visitor: show the Join Room form
            if (response.status === 401) {
                setNeedsJoin(true);
                setError("");
                return;
            }

            if (!response.ok) {
                throw new Error(data?.message || data?.error || "Unable to load room.");
            }

            setRoomData(data);
            setNeedsJoin(false);
            setError("");
        } catch (err) {
            setError(err.message || "Connection problem. Retrying...");
        } finally {
            setLoading(false);
        }
    }, [code, needsJoin]);

    const sendHeartbeat = useCallback(async () => {
        try {
            await fetch(`/api/rooms/${code}/heartbeat`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ claimHost: true }),
            });
        } catch {
            // The next heartbeat will retry automatically.
        }
    }, [code]);

    useEffect(() => {
        if (!code) return;

        fetchRoomState();
        sendHeartbeat();

        const stateTimer = setInterval(fetchRoomState, 3000);
        const heartbeatTimer = setInterval(sendHeartbeat, 10000);

        return () => {
            clearInterval(stateTimer);
            clearInterval(heartbeatTimer);
        };
    }, [code, fetchRoomState, sendHeartbeat]);

    async function copyInvite() {
        const invite = `${window.location.origin}/room/${code}`;

        try {
            await navigator.clipboard.writeText(invite);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            setError("Unable to copy the invitation link.");
        }
    }

    async function joinRoom(event) {
        event.preventDefault();

        if (joining) return;

        const cleanName = playerName.trim();

        if (cleanName.length < 2) {
            setError("Please enter a name with at least 2 characters.");
            return;
        }

        setJoining(true);
        setError("");

        try {
            const response = await fetch(`/api/rooms/${code}/join`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    playerName: cleanName,
                    avatarId,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data?.message || data?.error || "Unable to join this room."
                );
            }

            // The API sets the player's session cookie.
            // Reload the room page so the new session is authenticated.
            window.location.replace(`/room/${code}`);
        } catch (err) {
            setError(err.message || "Unable to join the room. Please try again.");
            setJoining(false);
        }
    }

    async function startGame() {
        if (!isHost || !isFull || starting) return;

        setStarting(true);
        setError("");

        try {
            const response = await fetch(`/api/rooms/${code}/start`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data?.message || data?.error || "Unable to start game.");
            }

            await fetchRoomState();
        } catch (err) {
            setError(err.message || "Unable to start the game.");
        } finally {
            setStarting(false);
        }
    }

    if (loading) {
        return (
            <main className="flex min-h-screen items-center justify-center px-4">
                <div className="text-center">
                    <LoaderCircle className="mx-auto animate-spin text-amber-300" size={42} />
                    <p className="mt-4 font-display text-xl font-bold text-white">
                        Entering the royal court...
                    </p>
                </div>
            </main>
        );
    }


    if (needsJoin) {
        return (
            <main className="royal-pattern relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-8">
                <div className="pointer-events-none absolute -left-32 top-24 h-72 w-72 rounded-full bg-purple-500/20 blur-3xl" />
                <div className="pointer-events-none absolute -right-28 bottom-0 h-80 w-80 rounded-full bg-amber-400/10 blur-3xl" />

                <div className="relative z-10 my-auto w-full max-w-md rounded-3xl border border-amber-300/30 bg-[#211044] p-5 shadow-2xl shadow-black/50 sm:p-7">

                    <div className="mb-6 flex items-start justify-between">
                        <div>
                            <p className="text-xs font-bold uppercase tracking-[0.25em] text-amber-300/70">
                                Enter the royal court
                            </p>
                            <h2 className="mt-2 font-display text-3xl font-extrabold text-white">
                                Join a room
                            </h2>
                            <p className="mt-1 text-sm text-purple-100/60">
                                Enter the code shared by your host.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => window.location.href = "/"}
                            aria-label="Close"
                            className="rounded-xl px-3 py-2 text-xl text-purple-200/70 transition hover:bg-white/10 hover:text-white"
                        >
                            ×
                        </button>
                    </div>

                    <form onSubmit={joinRoom} className="space-y-5">

                        <div>
                            <label className="mb-2 block text-sm font-bold text-amber-100">
                                Your player name
                            </label>
                            <input
                                value={playerName}
                                onChange={(e) => setPlayerName(e.target.value)}
                                maxLength={20}
                                minLength={2}
                                required
                                autoFocus
                                placeholder="e.g. RoyalTiger"
                                className="w-full rounded-xl border border-white/15 bg-black/20 px-4 py-3 text-white outline-none transition placeholder:text-purple-200/30 focus:border-amber-300 focus:ring-2 focus:ring-amber-300/20"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-bold text-amber-100">
                                Room code
                            </label>
                            <input
                                value={code}
                                readOnly
                                className="w-full rounded-xl border border-amber-300/30 bg-black/20 px-4 py-3 text-center font-mono text-xl font-black tracking-[0.35em] text-amber-200 outline-none"
                            />
                        </div>

                        <div>
                            <label className="mb-3 block text-sm font-bold text-amber-100">
                                Choose your avatar
                            </label>

                            <div className="grid grid-cols-4 gap-3">
                                {AVATARS.map((avatar) => (
                                    <button
                                        type="button"
                                        key={avatar.id}
                                        onClick={() => setAvatarId(avatar.id)}
                                        className={`flex flex-col items-center gap-1.5 rounded-xl border p-2 transition ${avatarId === avatar.id
                                            ? "border-amber-300 bg-amber-300/10 ring-2 ring-amber-300/20"
                                            : "border-white/10 bg-white/[0.03] hover:border-white/30"
                                            }`}
                                    >
                                        <PlayerAvatar
                                            avatarId={avatar.id}
                                            size="md"
                                        />
                                        <span className="text-[10px] font-semibold text-purple-100/75">
                                            {avatar.label}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {error && (
                            <p
                                role="alert"
                                className="rounded-xl border border-red-400/30 bg-red-500/10 px-3 py-2 text-sm text-red-200"
                            >
                                {error}
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={joining}
                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-4 py-3.5 font-extrabold text-purple-950 shadow-lg transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {joining ? (
                                <>
                                    <LoaderCircle className="animate-spin" size={19} />
                                    Connecting...
                                </>
                            ) : (
                                <>
                                    Join the game
                                    <ArrowRight size={18} />
                                </>
                            )}
                        </button>
                    </form>
                </div>
            </main>
        );
    }


    if (!roomData) {
        return (
            <main className="flex min-h-screen items-center justify-center px-4">
                <div className="glass-royal w-full max-w-md rounded-3xl p-7 text-center">
                    <WifiOff className="mx-auto text-red-300" size={36} />
                    <h1 className="mt-4 font-display text-2xl font-bold text-white">
                        Unable to enter room
                    </h1>
                    <p className="mt-2 text-sm text-purple-100/70">{error}</p>
                    <button
                        onClick={fetchRoomState}
                        className="mt-5 rounded-xl bg-amber-400 px-5 py-3 font-bold text-purple-950"
                    >
                        Try again
                    </button>
                </div>
            </main>
        );
    }

    const gameStarted = roomData.room?.status !== "waiting";
    if (gameStarted) {
        return (
            <GameScreen
                roomData={roomData}
                roomCode={code}
                onRefresh={fetchRoomState}
            />
        );
    }

    return (
        <main className="royal-pattern min-h-screen px-4 py-7 sm:px-8">
            <div className="mx-auto max-w-5xl">
                <header className="flex items-center justify-between gap-3">
                    <a href="/" className="flex items-center gap-2 text-sm font-bold text-amber-200">
                        <ArrowLeft size={17} />
                        <span className="hidden sm:inline">Back to home</span>
                    </a>
                    <div className="flex items-center gap-2">
                        <Crown className="text-amber-300" size={23} />
                        <span className="font-display text-lg font-extrabold text-white">
                            Royal Games
                        </span>
                    </div>
                </header>

                <section className="mt-9 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-300/30 bg-amber-300/10 text-amber-300">
                        <Crown size={29} />
                    </div>

                    <p className="mt-5 text-xs font-bold uppercase tracking-[0.3em] text-amber-300/70">
                        The royal court
                    </p>

                    <h1 className="mt-2 font-display text-4xl font-black text-white sm:text-5xl">
                        {gameStarted ? "The game has begun!" : "Waiting for players"}
                    </h1>

                    <p className="mt-3 text-sm text-purple-100/65 sm:text-base">
                        {gameStarted
                            ? "Your royal adventure is underway."
                            : "Invite your friends. The court needs four players!"}
                    </p>
                </section>

                {/* Room invitation */}
                <section className="glass-royal mx-auto mt-8 max-w-xl rounded-3xl p-5 text-center sm:p-6">
                    <p className="text-xs font-bold uppercase tracking-[0.25em] text-amber-200/65">
                        Room code
                    </p>
                    <p className="mt-2 font-mono text-4xl font-black tracking-[0.3em] text-amber-300">
                        {code}
                    </p>

                    <button
                        onClick={copyInvite}
                        className="mt-4 inline-flex items-center gap-2 rounded-xl border border-amber-300/40 px-5 py-2.5 text-sm font-bold text-amber-100 transition hover:bg-amber-300/10"
                    >
                        {copied ? <Check size={17} /> : <Copy size={17} />}
                        {copied ? "Invite link copied!" : "Copy invitation link"}
                    </button>
                </section>

                {/* Player count */}
                <section className="mt-9">
                    <div className="mb-4 flex items-center justify-between">
                        <div>
                            <h2 className="font-display text-2xl font-extrabold text-white">
                                Your players
                            </h2>
                            <p className="mt-1 text-xs text-purple-100/55">
                                Four seats in the royal court
                            </p>
                        </div>

                        <div className="flex items-center gap-2 rounded-full border border-amber-300/20 bg-amber-300/10 px-4 py-2 text-sm font-bold text-amber-200">
                            <Users size={16} />
                            {playerCount}/{REQUIRED_PLAYERS}
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
                        {[0, 1, 2, 3].map((index) => {
                            const player = players.find(
                                (item) => item.seatNumber === index + 1
                            );

                            return (
                                <div
                                    key={index}
                                    className={`flex min-h-48 flex-col items-center justify-center rounded-3xl border p-4 text-center transition ${player
                                        ? "border-amber-300/25 bg-white/[0.07]"
                                        : "border-dashed border-white/15 bg-white/[0.025]"
                                        }`}
                                >
                                    {player ? (
                                        <>
                                            <PlayerAvatar
                                                avatarId={player.avatarId}
                                                name={player.playerName}
                                                size="xl"
                                            />

                                            <p className="mt-3 max-w-full break-words font-display text-lg font-bold text-white">
                                                {player.playerName}
                                            </p>

                                            {player.isHost && (
                                                <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-amber-300/15 px-2.5 py-1 text-[10px] font-bold text-amber-200">
                                                    <Crown size={11} /> HOST
                                                </span>
                                            )}

                                            <span className={`mt-2 flex items-center gap-1 text-[10px] font-semibold ${player.connectionStatus === "online"
                                                ? "text-emerald-300"
                                                : player.connectionStatus === "away"
                                                    ? "text-amber-300"
                                                    : "text-red-300"
                                                }`}>
                                                {player.connectionStatus === "online" ? (
                                                    <Wifi size={12} />
                                                ) : (
                                                    <WifiOff size={12} />
                                                )}
                                                {player.connectionStatus}
                                            </span>

                                            {player.isMe && (
                                                <span className="mt-1 text-[10px] font-bold text-sky-300">
                                                    YOU
                                                </span>
                                            )}
                                        </>
                                    ) : (
                                        <>
                                            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-dashed border-white/20 text-purple-200/35">
                                                <Users size={27} />
                                            </div>
                                            <p className="mt-3 font-bold text-purple-100/50">
                                                Empty seat
                                            </p>
                                            <p className="mt-1 text-xs text-purple-100/30">
                                                Waiting for player
                                            </p>
                                        </>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </section>

                {/* Start game */}
                <section className="mx-auto mt-9 max-w-xl text-center">
                    {error && (
                        <p role="alert" className="mb-4 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                            {error}
                        </p>
                    )}

                    {gameStarted ? (
                        <div className="rounded-2xl border border-emerald-300/30 bg-emerald-400/10 p-5">
                            <Sparkles className="mx-auto text-emerald-300" size={28} />
                            <p className="mt-2 font-display text-xl font-bold text-white">
                                Game started successfully
                            </p>
                            <p className="mt-1 text-sm text-purple-100/65">
                                The game screen will be available in the next implementation step.
                            </p>
                        </div>
                    ) : isHost ? (
                        <>
                            <button
                                onClick={startGame}
                                disabled={!isFull || starting}
                                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 px-6 py-4 font-extrabold text-purple-950 shadow-xl transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                {starting ? (
                                    <><LoaderCircle className="animate-spin" size={20} /> Starting...</>
                                ) : (
                                    <><Play size={20} fill="currentColor" /> Start Game</>
                                )}
                            </button>
                            <p className="mt-3 text-xs text-purple-100/55">
                                {isFull
                                    ? "All four players are ready. Let the royal battle begin!"
                                    : `Waiting for ${REQUIRED_PLAYERS - playerCount} more player(s) to join.`}
                            </p>
                        </>
                    ) : (
                        <div className="rounded-2xl border border-amber-300/20 bg-white/[0.045] p-5">
                            <LoaderCircle className="mx-auto animate-spin text-amber-300" size={27} />
                            <p className="mt-3 font-display text-lg font-bold text-white">
                                Waiting for the host
                            </p>
                            <p className="mt-1 text-xs text-purple-100/55">
                                The host will start the game when all four players have joined.
                            </p>
                        </div>
                    )}
                </section>

                <footer className="py-9 text-center text-xs text-purple-100/35">
                    <Shield className="mx-auto mb-2 text-amber-300/40" size={18} />
                    Your secret identity remains private.
                </footer>
            </div>
        </main>
    );
}
