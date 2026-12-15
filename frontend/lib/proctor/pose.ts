// Head pose from MediaPipe's facial transformation matrix, plus the smoothing,
// calibration and dwell rules ProctorVision applies on top of it.

export type Pose = {
  /** Degrees. Positive when the person turns to their own right. */
  yaw: number;
  /** Degrees. Positive when they look down. */
  pitch: number;
  /** Degrees. Positive when the head tilts toward their right shoulder. */
  roll: number;
};

const deg = (r: number) => (r * 180) / Math.PI;
const clamp1 = (v: number) => Math.max(-1, Math.min(1, v));

/**
 * `data` is MediaPipe's 4×4 matrix, column-major (translation sits in data[12..14]).
 * Camera axes: x to the image's right, y up, z toward the camera. The face's forward
 * axis is the third column. Checked against photos of faces turned a known way: a
 * face pointing to the raw image's left (the person's right) has a negative x.
 */
export function poseFromMatrix(data: ArrayLike<number>): Pose {
  const fx = data[8],
    fy = data[9];
  return {
    yaw: deg(Math.asin(clamp1(-fx))),
    pitch: deg(Math.asin(clamp1(-fy))),
    roll: deg(Math.atan2(data[1], data[0])),
  };
}

/** Exponential moving average, α 0.3 as in ProctorVision. */
export class PoseSmoother {
  private p: Pose | null = null;
  constructor(private alpha = 0.3) {}
  push(x: Pose): Pose {
    const a = this.alpha;
    this.p = this.p
      ? { yaw: a * x.yaw + (1 - a) * this.p.yaw, pitch: a * x.pitch + (1 - a) * this.p.pitch, roll: a * x.roll + (1 - a) * this.p.roll }
      : x;
    return this.p;
  }
  reset() {
    this.p = null;
  }
}

/**
 * The neutral pose, averaged while the player looks at their paper. ProctorVision
 * silently fell back to zero with too few frames; here calibration simply isn't
 * done until it has enough of them.
 */
export class Calibrator {
  private s: Pose[] = [];
  constructor(readonly minFrames = 20) {}
  push(p: Pose) {
    this.s.push(p);
  }
  get frames() {
    return this.s.length;
  }
  get ready() {
    return this.s.length >= this.minFrames;
  }
  baseline(): Pose {
    const n = this.s.length || 1;
    const sum = this.s.reduce((a, p) => ({ yaw: a.yaw + p.yaw, pitch: a.pitch + p.pitch, roll: a.roll + p.roll }), {
      yaw: 0,
      pitch: 0,
      roll: 0,
    });
    return { yaw: sum.yaw / n, pitch: sum.pitch / n, roll: sum.roll / n };
  }
}

export const relative = (p: Pose, base: Pose): Pose => ({ yaw: p.yaw - base.yaw, pitch: p.pitch - base.pitch, roll: p.roll - base.roll });

/** True once `cond` has held continuously for `seconds`; fires once per stretch. */
export class Dwell {
  private since: number | null = null;
  private fired = false;
  constructor(readonly seconds: number) {}
  /** Seconds the condition has held so far (0 when it doesn't). */
  held = 0;
  update(cond: boolean, t: number): boolean {
    if (!cond) {
      this.since = null;
      this.fired = false;
      this.held = 0;
      return false;
    }
    if (this.since === null) this.since = t;
    this.held = t - this.since;
    if (!this.fired && this.held >= this.seconds) {
      this.fired = true;
      return true;
    }
    return false;
  }
}

/** ProctorVision's thresholds, with the head-turn rule changed for the game: a smaller turn, but held longer (the real one is 35° for 1.5 s). */
export const RULES = {
  yawDeg: 28,
  pitchDeg: 28,
  headDwellS: 2.5,
  absenceS: 2,
  multiFaceFrames: 4,
  phoneConfidence: 0.3,
} as const;
