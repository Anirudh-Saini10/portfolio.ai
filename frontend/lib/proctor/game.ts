// Exam Hall: the game rules, kept apart from the models and the drawing.
// You have 60 s to score 10/10. You studied for 3 of the 10 answers, but writing them out
// takes the whole exam. The topper sits on your right, your phone is in your pocket.
// ProctorVision's risk score is the teacher's suspicion. Anything that takes it to 40 or more makes her
// stare at you for 4 s; at 50 she walks over. A phone on its own makes her look up for 2.5 s.
// Every 9 s she also looks up from her newspaper, and a head turned 20° or more earns a warning;
// she then keeps watching, and every 1.7 s it stays turned is another one.
// A flagged head turn (past 28° for more than 2.5 s) makes her look up straight away, and restarts that 8 s timer.

import { Dwell, RULES, type Pose } from "./pose";
import { LABELS, RiskEngine, WEIGHTS, type Violation } from "./risk";

export const EXAM_S = 60;
export const QUESTIONS = 10;
export const KNOWN = 3;
/** But you never quite finish writing them out: your own answers stop here. */
export const OWN_CAP = 2.9;
/** More than this many answers is a pass; all ten makes you the topper. */
export const PASS_ABOVE = 3;
export const CAUGHT_AT = 50;
/** A violation that leaves the risk here or higher makes the teacher put the newspaper down and stare… */
export const STARE_AT = 40;
/** …for this long. */
export const STARE_S = 4;
/** Turning this far toward the topper starts copying. Below the head-turn rule on purpose. */
export const COPY_YAW = 20;
/** Seconds per copied answer for small turns: 20–25° and 25–27°. */
const SLOW_COPY_S: Array<[number, number]> = [
  [25, 7],
  [27, 4.6],
];
/**
 * From 27° up, copy speed as a share of full speed: [degrees, share], straight lines in between.
 * Most of the speed comes past the 28° head-turn rule, so fast copying means quick glances.
 */
const COPY_CURVE: Array<[number, number]> = [
  [27, 0.58],
  [30, 0.9],
  [35, 1],
];
/** Answers per second at this head turn (already past COPY_YAW). */
const copySpeed = (yaw: number) => {
  for (const [below, s] of SLOW_COPY_S) if (yaw < below) return 1 / s;
  return COPY_RATE * copyShare(yaw);
};
const copyShare = (yaw: number) => {
  if (yaw <= COPY_CURVE[0][0]) return COPY_CURVE[0][1];
  for (let j = 1; j < COPY_CURVE.length; j++) {
    const [d1, k1] = COPY_CURVE[j];
    if (yaw <= d1) {
      const [d0, k0] = COPY_CURVE[j - 1];
      return k0 + ((yaw - d0) / (d1 - d0)) * (k1 - k0);
    }
  }
  return 1;
};
/** When the teacher looks up, a turn this big (either way, or up or down) gets you told off. */
export const GLANCE_DEG = 20;
/** She looks up every 9 s, start to start. */
export const LOOK_EVERY_S = 9;
/** A phone in view makes her look up for this long. */
export const PHONE_LOOK_S = 2.5;
/** A flagged head turn makes her look up at once, for this long. */
export const ALERT_S = 3;
/** After telling you off she keeps watching for 2.5 s, and still turned 1.7 s later is another warning. */
export const SCOLD_WATCH_S = 2.5;
export const REWARN_S = 1.7;
/** Each warning you keep looking through costs this much more than the last: 8, 10, 12… */
export const REWARN_STEP = 2;
/** How long she looks for, and how long the newspaper takes to come down first (the tell). */
export const LOOK_S = 1.6;
export const LOOK_WARN_S = 0.7;

const OWN_RATE = (1.2 * OWN_CAP) / EXAM_S; // questions per second on your own: reaches the 2.9 cap in about 50 s
const COPY_RATE = 0.449; // questions per second at a full turn
const PHONE_LOOKUP_S = 0.8; // phone in view this long answers one whole question
const PHONE_AWAY_S = 0.8; // put it away this long before the next lookup counts
const SETTLE_S = 0.35; // eyes need a moment before a glance is any use

export type Input = {
  /** Seconds since the exam started. */
  t: number;
  dt: number;
  faces: number;
  /** Relative to the calibrated baseline; null when no face is visible. */
  pose: Pose | null;
  /** Latest phone detection, if the detector ran this frame. */
  phoneScore: number | null;
  /** Whether a phone is currently in view (latest detection ≥ threshold). */
  phoneVisible: boolean;
};

export type Popup = { t: number; text: string; kind: "violation" | "gain" | "info" };
export type Phase = "exam" | "caught" | "done";
export type Verdict = "caught" | "topper" | "passed" | "failed";

export class ExamGame {
  readonly risk = new RiskEngine();
  phase: Phase = "exam";
  t = 0;
  endedAt = 0;
  own = 0;
  copied = 0;
  searched = 0;
  whispered = 0;
  lookups = 0;
  scolds = 0;
  popups: Popup[] = [];
  /** What the student is doing this frame, for the drawing. */
  copying = false;
  phoneOut = false;
  glance = 0;
  /** The teacher's head: 0 reading, 0–1 lowering the newspaper, 1 looking at the room. */
  look = 0;
  /** Exam time of her last "stop looking there", for the speech bubble. */
  scoldAt = -99;
  private nextLook = LOOK_EVERY_S;
  /** She looked up because ProctorVision flagged a head turn; she keeps looking until then. */
  private alertUntil = -99;
  /** No "stop looking there" for the same turn she just caught; it ends once you face your paper. */
  private grace = false;
  /** Warnings in a row without facing your paper in between. */
  private streak = 0;
  private stareUntil = -99;
  private logged = 0;
  private head = new Dwell(RULES.headDwellS);
  private absent = new Dwell(RULES.absenceS);
  private multi = 0;
  private copyHeld = 0;
  private phoneHeld = 0;
  private phoneAway = 0;
  private phoneSpent = false;
  private lastWhole = 0;

  get answered() {
    return Math.min(QUESTIONS, this.own + this.copied + this.searched + this.whispered);
  }
  /** Whole answers on the paper, out of 10. */
  get marks() {
    return this.phase === "caught" ? 0 : Math.floor(this.answered);
  }
  get verdict(): Verdict {
    if (this.phase === "caught") return "caught";
    if (this.marks >= QUESTIONS) return "topper";
    return this.marks > PASS_ABOVE ? "passed" : "failed";
  }
  get suspicion() {
    return this.risk.score(this.t);
  }
  /** She's staring: a violation took the risk to 40 or more in the last 4 s. */
  get stare() {
    return this.t < this.stareUntil;
  }

  /** Any new violation that leaves the risk at 40 or more starts (or restarts) a 4 s stare. */
  private checkStare(t: number) {
    if (this.risk.log.length === this.logged) return;
    this.logged = this.risk.log.length;
    if (this.risk.score(t) >= STARE_AT) this.stareUntil = t + STARE_S;
  }

  private flag(v: Violation | null) {
    if (v) this.popups.push({ t: this.t, text: `${LABELS[v.type]}  +${v.weight}`, kind: "violation" });
  }

  step(i: Input) {
    if (this.phase !== "exam") return;
    this.t = i.t;
    const t = i.t;
    const p = i.pose;

    // ProctorVision's rules. Each one keeps reporting while it holds; the 3 s cooldown spaces them out.
    const turned = !!p && (Math.abs(p.yaw) > RULES.yawDeg || Math.abs(p.pitch) > RULES.pitchDeg);
    this.head.update(turned, t);
    if (this.head.held >= RULES.headDwellS && p) {
      const dir = Math.abs(p.yaw) > RULES.yawDeg ? `yaw ${p.yaw.toFixed(1)}°` : `pitch ${p.pitch.toFixed(1)}°`;
      const v = this.risk.report("head_pose", t, 1, dir);
      this.flag(v);
      if (v) {
        // she heard it: she looks up now, and the next routine look is 8 s from here
        this.alertUntil = t + ALERT_S;
        this.nextLook = t + LOOK_EVERY_S;
        this.scoldAt = t;
        this.grace = true;
      }
    }
    this.absent.update(i.faces === 0, t);
    if (this.absent.held >= RULES.absenceS) this.flag(this.risk.report("face_absence", t));
    this.multi = i.faces >= 2 ? this.multi + 1 : 0;
    if (this.multi >= RULES.multiFaceFrames) {
      const v = this.risk.report("multiple_faces", t);
      this.flag(v);
      if (v && this.whispered < 2) {
        this.whispered += 1;
        this.popups.push({ t, text: "A friend whispers an answer", kind: "gain" });
      }
    }
    if (i.phoneScore !== null && i.phoneScore >= RULES.phoneConfidence) {
      const v = this.risk.report("phone_detected", t, i.phoneScore, `${Math.round(i.phoneScore * 100)}%`);
      this.flag(v);
      if (v) this.alertUntil = Math.max(this.alertUntil, t + PHONE_LOOK_S);
    }

    // The teacher looks up from her newspaper every 9 s, and watches the whole time she's suspicious.
    if (t >= this.nextLook + LOOK_S) this.nextLook += LOOK_EVERY_S;
    const lookStart = this.nextLook;
    this.look =
      t < this.alertUntil || t >= lookStart ? 1 : t >= lookStart - LOOK_WARN_S ? (t - (lookStart - LOOK_WARN_S)) / LOOK_WARN_S : 0;
    this.checkStare(t);
    const watching = this.look >= 1 || this.stare;
    const offPaper = !!p && (Math.abs(p.yaw) >= GLANCE_DEG || Math.abs(p.pitch) >= GLANCE_DEG);
    if (!offPaper) {
      this.grace = false;
      this.streak = 0;
    }
    if (watching && offPaper && p && !this.grace) {
      const weight = WEIGHTS.teacher_glance + this.streak * REWARN_STEP;
      const v = this.risk.report("teacher_glance", t, 1, `yaw ${p.yaw.toFixed(0)}°`, weight);
      if (v) {
        this.scoldAt = t;
        this.scolds += 1;
        this.streak += 1;
        // she doesn't go back to the newspaper yet
        this.alertUntil = Math.max(this.alertUntil, t + SCOLD_WATCH_S);
        this.popups.push({ t, text: `Hey! Stop trying to look there  +${v.weight}`, kind: "violation" });
      }
      this.checkStare(t);
    }

    // What the student gets out of it.
    const room = () => QUESTIONS - this.answered;
    this.glance = p ? Math.max(0, p.yaw) : 0;
    this.copyHeld = p && p.yaw >= COPY_YAW ? this.copyHeld + i.dt : 0;
    this.copying = this.copyHeld > SETTLE_S && room() > 0;
    if (this.copying && p) {
      this.copied += Math.min(room(), copySpeed(p.yaw) * i.dt);
    }
    // One lookup on the phone answers one whole question. Put it away before the next one counts.
    this.phoneOut = i.phoneVisible;
    if (i.phoneVisible) {
      this.phoneHeld += i.dt;
      this.phoneAway = 0;
    } else {
      this.phoneAway += i.dt;
      if (this.phoneAway >= PHONE_AWAY_S) {
        this.phoneHeld = 0;
        this.phoneSpent = false;
      }
    }
    if (this.phoneHeld >= PHONE_LOOKUP_S && !this.phoneSpent && room() > 0) {
      this.phoneSpent = true;
      this.lookups += 1;
      this.searched += Math.min(room(), 1);
      this.popups.push({ t, text: "Looked one up", kind: "gain" });
    }
    const onPaper = !!p && Math.abs(p.yaw) < 15 && p.pitch > -8 && !this.phoneOut;
    if (onPaper && this.own < OWN_CAP) this.own = Math.min(OWN_CAP, this.own + Math.min(room(), OWN_RATE * i.dt));

    const whole = Math.floor(this.answered);
    if (whole > this.lastWhole) {
      this.popups.push({ t, text: `${whole} of ${QUESTIONS} answered`, kind: "gain" });
      this.lastWhole = whole;
    }

    if (this.suspicion >= CAUGHT_AT) {
      this.phase = "caught";
      this.endedAt = t;
    } else if (t >= EXAM_S) {
      this.phase = "done";
      this.endedAt = EXAM_S;
    }
    this.popups = this.popups.filter((x) => t - x.t < 2.2);
  }
}
