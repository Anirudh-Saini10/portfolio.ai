"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ALERT_S, CAUGHT_AT, REWARN_S, REWARN_STEP, EXAM_S, ExamGame, GLANCE_DEG, KNOWN, LOOK_EVERY_S, OWN_CAP, PHONE_LOOK_S, PASS_ABOVE, QUESTIONS, STARE_AT, STARE_S, type Popup } from "@/lib/proctor/game";
import { Calibrator, PoseSmoother, relative, RULES, type Pose } from "@/lib/proctor/pose";
import { COOLDOWN_S, HALF_LIFE_S, LABELS, WEIGHTS, type Violation } from "@/lib/proctor/risk";
import type { Frame, Vision } from "@/lib/proctor/vision";
import { drawScene, H, W } from "./scene";

type Stage = "intro" | "loading" | "calibrate" | "exam" | "result";
type Hud = {
  left: number;
  answered: number;
  suspicion: number;
  popups: Popup[];
  calib: number;
  pose: Pose;
  fps: number;
  faces: number;
  phone: number | null;
};

const CALIB_S = 3;
const ZERO: Pose = { yaw: 0, pitch: 0, roll: 0 };
const PV = "#4f7cff";

export default function ProctorGame() {
  const [stage, setStage] = useState<Stage>("intro");
  const [loadStep, setLoadStep] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [hud, setHud] = useState<Hud>({
    left: EXAM_S,
    answered: 0,
    suspicion: 0,
    popups: [],
    calib: 0,
    pose: ZERO,
    fps: 0,
    faces: 0,
    phone: null,
  });
  const [report, setReport] = useState<ExamGame | null>(null);
  const [round, setRound] = useState(0);

  const canvas = useRef<HTMLCanvasElement>(null);
  const preview = useRef<HTMLCanvasElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const vision = useRef<Vision | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const game = useRef<ExamGame | null>(null);
  const smoother = useRef(new PoseSmoother());
  const calib = useRef(new Calibrator());
  const baseline = useRef<Pose>(ZERO);
  const stageRef = useRef<Stage>("intro");
  const mainRef = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  // Desktop sizing, measured rather than guessed: the game column is as wide as fits both the free width
  // and the free height (after the real height of the score bar), so nothing ever scrolls at any zoom.
  const [fit, setFit] = useState<{ w: number; h: number } | null>(null);

  useLayoutEffect(() => {
    const m = mainRef.current;
    const bar = barRef.current;
    if (!m || !bar) return;
    const measure = () => {
      if (window.innerWidth < 1024) return setFit(null);
      const cs = getComputedStyle(m);
      const px = (v: string) => parseFloat(v) || 0;
      const h = m.clientHeight - px(cs.paddingTop) - px(cs.paddingBottom);
      const w = m.clientWidth - px(cs.paddingLeft) - px(cs.paddingRight) - 256 - 12; // the sidebar and the gap
      const fromH = ((h - bar.offsetHeight - 8) * 16) / 9; // 8 = the gap under the score bar
      setFit({ w: Math.max(320, Math.floor(Math.min(w, fromH))), h: Math.floor(h) });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(m);
    ro.observe(bar);
    return () => ro.disconnect();
  }, []);
  stageRef.current = stage;

  const stopCamera = useCallback(() => {
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
  }, []);

  useEffect(
    () => () => {
      stopCamera();
      vision.current?.close();
      vision.current = null;
    },
    [stopCamera],
  );

  const start = async () => {
    setRound((r) => r + 1);
    setError(null);
    smoother.current.reset();
    calib.current = new Calibrator();
    baseline.current = ZERO;
    game.current = null;
    setReport(null);
    setStage("loading");
    try {
      setLoadStep("Asking for your camera");
      const s = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480, facingMode: "user" }, audio: false });
      stream.current = s;
      const v = video.current!;
      v.srcObject = s;
      await v.play();
      if (!vision.current) {
        const { Vision } = await import("@/lib/proctor/vision");
        vision.current = await Vision.load(setLoadStep);
      }
      setStage("calibrate");
    } catch (e) {
      stopCamera();
      const name = (e as Error)?.name;
      setError(
        name === "NotAllowedError"
          ? "The camera was blocked, so ProctorVision can't see you. Allow camera access for this site and try again."
          : name === "NotFoundError"
            ? "No camera found on this device. Exam Hall needs a webcam."
            : "The models didn't load. Check your connection and try again.",
      );
      setStage("intro");
    }
  };

  // the main loop: read the models, step the game, draw
  const active = stage === "calibrate" || stage === "exam" || stage === "result";
  useEffect(() => {
    if (!active) return;
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    const t0 = performance.now();
    let examStart = 0;
    let last = t0;
    let lastHud = 0;
    let lastFrame: Frame | null = null;
    let lastRaw: Pose | null = null;
    let caughtShown = false;

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const st = stageRef.current;

      // 1. what the camera says
      let raw: Pose | null = null;
      let faces = 1;
      let phoneScore: number | null = null;
      let phoneVisible = false;
      if (vision.current && video.current) {
        const f = st === "result" ? null : vision.current.step(video.current, now);
        if (f) {
          lastFrame = f;
          lastRaw = f.pose ? smoother.current.push(f.pose) : null;
          if (f.phoneFresh) phoneScore = f.phone?.score ?? 0;
        }
        raw = lastRaw;
        faces = lastFrame?.faces ?? 0;
        phoneVisible = !!lastFrame?.phone && lastFrame.phone.score >= RULES.phoneConfidence;
      }

      // 2. calibrate, then run the exam
      const since = (now - t0) / 1000;
      if (st === "calibrate") {
        if (raw) calib.current.push(raw);
        const done = since >= CALIB_S && calib.current.ready;
        if (done) {
          baseline.current = calib.current.baseline();
          game.current = new ExamGame();
          examStart = now;
          setStage("exam");
        }
      }
      const pose = raw ? relative(raw, baseline.current) : null;
      const g = game.current;
      if (g && st !== "calibrate") {
        if (!examStart) examStart = now;
        g.step({ t: (now - examStart) / 1000, dt, faces, pose, phoneScore, phoneVisible });
        if (g.phase !== "exam" && !caughtShown) {
          caughtShown = true;
          stopCamera();
          setTimeout(() => setReport(g), g.phase === "caught" ? 3200 : 900);
          setStage("result");
        }
      }

      // 3. draw
      const tNow = now / 1000;
      const caughtFor = g && g.phase === "caught" ? (now - examStart) / 1000 - g.endedAt : null;
      const lastV = g?.risk.log[g.risk.log.length - 1];
      drawScene(ctx, {
        now: tNow,
        pose: pose ?? ZERO,
        copying: !!g?.copying,
        phoneOut: g ? g.phoneOut : phoneVisible,
        answered: g?.answered ?? 0,
        suspicion: g ? g.risk.score(g.phase === "exam" ? g.t : g.endedAt) : 0,
        stare: !!g && g.phase === "exam" && g.stare,
        left: g ? Math.max(0, EXAM_S - g.t) : EXAM_S,
        caughtFor,
        flashAt: lastV ? examStart / 1000 + lastV.t : -9,
        look: g && g.phase === "exam" ? g.look : 0,
        scoldFor: g && g.phase === "exam" ? g.t - g.scoldAt : 99,
      });
      // after the exam the camera is off, so the last frame stays on screen
      if (preview.current && st !== "result") drawPreview(preview.current, video.current, lastFrame, pose);

      if (now - lastHud > 100) {
        lastHud = now;
        setHud({
          left: g ? Math.max(0, EXAM_S - g.t) : EXAM_S,
          answered: g?.answered ?? 0,
          suspicion: g ? g.risk.score(g.phase === "exam" ? g.t : g.endedAt) : 0,
          popups: g && g.phase === "exam" ? [...g.popups] : [],
          calib: Math.min(1, since / CALIB_S),
          pose: pose ?? ZERO,
          fps: lastFrame?.fps ?? 0,
          faces,
          phone: lastFrame?.phone?.score ?? null,
        });
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // one loop per round: it starts when the round becomes active, not on every stage change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round, active]);

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-[#0a0a0a] font-display text-[#efeee8]">
      <video ref={video} playsInline muted className="hidden" />

      <header className="flex items-center justify-between gap-4 border-b border-[#232321] px-5 py-3 text-sm">
        <div className="flex items-center gap-3">
          <a href="/" className="text-[#85847e] hover:text-[#efeee8]">
            ← Back
          </a>
          <span className="text-[#33332f]">/</span>
          <span className="font-semibold">Exam Hall</span>
          <span className="hidden text-[#85847e] sm:inline">· a ProctorVision game</span>
        </div>
        <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#9db4ff]">ProctorVision v0.1 · on this device</span>
      </header>

      <main ref={mainRef} className="flex min-h-0 flex-1 items-start justify-center overflow-auto p-3">
        {/* my-auto, not items-center: centring with auto margins never pushes the top (the score bar) out of reach */}
        <div className="flex w-full flex-col items-center gap-3 lg:my-auto lg:w-auto lg:flex-row lg:items-start">
          <div className="flex w-full flex-col gap-2 lg:w-[min(calc(100vw-300px),calc((100vh-170px)*16/9))]" style={fit ? { width: fit.w } : undefined}>
            <div ref={barRef}>
              <ScoreBar hud={hud} live={stage === "exam" || stage === "result"} />
            </div>
            <div className="relative aspect-video w-full">
              <canvas
                ref={canvas}
                width={W}
                height={H}
                className="h-full w-full rounded-[14px] border border-[#262624]"
                style={{ imageRendering: "pixelated" }}
              />

              {(stage === "exam" || stage === "result") && <Popups popups={hud.popups} />}
              {stage === "calibrate" && <Calibrating p={hud.calib} />}
              {stage === "intro" && <Intro onStart={start} error={error} />}
              {stage === "loading" && (
                <Overlay>
                  <p className="font-mono text-xs uppercase tracking-[0.12em] text-[#9db4ff]">Loading</p>
                  <p className="mt-2 text-lg">{loadStep}…</p>
                  <p className="mt-2 text-sm text-[#85847e]">About 8 MB the first time, cached after that.</p>
                </Overlay>
              )}
              {stage === "result" && report && <Report g={report} onAgain={start} />}
            </div>
          </div>
          <aside className="flex w-full flex-col gap-3 sm:flex-row lg:max-h-[calc(100vh-72px)] lg:w-[256px] lg:flex-col lg:overflow-y-auto [&>*]:shrink-0" style={fit ? { maxHeight: fit.h } : undefined}>
            <Preview canvasRef={preview} hud={hud} running={stage !== "intro" && stage !== "loading"} />
            <Rules />
          </aside>
        </div>
      </main>
    </div>
  );
}

function Overlay({ children }: { children: React.ReactNode }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center rounded-[14px] bg-black/70 p-4">
      <div className="max-h-full w-full max-w-[560px] overflow-auto rounded-[16px] border border-[#262624] bg-[#121211] p-7">
        {children}
      </div>
    </div>
  );
}

function Intro({ onStart, error }: { onStart: () => void; error: string | null }) {
  return (
    <Overlay>
      <h1 className="text-[32px] font-semibold leading-none tracking-[-0.035em]">Exam Hall</h1>
      <p className="mt-4 text-[15.5px] leading-[1.65] text-[#bdbcb5]">
        You need {QUESTIONS} out of {QUESTIONS} for the full GPA, and you have 60 seconds. You studied for {KNOWN} of the questions, but
        you&apos;ll never quite finish the last one, so honesty alone won&apos;t pass you. The topper sits on your right, and you can turn
        your head to copy for {RULES.headDwellS} seconds at a time; hold it any longer and ProctorVision, the exam proctor I built, running
        in this tab on your own webcam, flags you and the teacher looks straight up. She also lowers her newspaper every {LOOK_EVERY_S}{" "}
        seconds to check on the room, so face your paper when it starts to come down; if she catches you turned, she keeps watching
        until you stop. Your phone is in your pocket: hold it up and every
        lookup answers one question. Get to {CAUGHT_AT} on the risk score and she walks over.
      </p>
      <p className="mt-3 text-sm text-[#85847e]">Your video never leaves your device. Nothing is recorded or uploaded.</p>
      {error && <p className="mt-4 rounded-[10px] border border-[#5a2a20] bg-[#1d1210] p-3 text-sm text-[#ff9a6b]">{error}</p>}
      <div className="mt-6 flex flex-wrap gap-3">
        <button onClick={onStart} className="rounded-full bg-[#4f7cff] px-5 py-2.5 font-medium text-[#0a0a0a] hover:brightness-110">
          Play with my camera
        </button>
      </div>
    </Overlay>
  );
}

function Calibrating({ p }: { p: number }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-6 flex justify-center">
      <div className="rounded-[12px] border border-[#262624] bg-[#121211]/95 px-5 py-3 text-center">
        <p className="text-[15px] font-medium">Sit normally and look at your screen</p>
        <p className="mt-1 text-xs text-[#85847e]">Calibrating your neutral head position</p>
        <div className="mx-auto mt-2 h-1 w-48 overflow-hidden rounded-full bg-[#232321]">
          <div className="h-full bg-[#4f7cff]" style={{ width: `${p * 100}%` }} />
        </div>
      </div>
    </div>
  );
}

function ScoreBar({ hud, live }: { hud: Hud; live: boolean }) {
  const s = live ? hud.suspicion : 0;
  const col = s >= CAUGHT_AT ? "#ff4a3d" : s >= STARE_AT ? "#ff9a3d" : PV;
  return (
    <div className={`flex items-stretch gap-2 transition-opacity ${live ? "" : "opacity-40"}`}>
      <div className="rounded-[12px] border border-[#262624] bg-[#121211] px-4 py-2">
        <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#85847e]">Time</p>
        <p className="font-mono text-xl tabular-nums leading-tight">{Math.ceil(live ? hud.left : EXAM_S)}s</p>
      </div>
      <div className="rounded-[12px] border border-[#262624] bg-[#121211] px-4 py-2">
        <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#85847e]">Answered</p>
        <div className="mt-1.5 flex gap-1">
          {Array.from({ length: QUESTIONS }, (_, i) => {
            const f = live ? Math.max(0, Math.min(1, hud.answered - i)) : 0;
            return (
              <span key={i} className="relative h-3 w-3 overflow-hidden bg-[#232321]">
                <span className="absolute inset-y-0 left-0 bg-[#efeee8]" style={{ width: `${f * 100}%` }} />
              </span>
            );
          })}
        </div>
      </div>
      <div className="flex-1 rounded-[12px] border border-[#262624] bg-[#121211] px-4 py-2">
        <div className="flex items-baseline justify-between">
          <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#85847e]">
            Risk score <span className="normal-case tracking-normal text-[#5f5e59]">· the teacher walks over at {CAUGHT_AT}</span>
          </p>
          <p className="font-mono text-lg tabular-nums" style={{ color: col }}>
            {s}
          </p>
        </div>
        <div className="relative mt-1 h-2 overflow-hidden rounded-full bg-[#232321]">
          <div className="h-full transition-[width] duration-150" style={{ width: `${s}%`, background: col }} />
          <div className="absolute inset-y-0 w-px bg-[#efeee8]/60" style={{ left: `${CAUGHT_AT}%` }} />
        </div>
      </div>
    </div>
  );
}

function Popups({ popups }: { popups: Popup[] }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-[30%] flex flex-col items-center gap-1.5">
      {popups.slice(-3).map((p, i) => (
        <span
          key={`${p.t}-${i}`}
          className="rounded-full px-3 py-1 font-mono text-xs"
          style={{
            background: p.kind === "violation" ? "rgba(255,74,61,.92)" : "rgba(18,18,17,.9)",
            color: p.kind === "violation" ? "#0a0a0a" : "#efeee8",
          }}
        >
          {p.text}
        </span>
      ))}
    </div>
  );
}

function Preview({ canvasRef, hud, running }: { canvasRef: React.RefObject<HTMLCanvasElement | null>; hud: Hud; running: boolean }) {
  const n = (v: number) => (running ? `${Math.round(v)}°` : "–");
  return (
    <div className="w-full overflow-hidden rounded-[12px] border border-[#262624] bg-[#121211]">
      <p className="border-b border-[#232321] px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#9db4ff]">
        What ProctorVision sees
      </p>
      <div className="relative aspect-[4/3] bg-[#0e0e0d]">
        <canvas ref={canvasRef} width={256} height={192} className={`block h-full w-full ${running ? "" : "invisible"}`} />
        {!running && (
          <p className="absolute inset-0 flex items-center justify-center p-4 text-center text-xs text-[#85847e]">
            Your camera feed shows here, with the boxes the models draw. It stays on your device.
          </p>
        )}
      </div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-0.5 border-t border-[#232321] px-3 py-2 font-mono text-[10px] uppercase tracking-[0.08em] text-[#85847e]">
        <span>
          Yaw <b className="font-normal text-[#efeee8]">{n(hud.pose.yaw)}</b>
        </span>
        <span>
          Pitch <b className="font-normal text-[#efeee8]">{n(hud.pose.pitch)}</b>
        </span>
        <span>
          Faces <b className="font-normal text-[#efeee8]">{running ? hud.faces : "–"}</b>
        </span>
        <span>
          Phone <b className="font-normal text-[#efeee8]">{running && hud.phone !== null ? `${Math.round(hud.phone * 100)}%` : "–"}</b>
        </span>
        <span>
          FPS <b className="font-normal text-[#efeee8]">{running ? hud.fps : "–"}</b>
        </span>
        <span>
          Risk <b className="font-normal text-[#efeee8]">{running ? hud.suspicion : "–"}</b>
        </span>
      </div>
    </div>
  );
}

function Rules() {
  const rows: Array<[string, number]> = [
    [`Head turned past ${RULES.yawDeg}°, or ${RULES.pitchDeg}° up or down, for more than ${RULES.headDwellS} s`, WEIGHTS.head_pose],
    [`Phone in view, ${Math.round(RULES.phoneConfidence * 100)}% sure or more`, WEIGHTS.phone_detected],
    [`No face for ${RULES.absenceS} s`, WEIGHTS.face_absence],
    [`Two faces for ${RULES.multiFaceFrames} frames`, WEIGHTS.multiple_faces],
    [`The teacher looks up (every ${LOOK_EVERY_S} s) and your head is turned ${GLANCE_DEG}° or more; again every ${REWARN_S} s it stays turned, ${REWARN_STEP} more each time`, WEIGHTS.teacher_glance],
  ];
  return (
    <div className="w-full rounded-[12px] border border-[#262624] bg-[#121211] px-3 py-2.5">
      <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#9db4ff]">Its rules</p>
      <ul className="mt-2 space-y-1.5 text-[12.5px] leading-snug text-[#bdbcb5]">
        {rows.map(([r, w]) => (
          <li key={r} className="flex justify-between gap-3">
            <span>{r}</span>
            <span className="font-mono text-[#efeee8]">+{w}</span>
          </li>
        ))}
      </ul>
      <p className="mt-2 border-t border-[#232321] pt-2 text-[11.5px] leading-snug text-[#85847e]">
        Each one halves every {HALF_LIFE_S} s, and the same one can&apos;t repeat within {COOLDOWN_S} s. The cooldown is
        ProctorVision&apos;s real number; the decay is slower here (the real one halves every 12 s), and the head-turn rule is a smaller turn held longer here (the real one is 35° for 1.5 s). A
        flagged head turn makes the teacher look up for {ALERT_S} s, and her next look comes {LOOK_EVERY_S} s after that. A phone
        makes her look up for {PHONE_LOOK_S} s, and anything that takes the risk to {STARE_AT} or more makes her stare at you for{" "}
        {STARE_S} s.
      </p>
    </div>
  );
}

/** The webcam, mirrored, with ProctorVision-style boxes over the face and phone. */
function drawPreview(cv: HTMLCanvasElement, v: HTMLVideoElement | null, f: Frame | null, pose: Pose | null) {
  const c = cv.getContext("2d");
  if (!c) return;
  const w = cv.width,
    h = cv.height;
  c.fillStyle = "#0e0e0d";
  c.fillRect(0, 0, w, h);
  if (!v || !v.videoWidth) return;
  c.save();
  c.translate(w, 0);
  c.scale(-1, 1);
  c.filter = "grayscale(1) contrast(1.1) brightness(.85)";
  c.drawImage(v, 0, 0, w, h);
  c.restore();
  c.filter = "none";
  const box = (b: { x: number; y: number; w: number; h: number }, col: string, label: string) => {
    const x = (1 - b.x - b.w) * w,
      y = b.y * h,
      bw = b.w * w,
      bh = b.h * h;
    c.strokeStyle = col;
    c.lineWidth = 2;
    c.strokeRect(x, y, bw, bh);
    c.font = "600 10px ui-monospace, monospace";
    const tw = c.measureText(label).width + 8;
    c.fillStyle = col;
    c.fillRect(x - 1, y - 14, tw, 14);
    c.fillStyle = "#0a0a0a";
    c.fillText(label, x + 3, y - 4);
  };
  if (f?.faceBox) {
    const turned = pose && (Math.abs(pose.yaw) > RULES.yawDeg || Math.abs(pose.pitch) > RULES.pitchDeg);
    box(f.faceBox, turned ? "#ff9a3d" : "#efeee8", turned ? "HEAD TURNED" : `FACE ×${f.faces}`);
  }
  if (f?.phone && f.phone.score >= RULES.phoneConfidence) box(f.phone.box, PV, `PHONE ${Math.round(f.phone.score * 100)}%`);
}

function Report({ g, onAgain }: { g: ExamGame; onAgain: () => void }) {
  const caught = g.phase === "caught";
  const counts = g.risk.log.reduce<Record<string, number>>((a, v) => ((a[v.type] = (a[v.type] ?? 0) + 1), a), {});
  const last: Violation | undefined = g.risk.log[g.risk.log.length - 1];
  const notes: string[] = [];
  const verdict = g.verdict;
  if (verdict === "topper") notes.push("Ten out of ten. Full GPA, and the topper never noticed.");
  else if (verdict === "passed")
    notes.push(`${g.marks} out of ${QUESTIONS}: you passed, but you didn't become the topper. Only a full ${QUESTIONS} gets the full GPA.`);
  else if (verdict === "failed")
    notes.push(`${g.marks} out of ${QUESTIONS} isn't a pass. You need more than ${PASS_ABOVE}, and on your own you never get past ${OWN_CAP}.`);
  if (caught && last?.type === "phone_detected")
    notes.push(`The phone detector saw it. Every lookup is ${WEIGHTS.phone_detected} points, so almost anything else on top of it takes you past ${CAUGHT_AT}.`);
  if (g.lookups) notes.push(`You looked up ${g.lookups === 1 ? "one answer" : `${g.lookups} answers`} on your phone.`);
  if (counts.teacher_glance)
    notes.push(
      `The teacher looked up and saw your head turned ${counts.teacher_glance === 1 ? "once" : `${counts.teacher_glance} times`}, ${WEIGHTS.teacher_glance} points the first time and ${REWARN_STEP} more for every warning you kept looking through.`,
    );
  if (counts.head_pose)
    notes.push(
      `You held a turn past ${RULES.yawDeg}° (or ${RULES.pitchDeg}° up or down) for ${RULES.headDwellS} s ${counts.head_pose === 1 ? "once" : `${counts.head_pose} times`}. Each one is ${WEIGHTS.head_pose} points and makes the teacher look up, and they stack while the earlier ones decay. Turn back before ${RULES.headDwellS} s and it never counts.`,
    );
  if (counts.multiple_faces) notes.push("Two faces for four frames in a row is 50 points, the heaviest signal ProctorVision has.");
  if (counts.face_absence) notes.push("No face for 2 seconds is 35 points. Leaving the frame looks exactly like leaving the exam.");
  if (!caught && g.copied >= 1 && !counts.head_pose)
    notes.push(
      `You copied ${Math.floor(g.copied)} answers and ProctorVision never flagged a head turn: your glances stayed under ${RULES.yawDeg}°, or shorter than ${RULES.headDwellS} s. That dwell rule is a trade-off. It keeps false alarms down, and it's the gap you got through.`,
    );
  if (!caught && !g.risk.log.length) notes.push("Clean session. Either you're honest, or you found the blind spot.");

  const fmt = (t: number) => `0:${String(Math.floor(t)).padStart(2, "0")}`;
  return (
    <Overlay>
      <div className="flex items-center justify-between border-b border-[#232321] pb-3 font-mono text-[10px] uppercase tracking-[0.12em] text-[#9db4ff]">
        <span>ProctorVision · session report</span>
        <span>Live camera</span>
      </div>
      <div className="mt-5 flex items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#85847e]">Verdict</p>
          <p className="mt-1 text-[30px] font-semibold leading-none tracking-[-0.035em]" style={{ color: caught || verdict === "failed" ? "#ff4a3d" : verdict === "topper" ? "#5dd39e" : "#efeee8" }}>
            {verdict === "caught"
              ? "Caught"
              : verdict === "topper"
                ? "Topper"
                : verdict === "passed"
                  ? "Passed, not the topper"
                  : "Failed"}
          </p>
        </div>
        <div className="text-right">
          <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#85847e]">Marks</p>
          <p className="mt-1 font-mono text-[30px] leading-none">{g.marks}/{QUESTIONS}</p>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-3 border-y border-[#232321] py-3 text-sm">
        <div>
          <p className="text-[11px] uppercase tracking-[0.06em] text-[#85847e]">Time</p>
          <p className="font-mono">{fmt(g.endedAt)}</p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-[0.06em] text-[#85847e]">Peak risk</p>
          <p className="font-mono">{g.risk.peak}</p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-[0.06em] text-[#85847e]">Violations</p>
          <p className="font-mono">{g.risk.log.length}</p>
        </div>
      </div>
      {g.risk.log.length > 0 && (
        <table className="mt-3 w-full text-left font-mono text-xs">
          <tbody>
            {g.risk.log.slice(-8).map((v, i) => (
              <tr key={i} className="border-b border-[#1b1b1a] text-[#bdbcb5]">
                <td className="py-1 pr-3 text-[#85847e]">{fmt(v.t)}</td>
                <td className="py-1 pr-3">{LABELS[v.type]}</td>
                <td className="py-1 pr-3 text-[#85847e]">{v.detail ?? ""}</td>
                <td className="py-1 text-right">+{v.weight}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <div className="mt-4 space-y-2 text-[14.5px] leading-[1.6] text-[#bdbcb5]">
        {notes.map((n) => (
          <p key={n}>{n}</p>
        ))}
        <p className="text-[#85847e]">
          All of this ran in your browser: MediaPipe&apos;s face landmarker for head pose, EfficientDet-Lite0 for the phone, and
          ProctorVision&apos;s own thresholds and scoring. No video left your device.
        </p>
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <button onClick={onAgain} className="rounded-full bg-[#4f7cff] px-5 py-2.5 font-medium text-[#0a0a0a] hover:brightness-110">
          Play again
        </button>
        <a href="/" className="rounded-full border border-[#33332f] px-5 py-2.5 font-medium hover:border-[#85847e]">
          Back to the site
        </a>
      </div>
    </Overlay>
  );
}
