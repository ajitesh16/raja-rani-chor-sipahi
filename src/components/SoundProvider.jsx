"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { isSoundMuted, playSound, setSoundMuted, unlockAudio } from "@/lib/sound";

const SoundContext = createContext({
  muted: false,
  toggleMute: () => {},
  play: () => {},
});

export function SoundProvider({ children }) {
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    setMuted(isSoundMuted());

    const handleFirstInteraction = () => {
      unlockAudio();
    };
    window.addEventListener("pointerdown", handleFirstInteraction, { once: true });
    window.addEventListener("keydown", handleFirstInteraction, { once: true });
    return () => {
      window.removeEventListener("pointerdown", handleFirstInteraction);
      window.removeEventListener("keydown", handleFirstInteraction);
    };
  }, []);

  const toggleMute = useCallback(() => {
    unlockAudio();
    setMuted((prev) => {
      const next = !prev;
      setSoundMuted(next);
      if (!next) {
        setTimeout(() => playSound("click"), 40);
      }
      return next;
    });
  }, []);

  const play = useCallback((name) => {
    unlockAudio();
    playSound(name);
  }, []);

  return (
    <SoundContext.Provider value={{ muted, toggleMute, play }}>
      {children}
    </SoundContext.Provider>
  );
}

export function useSound() {
  return useContext(SoundContext);
}
