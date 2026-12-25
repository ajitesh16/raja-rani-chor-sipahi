
"use client";

import { useState } from "react";
import {
    Crown,
    Users,
    DoorOpen,
    Plus,
    ArrowRight,
    Copy,
    Check,
    Sparkles,
    Shield,
    ScrollText,
    LoaderCircle,
    RefreshCw,
} from "lucide-react";
import { PlayerAvatar } from "@/components/PlayerAvatar";
import { RajaIllustration, RaniIllustration, SipahiIllustration, ChorIllustration } from "@/components/CharacterIllustrations";
import { AVATARS, REQUIRED_PLAYERS } from "@/lib/constants";

const CHARACTERS = [
    { name: "Raja", points: "1000 pts", color: "text-amber-300", Illustration: RajaIllustration },
    { name: "Rani", points: "800 pts", color: "text-pink-300", Illustration: RaniIllustration },
    { name: "Sipahi", points: "600 pts*", color: "text-sky-300", Illustration: SipahiIllustration },
    { name: "Chor", points: "0 / 600 pts", color: "text-teal-300", Illustration: ChorIllustration },
];

export default function HomePage() {
    const [mode, setMode] = useState(null);
    const [playerName, setPlayerName] = useState("");
    const [avatarId, setAvatarId] = useState("lotus");
    const [roomCode, setRoomCode] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(null);
    const [copied, setCopied] = useState(false);

    function openMode(nextMode) {
        setMode(nextMode);
        setError("");
        setSuccess(null);
    }

    function closeMode() {
        setMode(null);
        setError("");
        setSuccess(null);
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");

        const cleanName = playerName.trim();
        if (cleanName.length < 2 || cleanName.length > 20) {
            setError("Please enter a name between 2 and 20 characters.");
            return;
        }

        if (mode === "join" && roomCode.trim().length !== 6) {
            setError("Please enter the 6-character room code.");
            return;
        }

        setLoading(true);

        try {
            const endpoint =
                mode === "create"
                    ? "/api/rooms"
                    : `/api/rooms/${roomCode.trim().toUpperCase()}/join`;

            const response = await fetch(endpoint, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    playerName: cleanName,
                    avatarId,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data?.error || data?.message || "Something went wrong. Please try again."
                );
            }

            setSuccess({
                roomCode: data.roomCode || roomCode.trim().toUpperCase(),
                playerName: cleanName,
                seatNumber: data.seatNumber,
                isHost: mode === "create",
            });
        } catch (err) {
            setError(err.message || "Unable to connect to the room.");
        } finally {
            setLoading(false);
        }
    }

    async function copyRoomCode() {
        if (!success?.roomCode) return;
        try {
            await navigator.clipboard.writeText(success.roomCode);
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
        } catch {
            setError("Couldn't copy automatically. Please copy the room code manually.");
        }
    }

    return (
        <main className="royal-pattern relative min-h-screen overflow-hidden px-4 py-6 sm:px-8 sm:py-10">
            {/* Decorative background */}
            <div className="pointer-events-none absolute -left-32 top-24 h-72 w-72 rounded-full bg-purple-500/20 blur-3xl" />
            <div className="pointer-events-none absolute -right-28 top-72 h-80 w-80 rounded-full bg-amber-400/10 blur-3xl" />
            <div className="pointer-events-none absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-pink-500/10 blur-3xl" />

            <div className="relative z-10 mx-auto max-w-6xl">
                {/* Header */}
                <header className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-amber-300/50 bg-amber-400/15 text-amber-300 shadow-lg">
                            <Crown size={25} />
                        </div>
                        <div>
                            <p className="font-display text-xl font-extrabold tracking-wide text-white sm:text-2xl">
                                Royal Games
                            </p>
                            <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-amber-200/70">
                                The Palace of Fun
                            </p>
                        </div>
                    </div>
                    <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-amber-100/80 sm:flex">
                        <Users size={15} />
                        4 players • 1 royal battle
                    </div>
                </header>

                {/* Hero */}
                <section className="grid items-center gap-8 pb-12 pt-12 md:grid-cols-[1.05fr_0.95fr] md:gap-4 md:pb-16 md:pt-16">
                    <div className="text-center md:text-left">
                        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-300/10 px-4 py-2 text-xs font-bold uppercase tracking-wider text-amber-200">
                            <Sparkles size={14} />
                            A classic Indian game, reimagined
                        </div>

                        <h1 className="font-display text-5xl font-black leading-[1.08] tracking-tight text-white sm:text-6xl lg:text-7xl">
                            Raja Rani
                            <span className="block text-gold-gradient">Chor Sipahi</span>
                        </h1>

                        <p className="mx-auto mt-6 max-w-xl text-base leading-7 text-purple-100/75 sm:text-lg md:mx-0">
                            Gather your friends, pick your secret identity, and enter the
                            royal court. Can the Sipahi catch the clever Chor?
                        </p>

                        <div className="mx-auto mt-8 grid max-w-md grid-cols-2 gap-3 md:mx-0">
                            <button
                                onClick={() => openMode("create")}
                                className="group flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 px-4 py-3 font-extrabold text-purple-950 shadow-lg shadow-orange-950/30 transition hover:-translate-y-1 hover:from-amber-300 hover:to-orange-400 active:translate-y-0"
                            >
                                <Plus size={19} />
                                Create Room
                            </button>
                            <button
                                onClick={() => openMode("join")}
                                className="flex min-h-14 items-center justify-center gap-2 rounded-2xl border border-amber-300/50 bg-white/5 px-4 py-3 font-extrabold text-amber-100 transition hover:-translate-y-1 hover:bg-white/10 active:translate-y-0"
                            >
                                <DoorOpen size={19} />
                                Join Room
                            </button>
                        </div>

                        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-purple-200/60 md:justify-start">
                            <span className="flex items-center gap-1.5"><Shield size={14} /> Private chits</span>
                            <span className="flex items-center gap-1.5"><Users size={14} /> Exactly 4 players</span>
                            <span className="flex items-center gap-1.5"><Sparkles size={14} /> Free to play</span>
                        </div>
                    </div>

                    {/* Character showcase */}
                    <div className="relative mx-auto w-full max-w-lg">
                        <div className="absolute inset-8 rounded-full bg-purple-500/20 blur-3xl" />
                        <div className="relative grid grid-cols-2 gap-3 sm:gap-4">
                            {CHARACTERS.map(({ name, points, color, Illustration }, index) => (
                                <div
                                    key={name}
                                    className={`group rounded-3xl border border-white/10 bg-white/[0.055] p-3 text-center shadow-xl backdrop-blur-sm transition duration-300 hover:-translate-y-2 hover:border-amber-300/40 sm:p-4 ${index === 1 || index === 2 ? "sm:translate-y-5" : ""
                                        }`}
                                >
                                    <div className="mx-auto w-full max-w-[150px] transition duration-300 group-hover:scale-105">
                                        <Illustration className="h-auto w-full" />
                                    </div>
                                    <p className="font-display text-xl font-extrabold text-white">{name}</p>
                                    <p className={`mt-0.5 text-xs font-bold ${color}`}>{points}</p>
                                </div>
                            ))}
                        </div>
                        <div className="absolute -right-2 top-1/2 hidden -translate-y-1/2 rounded-full border border-amber-300/30 bg-purple-950/90 px-3 py-2 text-xs font-bold text-amber-200 shadow-xl sm:block">
                            Who is the Chor?
                        </div>
                    </div>
                </section>

                {/* How to play */}
                <section className="pb-12">
                    <div className="mb-6 text-center">
                        <p className="text-xs font-bold uppercase tracking-[0.3em] text-amber-300/80">The royal rules</p>
                        <h2 className="mt-2 font-display text-3xl font-extrabold text-white sm:text-4xl">How to play</h2>
                        <p className="mt-2 text-sm text-purple-100/60">Four players. Four secret chits. One clever guess.</p>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3">
                        {[
                            { number: "01", title: "Gather your court", description: "Create a room and invite three friends using your room code.", icon: Users },
                            { number: "02", title: "Reveal your chit", description: "Everyone privately discovers their role. The Sipahi is revealed to the court.", icon: ScrollText },
                            { number: "03", title: "Catch the Chor", description: "The Sipahi makes a guess. Points are awarded and the next royal round begins.", icon: Crown },
                        ].map(({ number, title, description, icon: Icon }) => (
                            <div key={number} className="rounded-2xl border border-white/10 bg-white/[0.045] p-5">
                                <div className="flex items-center justify-between">
                                    <span className="font-display text-2xl font-black text-amber-300/50">{number}</span>
                                    <Icon className="text-amber-300" size={22} />
                                </div>
                                <h3 className="mt-4 font-display text-xl font-bold text-white">{title}</h3>
                                <p className="mt-2 text-sm leading-6 text-purple-100/65">{description}</p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Footer */}
                <footer className="border-t border-white/10 py-6 text-center text-xs text-purple-200/45">
                    Made for friends, family, and a little royal mischief. <span className="text-amber-300">✦</span>
                </footer>
            </div>

            {/* Create / Join modal */}
            {mode && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget && !loading) closeMode();
                    }}
                >
                    <div className="my-auto w-full max-w-md rounded-3xl border border-amber-300/30 bg-[#211044] p-5 shadow-2xl shadow-black/50 sm:p-7">
                        {!success ? (
                            <>
                                <div className="mb-6 flex items-start justify-between">
                                    <div>
                                        <p className="text-xs font-bold uppercase tracking-[0.25em] text-amber-300/70">
                                            {mode === "create" ? "Your royal court awaits" : "Enter the royal court"}
                                        </p>
                                        <h2 className="mt-2 font-display text-3xl font-extrabold text-white">
                                            {mode === "create" ? "Create a room" : "Join a room"}
                                        </h2>
                                        <p className="mt-1 text-sm text-purple-100/60">
                                            {mode === "create"
                                                ? "You'll be the host of this game."
                                                : "Enter the code shared by your host."}
                                        </p>
                                    </div>
                                    <button
                                        onClick={closeMode}
                                        disabled={loading}
                                        aria-label="Close"
                                        className="rounded-xl px-3 py-2 text-xl text-purple-200/70 transition hover:bg-white/10 hover:text-white"
                                    >
                                        ×
                                    </button>
                                </div>

                                <form onSubmit={handleSubmit} className="space-y-5">
                                    <div>
                                        <label htmlFor="playerName" className="mb-2 block text-sm font-bold text-amber-100">
                                            Your player name
                                        </label>
                                        <input
                                            id="playerName"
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

                                    {mode === "join" && (
                                        <div>
                                            <label htmlFor="roomCode" className="mb-2 block text-sm font-bold text-amber-100">
                                                Room code
                                            </label>
                                            <input
                                                id="roomCode"
                                                value={roomCode}
                                                onChange={(e) => setRoomCode(e.target.value.toUpperCase().replace(/[^A-Z2-9]/g, "").slice(0, 6))}
                                                maxLength={6}
                                                minLength={6}
                                                required
                                                placeholder="ABC234"
                                                className="w-full rounded-xl border border-amber-300/30 bg-black/20 px-4 py-3 text-center font-mono text-xl font-black tracking-[0.35em] text-amber-200 outline-none transition placeholder:text-purple-200/25 focus:border-amber-300 focus:ring-2 focus:ring-amber-300/20"
                                            />
                                        </div>
                                    )}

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
                                                    <PlayerAvatar avatarId={avatar.id} size="md" />
                                                    <span className="text-[10px] font-semibold text-purple-100/75">{avatar.label}</span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {error && (
                                        <p role="alert" className="rounded-xl border border-red-400/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">
                                            {error}
                                        </p>
                                    )}

                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-4 py-3.5 font-extrabold text-purple-950 shadow-lg transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {loading ? (
                                            <><LoaderCircle className="animate-spin" size={19} /> Connecting...</>
                                        ) : (
                                            <>{mode === "create" ? "Create my room" : "Join the game"} <ArrowRight size={18} /></>
                                        )}
                                    </button>
                                </form>
                            </>
                        ) : (
                            <div className="py-5 text-center">
                                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-emerald-300/30 bg-emerald-400/10 text-emerald-300">
                                    <Check size={32} />
                                </div>
                                <p className="mt-5 text-xs font-bold uppercase tracking-[0.25em] text-amber-300/70">
                                    {success.isHost ? "Your royal court is ready" : "Welcome to the royal court"}
                                </p>
                                <h2 className="mt-2 font-display text-3xl font-extrabold text-white">
                                    {success.isHost ? "Room created!" : "You've joined!"}
                                </h2>
                                <p className="mt-2 text-sm text-purple-100/65">
                                    Welcome, {success.playerName}. {success.isHost ? "Share this code with your friends." : "You're now part of the game."}
                                </p>

                                <div className="mt-6 rounded-2xl border border-amber-300/30 bg-black/20 p-5">
                                    <p className="text-xs font-bold uppercase tracking-widest text-amber-200/65">Your room code</p>
                                    <p className="mt-2 font-mono text-4xl font-black tracking-[0.25em] text-amber-300">
                                        {success.roomCode}
                                    </p>
                                    <button
                                        onClick={copyRoomCode}
                                        className="mt-4 inline-flex items-center gap-2 rounded-lg border border-amber-300/30 px-4 py-2 text-sm font-bold text-amber-100 transition hover:bg-amber-300/10"
                                    >
                                        {copied ? <Check size={16} /> : <Copy size={16} />}
                                        {copied ? "Copied!" : "Copy room code"}
                                    </button>
                                </div>

                                <p className="mt-5 text-xs leading-5 text-purple-100/55">
                                    {success.isHost
                                        ? "Keep this page open. Next, we'll build the waiting room where your friends can join."
                                        : "Your connection is registered. Next, we'll build the shared waiting room."}
                                </p>
                                <button
                                    onClick={() => {
                                        window.location.href = `/room/${success.roomCode}`;
                                    }}
                                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-5 py-3 text-sm font-bold text-purple-950 transition hover:brightness-110"
                                >
                                    <Users size={16} /> Enter waiting room
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </main>
    );
}
