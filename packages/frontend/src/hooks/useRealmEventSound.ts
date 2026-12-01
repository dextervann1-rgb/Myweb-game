"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type RealmCue = "start" | "success" | "warning" | "failure" | "win";

export function useRealmEventSound() {
  const contextRef = useRef<AudioContext | null>(null);
  const nodesRef = useRef<OscillatorNode[]>([]);
  const cleanupTimerRef = useRef<number | null>(null);
  const [muted, setMuted] = useState(() => (
    typeof window !== "undefined" && window.localStorage.getItem("omega_audio_muted") === "true"
  ));

  const playCue = useCallback((cue: RealmCue) => {
    if (muted || typeof window === "undefined") return;
    try {
      const AudioContextClass = window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) return;
      if (!contextRef.current || contextRef.current.state === "closed") {
        contextRef.current = new AudioContextClass();
      }
      const context = contextRef.current;
      if (context.state === "suspended") void context.resume();

      const notes: Record<RealmCue, number[]> = {
        start: [220, 330],
        success: [392, 523],
        warning: [180, 140],
        failure: [220, 165],
        win: [392, 523, 659, 784],
      };
      const now = context.currentTime;
      nodesRef.current.forEach((node) => { try { node.stop(); } catch { /* already stopped */ } });
      nodesRef.current = [];
      if (cleanupTimerRef.current !== null) window.clearTimeout(cleanupTimerRef.current);
      const master = context.createGain();
      master.gain.setValueAtTime(0.0001, now);
      master.gain.exponentialRampToValueAtTime(0.11, now + 0.015);
      master.gain.exponentialRampToValueAtTime(0.0001, now + (cue === "win" ? 1.15 : 0.42));
      master.connect(context.destination);

      notes[cue].forEach((frequency, index) => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        const start = now + index * (cue === "win" ? 0.12 : 0.045);
        oscillator.type = cue === "warning" || cue === "failure" ? "triangle" : "sine";
        oscillator.frequency.setValueAtTime(frequency, start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.5, start + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + (cue === "win" ? 0.42 : 0.2));
        oscillator.connect(gain);
        gain.connect(master);
        oscillator.start(start);
        oscillator.stop(start + 0.45);
        nodesRef.current.push(oscillator);
      });
      cleanupTimerRef.current = window.setTimeout(() => { nodesRef.current = []; }, cue === "win" ? 1500 : 600);
    } catch {
      // Audio is an enhancement; blocked or unavailable contexts never affect gameplay.
    }
  }, [muted]);

  const toggleMuted = useCallback(() => {
    setMuted((current) => {
      const next = !current;
      if (typeof window !== "undefined") window.localStorage.setItem("omega_audio_muted", String(next));
      return next;
    });
  }, []);

  useEffect(() => () => {
    if (cleanupTimerRef.current !== null) window.clearTimeout(cleanupTimerRef.current);
    nodesRef.current.forEach((node) => { try { node.stop(); } catch { /* already stopped */ } });
    nodesRef.current = [];
    if (contextRef.current && contextRef.current.state !== "closed") void contextRef.current.close();
  }, []);

  return { playCue, muted, toggleMuted };
}
