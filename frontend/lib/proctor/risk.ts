// A TypeScript port of ProctorVision's violation_logger.py, the part that turns
// violations into the live risk score. Same scoring, cooldown and confidence floor
// as the Python; the game changes some weights and decays 20% slower (the real half-life is 12 s).

export type ViolationType = "phone_detected" | "multiple_faces" | "face_absence" | "head_pose" | "teacher_glance";

export const WEIGHTS: Record<ViolationType, number> = {
  multiple_faces: 50,
  phone_detected: 35,
  face_absence: 35,
  head_pose: 15,
  // the game's own rule: the teacher looks up and sees your head turned
  teacher_glance: 8,
};

export const LABELS: Record<ViolationType, string> = {
  multiple_faces: "Second face",
  phone_detected: "Phone",
  face_absence: "Face missing",
  head_pose: "Head turned",
  teacher_glance: "Teacher saw you",
};

/** Each violation's contribution halves every 15 s: 20% slower than ProctorVision's 12 s. */
export const HALF_LIFE_S = 15;
/** The same type can't fire again within 3 s. */
export const COOLDOWN_S = 3;
/** The game's own rule repeats faster: she tells you off again every 1.7 s you stay turned. */
const COOLDOWNS: Partial<Record<ViolationType, number>> = { teacher_glance: 1.7 };
/** Anything less confident than this is dropped, matching the detector's threshold. */
export const MIN_CONFIDENCE = 0.3;

export type Violation = {
  type: ViolationType;
  /** Seconds since the session started. */
  t: number;
  weight: number;
  confidence: number;
  detail?: string;
};

export class RiskEngine {
  readonly log: Violation[] = [];
  peak = 0;
  private last: Partial<Record<ViolationType, number>> = {};

  /** Returns the logged violation, or null if the cooldown or confidence floor filtered it. `weight` overrides the type's. */
  report(type: ViolationType, t: number, confidence = 1, detail?: string, weight = WEIGHTS[type]): Violation | null {
    if (confidence < MIN_CONFIDENCE) return null;
    const prev = this.last[type];
    if (prev !== undefined && t - prev < (COOLDOWNS[type] ?? COOLDOWN_S)) return null;
    this.last[type] = t;
    const v = { type, t, weight, confidence, detail };
    this.log.push(v);
    this.peak = Math.max(this.peak, this.score(t));
    return v;
  }

  /** Σ weight · 0.5^(age / half-life), clamped to 0–100 and rounded, as in the Python. */
  score(t: number): number {
    let s = 0;
    for (const v of this.log) s += v.weight * 0.5 ** (Math.max(0, t - v.t) / HALF_LIFE_S);
    return Math.round(Math.max(0, Math.min(100, s)));
  }
}
