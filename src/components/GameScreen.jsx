
"use client";

import { useEffect, useState } from "react";
import {
    Crown,
    Flower2,
    Shield,
    UserRound,
    Eye,
    EyeOff,
    Sparkles,
    CheckCircle2,
    Trophy,
    Target,
    RefreshCw,
    Play,
    Flag,
    LoaderCircle,
    Medal,
} from "lucide-react";
import { PlayerAvatar } from "@/components/PlayerAvatar";

const CHARACTER_INFO = {
    RAJA: {
        title: "Raja",
        subtitle: "The Royal King",
        points: "1000",
        icon: Crown,
        color: "from-amber-400 to-yellow-600",
        description: "The ruler of the royal court!",
    },
    RANI: {
        title: "Rani",
        subtitle: "The Graceful Queen",
        points: "800",
        icon: Flower2,
        color: "from-pink-400 to-rose-600",
        description: "The queen of the royal court!",
    },
    SIPAHI: {
        title: "Sipahi",
        subtitle: "The Brave Guard",
        points: "600",
        icon: Shield,
        color: "from-sky-400 to-blue-600",
        description: "Find the Chor to earn 600 points!",
    },
    CHOR: {
        title: "Chor",
        subtitle: "The Clever Thief",
        points: "0",
        icon: UserRound,
        color: "from-purple-400 to-violet-700",
        description: "Stay hidden and avoid the Sipahi!",
    },
};

export default function GameScreen({ roomData, roomCode, onRefresh }) {
    const [revealing, setRevealing] = useState(false);
    const [guessing, setGuessing] = useState(false);
    const [selectedPlayer, setSelectedPlayer] = useState("");
    const [action, setAction] = useState("");
    const [error, setError] = useState("");
    const [isChitHidden, setIsChitHidden] = useState(false);

    useEffect(() => {
        setSelectedPlayer("");
        setIsChitHidden(false);
    }, [roomData?.round?.id]);

    const round = roomData?.round;
    const room = roomData?.room;
    const me = roomData?.me;
    const players = roomData?.players || [];
    const leaderboard = roomData?.leaderboard || [];

    const isHost = Boolean(me?.isHost);
    const isGameEnded = room?.status === "completed";

    const myCharacter = round?.myAssignment?.character;
    const isRevealed = round?.myAssignment?.isRevealed;
    const isGuessing = round?.status === "guessing";
    const isSipahi = round?.sipahiPlayerId === me?.id;
    const isComplete = Boolean(round?.guessSubmitted);

    const character = myCharacter ? CHARACTER_INFO[myCharacter] : null;
    const CharacterIcon = character?.icon;

    async function revealChit() {
        setRevealing(true);
        setError("");

        try {
            const response = await fetch(`/api/rooms/${roomCode}/reveal`, {
                method: "POST",
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || data.message || "Could not reveal your chit.");
            }

            await onRefresh?.();
        } catch (err) {
            setError(err.message);
        } finally {
            setRevealing(false);
        }
    }

    async function submitGuess() {
        if (!selectedPlayer) {
            setError("Please select a player first.");
            return;
        }

        setGuessing(true);
        setError("");

        try {
            const response = await fetch(`/api/rooms/${roomCode}/guess`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ guessedPlayerId: selectedPlayer }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || data.message || "Could not submit your guess.");
            }

            await onRefresh?.();
        } catch (err) {
            setError(err.message);
        } finally {
            setGuessing(false);
        }
    }

    async function performHostAction(actionName) {
        if (action) return;

        setAction(actionName);
        setError("");

        const endpoints = {
            next: "start",
            end: "end",
            playAgain: "play-again",
        };

        try {
            const response = await fetch(
                `/api/rooms/${roomCode}/${endpoints[actionName]}`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error || data.message || "The requested action could not be completed."
                );
            }

            await onRefresh?.();
        } catch (err) {
            setError(err.message);
        } finally {
            setAction("");
        }
    }

    return (
        <main className="min-h-screen px-4 py-8 sm:px-8">
            <div className="max-w-6xl mx-auto">

                {/* Header */}
                <header className="text-center mb-8">
                    <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-purple-950/50 px-4 py-2 text-amber-300 text-sm font-bold">
                        <Crown size={17} />
                        THE ROYAL COURT
                    </div>

                    <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-white mt-4">
                        {isGameEnded
                            ? "Game Over!"
                            : `Round ${round?.roundNumber || room?.currentRound || 1}`}
                    </h1>

                    <p className="text-purple-200 mt-2">
                        {isGameEnded
                            ? "The royal game has come to an end!"
                            : "Your royal adventure is underway!"}
                    </p>

                    <p className="text-amber-300 text-sm mt-2">
                        Room: {roomCode}
                    </p>
                </header>

                {/* Leaderboard */}
                <section className="rounded-3xl border border-amber-300/30 bg-purple-950/50 p-5 mb-8">
                    <div className="flex items-center gap-2 mb-5">
                        <Trophy className="text-amber-300" />
                        <h2 className="text-xl font-extrabold text-white">
                            {isGameEnded ? "Final Leaderboard" : "Royal Leaderboard"}
                        </h2>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {leaderboard.map((player) => (
                            <div
                                key={player.id}
                                className={`rounded-2xl border p-3 text-center ${player.isMe
                                    ? "border-amber-300 bg-amber-400/10"
                                    : "border-white/10 bg-white/5"
                                    }`}
                            >
                                <div className="flex justify-center mb-2">
                                    <PlayerAvatar
                                        avatarId={player.avatarId}
                                        name={player.playerName}
                                        size="md"
                                    />
                                </div>

                                <p className="text-white font-bold text-sm truncate">
                                    {player.playerName}
                                    {player.isMe ? " (You)" : ""}
                                </p>

                                <p className="text-amber-300 text-xl font-extrabold mt-1">
                                    {player.totalPoints ?? 0}
                                </p>

                                <p className="text-purple-300 text-xs">points</p>

                                {isGameEnded && (
                                    <p className="mt-2 text-xs font-bold text-amber-200">
                                        Rank #{player.rank}
                                    </p>
                                )}
                            </div>
                        ))}
                    </div>
                </section>

                {/* Private chit */}
                {!isGameEnded && !isRevealed && !isComplete && (
                    <section className="max-w-xl mx-auto text-center rounded-3xl border border-amber-300/40 bg-purple-950/60 p-7 sm:p-10 shadow-2xl">
                        <div className="flex justify-center mb-5">
                            <div className="w-24 h-24 rounded-full border border-amber-300/40 bg-purple-900 flex items-center justify-center">
                                <EyeOff size={42} className="text-amber-300" />
                            </div>
                        </div>

                        <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                            Your secret chit is ready!
                        </h2>

                        <p className="text-purple-200 mt-3 mb-7">
                            Only you can see your character. Make sure nobody else is looking!
                        </p>

                        <button
                            onClick={revealChit}
                            disabled={revealing}
                            className="w-full sm:w-auto rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-8 py-4 font-extrabold text-purple-950 shadow-lg hover:scale-105 transition disabled:opacity-60"
                        >
                            <span className="inline-flex items-center gap-2">
                                <Eye size={19} />
                                {revealing ? "Revealing..." : "Reveal My Chit"}
                            </span>
                        </button>
                    </section>
                )}

                {/* Revealed chit with Hide / Show option */}
                {!isGameEnded && isRevealed && character && !isComplete && (
                    <section className="max-w-xl mx-auto text-center rounded-3xl border border-amber-300/40 bg-purple-950/60 p-7 sm:p-10 shadow-2xl">

                        {isChitHidden ? (
                            <>
                                <div className="w-24 h-24 mx-auto rounded-3xl border border-amber-300/30 bg-purple-900 flex items-center justify-center mb-5">
                                    <EyeOff size={42} className="text-amber-300" />
                                </div>

                                <h2 className="text-2xl font-extrabold text-white">
                                    Your chit is hidden!
                                </h2>

                                <p className="text-purple-200 mt-2 mb-6">
                                    Your character is safely hidden from others.
                                </p>

                                <button
                                    onClick={() => setIsChitHidden(false)}
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-7 py-3 font-extrabold text-purple-950 hover:scale-105 transition"
                                >
                                    <Eye size={19} />
                                    Show My Chit
                                </button>
                            </>
                        ) : (
                            <>
                                <div
                                    className={`w-28 h-28 mx-auto rounded-3xl bg-gradient-to-br ${character.color} flex items-center justify-center shadow-xl mb-5`}
                                >
                                    <CharacterIcon size={58} className="text-white" />
                                </div>

                                <p className="text-amber-300 uppercase tracking-[0.25em] text-xs font-bold">
                                    Your secret character
                                </p>

                                <h2 className="text-4xl font-extrabold text-white mt-3">
                                    {character.title}
                                </h2>

                                <p className="text-purple-200 mt-2">
                                    {character.subtitle}
                                </p>

                                <p className="text-white/80 mt-4">
                                    {character.description}
                                </p>

                                <div className="mt-6 rounded-2xl bg-white/5 border border-white/10 p-4">
                                    <p className="text-purple-300 text-sm">Base points</p>
                                    <p className="text-3xl font-extrabold text-amber-300">
                                        {character.points}
                                    </p>
                                </div>

                                <div className="mt-5 flex items-center justify-center gap-2 text-emerald-300 text-sm">
                                    <CheckCircle2 size={18} />
                                    Your chit has been revealed
                                </div>

                                <button
                                    onClick={() => setIsChitHidden(true)}
                                    className="mt-7 inline-flex items-center justify-center gap-2 rounded-xl border border-amber-300/40 bg-white/5 px-7 py-3 font-bold text-amber-200 hover:bg-white/10 transition"
                                >
                                    <EyeOff size={19} />
                                    Hide Chit
                                </button>
                            </>
                        )}

                    </section>
                )}

                {/* Waiting for all players to reveal */}
                {!isGameEnded && isRevealed && !isGuessing && !isComplete && (
                    <section className="max-w-xl mx-auto mt-6 rounded-2xl border border-white/10 bg-white/5 p-5 text-center">
                        <RefreshCw className="mx-auto text-amber-300 animate-spin" size={24} />
                        <h3 className="text-white font-bold mt-3">
                            Waiting for other players
                        </h3>
                        <p className="text-purple-200 text-sm mt-1">
                            Revealed chits: {round?.revealedCount ?? 0}/4
                        </p>
                    </section>
                )}

                {/* Sipahi guessing */}
                {!isGameEnded && isGuessing && !isComplete && isSipahi && (
                    <section className="max-w-2xl mx-auto rounded-3xl border border-sky-300/40 bg-purple-950/70 p-6 sm:p-8">
                        <div className="text-center mb-6">
                            <Target size={42} className="mx-auto text-sky-300" />
                            <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-3">
                                Find the Chor!
                            </h2>
                            <p className="text-purple-200 mt-2">
                                You are the Sipahi. Choose who you think is the Chor.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            {players
                                .filter((player) => player.id !== me?.id)
                                .map((player) => (
                                    <button
                                        key={player.id}
                                        onClick={() => setSelectedPlayer(player.id)}
                                        className={`rounded-2xl border p-4 transition ${selectedPlayer === player.id
                                            ? "border-sky-300 bg-sky-400/20"
                                            : "border-white/15 bg-white/5 hover:bg-white/10"
                                            }`}
                                    >
                                        <div className="flex justify-center mb-3">
                                            <PlayerAvatar
                                                avatarId={player.avatarId}
                                                name={player.playerName}
                                                size="lg"
                                            />
                                        </div>

                                        <p className="text-white font-bold">
                                            {player.playerName}
                                        </p>

                                        <p className="text-purple-300 text-xs mt-1">
                                            {selectedPlayer === player.id
                                                ? "Selected"
                                                : "Select player"}
                                        </p>
                                    </button>
                                ))}
                        </div>

                        <button
                            onClick={submitGuess}
                            disabled={!selectedPlayer || guessing}
                            className="w-full mt-6 rounded-xl bg-gradient-to-r from-sky-400 to-blue-600 text-white font-extrabold py-4 disabled:opacity-40 hover:brightness-110 transition"
                        >
                            {guessing ? "Submitting guess..." : "Confirm My Guess"}
                        </button>
                    </section>
                )}

                {/* Other players waiting for Sipahi */}
                {!isGameEnded && isGuessing && !isComplete && !isSipahi && (
                    <section className="max-w-xl mx-auto rounded-3xl border border-sky-300/30 bg-purple-950/60 p-7 text-center">
                        <Shield size={42} className="mx-auto text-sky-300" />
                        <h2 className="text-2xl font-extrabold text-white mt-4">
                            Sipahi is on the hunt!
                        </h2>
                        <p className="text-purple-200 mt-2">
                            The Sipahi is deciding who the Chor might be. Wait for the result!
                        </p>
                    </section>
                )}

                {/* Official round results */}
                {isComplete && (
                    <section className="rounded-3xl border border-amber-300/40 bg-purple-950/70 p-6 sm:p-8">
                        <div className="text-center mb-7">
                            <Sparkles size={42} className="mx-auto text-amber-300" />
                            <h2 className="text-3xl font-extrabold text-white mt-3">
                                Round Results
                            </h2>

                            <p
                                className={`mt-3 text-xl font-bold ${round?.guessCorrect ? "text-emerald-300" : "text-rose-300"
                                    }`}
                            >
                                {round?.guessCorrect
                                    ? "The Chor was caught!"
                                    : "The Chor escaped!"}
                            </p>
                        </div>

                        <div className="space-y-3">
                            {(round?.results || []).map((result) => {
                                const info = CHARACTER_INFO[result.character];

                                return (
                                    <div
                                        key={result.playerId}
                                        className="flex items-center gap-3 rounded-xl bg-white/5 border border-white/10 p-4"
                                    >
                                        <PlayerAvatar
                                            avatarId={result.avatarId}
                                            name={result.playerName}
                                        />

                                        <div className="flex-1 min-w-0">
                                            <p className="text-white font-bold truncate">
                                                {result.playerName}
                                                {result.isMe ? " (You)" : ""}
                                            </p>
                                            <p className="text-purple-300 text-sm">
                                                {info?.title || result.character}
                                            </p>
                                        </div>

                                        <p className="text-amber-300 font-extrabold text-lg">
                                            +{result.pointsAwarded}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>

                        <p className="text-center text-purple-200 text-sm mt-6">
                            Your cumulative scores are updated in the leaderboard above.
                        </p>
                    </section>
                )}

                {/* Host controls after a completed round */}
                {!isGameEnded && isComplete && (
                    <section className="max-w-xl mx-auto mt-8 rounded-3xl border border-amber-300/30 bg-purple-950/60 p-6 text-center">
                        <Crown size={36} className="mx-auto text-amber-300" />

                        <h2 className="text-2xl font-extrabold text-white mt-3">
                            {isHost ? "What's Next, Host?" : "Round Completed!"}
                        </h2>

                        <p className="text-purple-200 text-sm mt-2">
                            {isHost
                                ? "Choose whether to continue the royal battle or finish the game."
                                : "Waiting for the host to choose the next step..."}
                        </p>

                        {isHost && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">
                                <button
                                    onClick={() => performHostAction("next")}
                                    disabled={Boolean(action)}
                                    className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-4 py-4 font-extrabold text-purple-950 transition hover:brightness-110 disabled:opacity-50"
                                >
                                    {action === "next" ? (
                                        <LoaderCircle size={19} className="animate-spin" />
                                    ) : (
                                        <Play size={19} fill="currentColor" />
                                    )}
                                    {action === "next" ? "Starting..." : "Next Round"}
                                </button>

                                <button
                                    onClick={() => performHostAction("end")}
                                    disabled={Boolean(action)}
                                    className="flex items-center justify-center gap-2 rounded-xl border border-rose-300/40 bg-rose-500/15 px-4 py-4 font-extrabold text-rose-200 transition hover:bg-rose-500/25 disabled:opacity-50"
                                >
                                    {action === "end" ? (
                                        <LoaderCircle size={19} className="animate-spin" />
                                    ) : (
                                        <Flag size={19} />
                                    )}
                                    {action === "end" ? "Ending..." : "End Game"}
                                </button>
                            </div>
                        )}
                    </section>
                )}

                {/* Final game screen */}
                {isGameEnded && (
                    <section className="max-w-xl mx-auto mt-8 rounded-3xl border border-amber-300/40 bg-purple-950/70 p-7 text-center shadow-2xl">
                        <div className="flex justify-center">
                            <div className="w-20 h-20 rounded-full bg-amber-300/15 flex items-center justify-center">
                                <Medal size={46} className="text-amber-300" />
                            </div>
                        </div>

                        <h2 className="text-3xl font-extrabold text-white mt-5">
                            Final Results!
                        </h2>

                        <p className="text-purple-200 mt-2">
                            The royal battle has ended. Congratulations to all players!
                        </p>

                        {leaderboard[0] && (
                            <div className="mt-6 rounded-2xl border border-amber-300/30 bg-amber-300/10 p-5">
                                <Trophy size={35} className="mx-auto text-amber-300" />
                                <p className="text-amber-200 text-xs uppercase tracking-widest font-bold mt-3">
                                    Champion
                                </p>
                                <p className="text-2xl font-extrabold text-white mt-1">
                                    {leaderboard[0].playerName}
                                </p>
                                <p className="text-amber-300 font-bold mt-1">
                                    {leaderboard[0].totalPoints} points
                                </p>
                            </div>
                        )}

                        {isHost ? (
                            <button
                                onClick={() => performHostAction("playAgain")}
                                disabled={Boolean(action)}
                                className="w-full mt-7 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-6 py-4 font-extrabold text-purple-950 transition hover:brightness-110 disabled:opacity-50"
                            >
                                {action === "playAgain" ? (
                                    <LoaderCircle size={20} className="animate-spin" />
                                ) : (
                                    <RefreshCw size={20} />
                                )}
                                {action === "playAgain" ? "Resetting Game..." : "Play Again"}
                            </button>
                        ) : (
                            <p className="text-purple-200 text-sm mt-7">
                                Waiting for the host to start a new game...
                            </p>
                        )}
                    </section>
                )}

                {/* Errors */}
                {error && (
                    <div
                        role="alert"
                        className="max-w-xl mx-auto mt-6 rounded-xl border border-rose-400/30 bg-rose-500/10 p-4 text-center text-rose-200"
                    >
                        {error}
                    </div>
                )}

                <p className="text-center text-purple-300/60 text-xs mt-10">
                    Your secret identity remains private.
                </p>
            </div>
        </main>
    );
}
