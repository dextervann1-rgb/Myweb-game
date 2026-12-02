"use client";
/* eslint-disable react-hooks/set-state-in-effect */

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Flame, HeartPulse, Leaf, LockKeyhole, RotateCcw, Shield, Sparkles, Swords, Trophy, Volume2, VolumeX, Zap } from "lucide-react";
import { useRealmEventSound } from "../hooks/useRealmEventSound";

type RunPhase = "ready" | "running" | "won" | "lost";
type SurvivorClass = "warrior" | "steward" | "sentinel" | "psalmist";
type ActionId = "scout" | "fortify" | "harvest" | "timeout";
interface RunState { phase: RunPhase; round: number; health: number; honor: number; resources: number; score: number; streak: number; bestStreak: number; log: string; }
interface RunRecord { date: string; score: number; won: boolean; bestStreak: number; classId: SurvivorClass; seed: number; }

const BEST_SCORE_KEY = "omega_survival_run_best";
const HISTORY_KEY = "omega_survival_run_history";
const MILESTONES_KEY = "omega_survival_run_milestones";
const ROUND_LIMIT = 4;
const ROUND_SECONDS = 8;
const MILESTONES = [{ id: "first-run", label: "First passage", test: (r: RunRecord[]) => r.length > 0 }, { id: "clean-run", label: "Clean passage", test: (r: RunRecord[]) => r.some((x) => x.won && x.bestStreak >= ROUND_LIMIT) }, { id: "three-runs", label: "Return to the ash", test: (r: RunRecord[]) => r.length >= 3 }];
const CLASSES: Array<{ id: SurvivorClass; name: string; perk: string; icon: typeof Swords }> = [{ id: "warrior", name: "WARRIOR", perk: "+10 honor on a clean action", icon: Swords }, { id: "steward", name: "STEWARD", perk: "+1 resource from harvest", icon: Leaf }, { id: "sentinel", name: "SENTINEL", perk: "First mistake deals 0 damage", icon: Shield }, { id: "psalmist", name: "PSALMIST", perk: "+1 combo on a clean action", icon: Sparkles }];
const SCENES = [{ title: "Ashfall crossing", prompt: "A safe ridge opens before the ash reaches you.", best: "scout" as ActionId }, { title: "Broken relay", prompt: "The relay is unstable, but its cache can keep the run alive.", best: "fortify" as ActionId }, { title: "Quiet garden", prompt: "A hidden garden offers supplies if you gather with care.", best: "harvest" as ActionId }, { title: "The last gate", prompt: "The realm tests whether your streak can hold under pressure.", best: "fortify" as ActionId }];
const INITIAL_STATE: RunState = { phase: "ready", round: 0, health: 100, honor: 0, resources: 3, score: 0, streak: 0, bestStreak: 0, log: "Choose a class, then begin your offline run." };

function dayKey(date = new Date()) { return date.toISOString().slice(0, 10); }
function dailySeed(key = dayKey()) { return Array.from(key).reduce((sum, char, index) => (sum + char.charCodeAt(0) * (index + 1)) % 10000, 17); }
function safeJson<T>(key: string, fallback: T): T { try { return typeof window === "undefined" ? fallback : JSON.parse(window.localStorage.getItem(key) || JSON.stringify(fallback)) as T; } catch { return fallback; } }
function readBestScore() { if (typeof window === "undefined") return 0; const parsed = Number(window.localStorage.getItem(BEST_SCORE_KEY)); return Number.isFinite(parsed) ? parsed : 0; }

export default function SurvivalRun({ selectedClass, onSelectClass, onRequestWallet }: { selectedClass: string; onSelectClass: (id: string) => void; onRequestWallet?: () => void }) {
  const [state, setState] = useState<RunState>(INITIAL_STATE);
  const [secondsLeft, setSecondsLeft] = useState(ROUND_SECONDS);
  const [bestScore, setBestScore] = useState(readBestScore);
  const [history, setHistory] = useState<RunRecord[]>(() => safeJson(HISTORY_KEY, []));
  const [milestones, setMilestones] = useState<string[]>(() => safeJson(MILESTONES_KEY, []));
  const [reducedMotion, setReducedMotion] = useState(false);
  const { playCue, muted, toggleMuted } = useRealmEventSound();
  const activeClass = (CLASSES.some((item) => item.id === selectedClass) ? selectedClass : "warrior") as SurvivorClass;
  const seed = dailySeed();
  const scene = SCENES[(Math.min(state.round, ROUND_LIMIT - 1) + seed) % SCENES.length];
  const classConfig = useMemo(() => CLASSES.find((item) => item.id === activeClass) ?? CLASSES[0], [activeClass]);
  const dailyRuns = history.filter((run) => run.date === dayKey());
  const nextMilestones = useMemo(() => MILESTONES.filter((milestone) => !milestones.includes(milestone.id) && milestone.test(history)).map((milestone) => milestone.id), [history, milestones]);

  useEffect(() => { const query = window.matchMedia("(prefers-reduced-motion: reduce)"); const update = () => setReducedMotion(query.matches); update(); query.addEventListener?.("change", update); return () => query.removeEventListener?.("change", update); }, []);
  useEffect(() => { if (!nextMilestones.length || typeof window === "undefined") return; const updated = [...milestones, ...nextMilestones]; window.localStorage.setItem(MILESTONES_KEY, JSON.stringify(updated)); setMilestones(updated); }, [milestones, nextMilestones]);

  const finish = useCallback((next: RunState) => {
    const won = next.health > 0;
    const completed = { ...next, phase: won ? "won" : "lost" as RunPhase, log: won ? "Passage complete. Your score is banked locally; wallet submission remains optional." : "The realm overcame you. Your run is safe locally—retry when ready." };
    setState(completed);
    if (won) playCue("win"); else playCue("failure");
    if (won && completed.score > readBestScore()) { setBestScore(completed.score); window.localStorage.setItem(BEST_SCORE_KEY, String(completed.score)); }
    const record: RunRecord = { date: dayKey(), score: completed.score, won, bestStreak: completed.bestStreak, classId: activeClass, seed };
    setHistory((current) => { const updated = [record, ...current].slice(0, 20); window.localStorage.setItem(HISTORY_KEY, JSON.stringify(updated)); return updated; });
  }, [activeClass, playCue, seed]);
  const begin = () => { setState({ ...INITIAL_STATE, phase: "running", log: `Daily seed ${seed}: make one decision before the timer expires.` }); setSecondsLeft(ROUND_SECONDS); playCue("start"); };
  const chooseAction = useCallback((action: ActionId) => {
    if (state.phase !== "running") return;
    const timedOut = action === "timeout"; const clean = !timedOut && action === scene.best; const sentinelShield = activeClass === "sentinel" && state.streak === 0 && !clean; const nextStreak = clean ? state.streak + 1 : 0;
    let health = Math.max(0, state.health + (clean ? 0 : sentinelShield ? 0 : -22)); let honor = state.honor + (clean ? 12 + (activeClass === "warrior" ? 10 : 0) : 2);
    const resources = Math.max(0, state.resources + (action === "harvest" && clean ? 1 + (activeClass === "steward" ? 1 : 0) : action === "fortify" && clean ? 1 : -1)); let score = state.score + (clean ? 100 + state.streak * 30 : 20);
    if (activeClass === "psalmist" && clean) { score += 25; honor += 2; } if (resources === 0) health = Math.max(0, health - 8);
    const next: RunState = { ...state, round: state.round + 1, health, honor, resources, score, streak: nextStreak, bestStreak: Math.max(state.bestStreak, nextStreak), log: timedOut ? "Time expired. The realm counts it as a mistake." : clean ? `Clean decision. +${score - state.score} score; ${classConfig.name} perk applied.` : sentinelShield ? "Sentinel aura absorbed the mistake." : "The realm bites back. Recover your streak." };
    playCue(clean ? "success" : "warning"); if (next.round >= ROUND_LIMIT || next.health <= 0) finish(next); else { setState(next); setSecondsLeft(ROUND_SECONDS); }
  }, [activeClass, classConfig.name, finish, playCue, scene.best, state]);
  const chooseActionRef = useRef(chooseAction);
  useEffect(() => { chooseActionRef.current = chooseAction; }, [chooseAction]);
  useEffect(() => { if (state.phase !== "running") return; const timer = window.setInterval(() => { setSecondsLeft((current) => { if (current <= 1) { chooseActionRef.current("timeout"); return ROUND_SECONDS; } return current - 1; }); }, 1000); return () => window.clearInterval(timer); }, [state.phase]);
  const reset = () => { setState(INITIAL_STATE); setSecondsLeft(ROUND_SECONDS); };
  const phaseLabel = state.phase === "ready" ? "READY" : state.phase === "running" ? `ROUND ${state.round + 1}/${ROUND_LIMIT}` : state.phase === "won" ? "RUN COMPLETE" : "RUN LOST";

  return <section aria-label="Offline survival run" className="relative overflow-hidden rounded-2xl border-2 border-[#0052FF]/50 bg-[#060A14] p-5 shadow-[0_0_28px_rgba(0,82,255,0.2)] sm:p-7"><div className="absolute -right-24 -top-24 h-56 w-56 rounded-full bg-[#D4AF37]/10 blur-3xl" /><div className="relative space-y-5">
    <div className="flex flex-col gap-3 border-b border-white/10 pb-4 sm:flex-row sm:items-start sm:justify-between"><div><div className="mb-1 flex items-center gap-2 text-[10px] font-mono font-bold uppercase tracking-[0.18em] text-[#60A5FA]"><Zap className="h-3.5 w-3.5" /> Offline survival run</div><h3 className="text-xl font-black uppercase tracking-tight text-white sm:text-2xl">The Ashen Passage</h3><p className="mt-1 max-w-2xl text-xs leading-relaxed text-white/60">Four timed decisions. Daily seed <strong className="text-[#F3E5AB]">{seed}</strong>. Finish locally first; only submit a score on-chain if you choose.</p></div><button type="button" onClick={toggleMuted} aria-label={muted ? "Enable survival sounds" : "Mute survival sounds"} className="inline-flex items-center gap-1.5 self-start rounded-lg border border-white/15 bg-black/30 px-2.5 py-2 text-[10px] font-mono font-bold uppercase text-white/70 hover:text-white">{muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5 text-[#D4AF37]" />}{muted ? "Sound off" : "Sound on"}</button></div>
    <div className="grid gap-4 sm:grid-cols-4">{[{ label: "HEALTH", value: `${state.health}%`, icon: HeartPulse, color: "text-red-300" }, { label: "HONOR", value: state.honor, icon: Trophy, color: "text-[#D4AF37]" }, { label: "RESOURCES", value: state.resources, icon: Leaf, color: "text-emerald-300" }, { label: "STREAK", value: `x${state.streak}`, icon: Flame, color: "text-orange-300" }].map(({ label, value, icon: Icon, color }) => <div key={label} className="rounded-xl border border-white/10 bg-black/25 p-3"><div className={`flex items-center gap-1.5 text-[10px] font-mono font-bold ${color}`}><Icon className="h-3.5 w-3.5" />{label}</div><div className="mt-1 text-lg font-black text-white">{value}</div></div>)}</div>
    <div className="flex flex-wrap gap-2" role="group" aria-label="Choose survival class">{CLASSES.map(({ id, name, icon: Icon }) => <button key={id} type="button" onClick={() => onSelectClass(id)} className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-2 text-[10px] font-mono font-bold uppercase transition-colors ${activeClass === id ? "border-[#D4AF37] bg-[#D4AF37]/15 text-[#F3E5AB]" : "border-white/10 bg-black/20 text-white/50 hover:text-white"}`}><Icon className="h-3.5 w-3.5" />{name}</button>)}</div><p className="text-[10px] font-mono text-[#10B981]">CLASS PERK: {classConfig.perk}</p>
    {state.phase === "running" && <div className="rounded-xl border border-[#0052FF]/50 bg-[#0052FF]/10 p-4"><div className="flex items-center justify-between gap-3"><div><p className="text-[10px] font-mono font-bold uppercase text-[#60A5FA]">{phaseLabel} • {scene.title}</p><p className="mt-1 text-sm font-semibold text-white">{scene.prompt}</p></div><div className={`min-w-12 rounded-lg border border-[#D4AF37]/50 px-2 py-2 text-center text-xl font-black text-[#F3E5AB] ${reducedMotion ? "" : "animate-pulse"}`}>{secondsLeft}s</div></div><div className="mt-4 grid gap-2 sm:grid-cols-3">{([{ id: "scout", label: "Scout route", detail: "Read the danger" }, { id: "fortify", label: "Fortify", detail: "Spend a resource" }, { id: "harvest", label: "Harvest", detail: "Build supplies" }] as Array<{ id: ActionId; label: string; detail: string }>).map((action) => <button key={action.id} type="button" onClick={() => chooseAction(action.id)} className="rounded-lg border border-white/15 bg-black/30 px-3 py-3 text-left hover:border-[#D4AF37] hover:bg-[#D4AF37]/10"><span className="block text-xs font-bold text-white">{action.label}</span><span className="mt-1 block text-[10px] text-white/50">{action.detail}</span></button>)}</div></div>}
    {state.phase !== "running" && <div className={`rounded-xl border p-4 ${state.phase === "won" ? "border-emerald-400/50 bg-emerald-400/10" : state.phase === "lost" ? "border-red-400/40 bg-red-400/10" : "border-white/10 bg-black/20"}`}><div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-[10px] font-mono font-bold uppercase tracking-widest text-white/50">{phaseLabel}</p><p className="mt-1 text-sm font-semibold text-white">{state.log}</p>{state.phase === "won" && <p className="mt-2 text-xs font-mono text-emerald-300">SCORE {state.score} • BEST {bestScore} • STREAK x{state.bestStreak}</p>}{state.phase === "lost" && <p className="mt-2 text-xs font-mono text-red-200">Score banked locally: {state.score}. No transaction was sent.</p>}</div><div className="flex flex-wrap items-center gap-2"><button type="button" onClick={state.phase === "ready" ? begin : reset} className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#D4AF37] px-4 py-2.5 text-xs font-black uppercase text-[#0A0A0A] hover:bg-[#F3E5AB]">{state.phase === "ready" ? <><Swords className="h-4 w-4" /> Begin run</> : <><RotateCcw className="h-4 w-4" /> Retry</>}</button>{state.phase === "won" && onRequestWallet && <button type="button" onClick={onRequestWallet} className="inline-flex items-center justify-center rounded-lg border border-[#60A5FA]/60 bg-[#0052FF]/15 px-3 py-2.5 text-[10px] font-black uppercase tracking-wide text-[#93C5FD] hover:bg-[#0052FF]/30">Submit score (optional)</button>}</div></div></div>}
    <div className="grid gap-3 border-t border-white/10 pt-3 text-[10px] font-mono text-white/40 sm:grid-cols-3"><span className="inline-flex items-center gap-1.5"><LockKeyhole className="h-3 w-3 text-emerald-300" /> Local completion is separate from Base confirmation.</span><span>DAILY RUNS: {dailyRuns.length}</span><span>RELICS: {milestones.length}/{MILESTONES.length} • BEST: {bestScore}</span></div>
  </div></section>;
}
