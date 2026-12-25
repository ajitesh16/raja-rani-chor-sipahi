
export function AnimatedBackdrop() {
    return (
        <div
            aria-hidden="true"
            className="fixed inset-0 z-0 overflow-hidden pointer-events-none"
        >
            {/* Royal purple background glow */}
            <div
                className="absolute -top-32 -left-32 w-96 h-96 rounded-full blur-3xl opacity-20 animate-pulse"
                style={{ background: "#a855f7" }}
            />

            {/* Golden glow */}
            <div
                className="absolute top-1/3 -right-32 w-96 h-96 rounded-full blur-3xl opacity-15 animate-pulse"
                style={{
                    background: "#fbbf24",
                    animationDelay: "1s",
                }}
            />

            {/* Teal glow */}
            <div
                className="absolute -bottom-32 left-1/4 w-96 h-96 rounded-full blur-3xl opacity-15 animate-pulse"
                style={{
                    background: "#14b8a6",
                    animationDelay: "2s",
                }}
            />

            {/* Subtle decorative floating orbs */}
            <div className="absolute top-1/4 left-1/2 w-3 h-3 rounded-full bg-yellow-400/30 animate-bounce" />

            <div className="absolute bottom-1/4 right-1/4 w-2 h-2 rounded-full bg-purple-300/40 animate-pulse" />

            <div className="absolute top-2/3 left-1/4 w-2 h-2 rounded-full bg-teal-300/40 animate-pulse" />
        </div>
    );
}
