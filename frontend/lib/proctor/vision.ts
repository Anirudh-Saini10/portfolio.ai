// Loads the two browser models and runs them on webcam frames. Everything stays on
// the visitor's device: frames go from the <video> element straight into WASM.
//
// - Face: MediaPipe FaceLandmarker, every frame, for head pose and face count.
// - Phone: EfficientDet-Lite0 (COCO, Apache-2.0) through MediaPipe's ObjectDetector,
//   about three times a second, looking for "cell phone". ProctorVision itself uses
//   YOLOv8n, whose AGPL weights can't be shipped to browsers on a portfolio.

import type { FaceLandmarker, ObjectDetector } from "@mediapipe/tasks-vision";
import { poseFromMatrix, type Pose } from "./pose";

const VERSION = "1.4.0"; // keep in step with package.json
const WASM = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${VERSION}/wasm`;
const FACE_MODEL = "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";
const PHONE_MODEL = "https://storage.googleapis.com/mediapipe-models/object_detector/efficientdet_lite0/int8/1/efficientdet_lite0.tflite";
const PHONE_EVERY_MS = 330;

export type Box = { x: number; y: number; w: number; h: number }; // normalized 0–1, raw (unmirrored) image

export type Frame = {
  faces: number;
  pose: Pose | null;
  faceBox: Box | null;
  /** Latest phone result; refreshed about three times a second. */
  phone: { score: number; box: Box } | null;
  phoneFresh: boolean;
  fps: number;
};

export class Vision {
  private constructor(
    private face: FaceLandmarker,
    private objects: ObjectDetector,
  ) {}

  static async load(onStep?: (label: string) => void): Promise<Vision> {
    onStep?.("Loading the vision runtime");
    const { FilesetResolver, FaceLandmarker, ObjectDetector } = await import("@mediapipe/tasks-vision");
    const files = await FilesetResolver.forVisionTasks(WASM);
    const make = async <T>(fn: (delegate: "GPU" | "CPU") => Promise<T>) => {
      try {
        return await fn("GPU");
      } catch {
        return await fn("CPU");
      }
    };
    onStep?.("Loading the face model");
    const face = await make((delegate) =>
      FaceLandmarker.createFromOptions(files, {
        baseOptions: { modelAssetPath: FACE_MODEL, delegate },
        runningMode: "VIDEO",
        numFaces: 2,
        outputFacialTransformationMatrixes: true,
      }),
    );
    onStep?.("Loading the phone detector");
    // CPU on purpose: the int8 model scored the same test phone 0.52 on CPU and 0.25 on
    // the GPU delegate, under ProctorVision's 0.30 threshold. It only runs ~3 times a second.
    const objects = await ObjectDetector.createFromOptions(files, {
      baseOptions: { modelAssetPath: PHONE_MODEL, delegate: "CPU" },
      runningMode: "VIDEO",
      scoreThreshold: 0.2,
      categoryAllowlist: ["cell phone"],
      maxResults: 1,
    });
    return new Vision(face, objects);
  }

  private lastTs = -1;
  private lastPhoneAt = -Infinity;
  private phone: Frame["phone"] = null;
  private fpsT = 0;
  private fpsN = 0;
  private fps = 0;

  /** Run on the current video frame. Returns null if the video has no new frame yet. */
  step(video: HTMLVideoElement, nowMs: number): Frame | null {
    if (video.readyState < 2 || !video.videoWidth) return null;
    const ts = Math.max(nowMs, this.lastTs + 1); // timestamps must increase
    this.lastTs = ts;

    const r = this.face.detectForVideo(video, ts);
    const faces = r.faceLandmarks.length;
    let pose: Pose | null = null;
    let faceBox: Box | null = null;
    if (faces) {
      const m = r.facialTransformationMatrixes?.[0];
      if (m) pose = poseFromMatrix(m.data);
      let x0 = 1,
        y0 = 1,
        x1 = 0,
        y1 = 0;
      for (const p of r.faceLandmarks[0]) {
        x0 = Math.min(x0, p.x);
        y0 = Math.min(y0, p.y);
        x1 = Math.max(x1, p.x);
        y1 = Math.max(y1, p.y);
      }
      faceBox = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
    }

    let phoneFresh = false;
    if (ts - this.lastPhoneAt >= PHONE_EVERY_MS) {
      this.lastPhoneAt = ts;
      phoneFresh = true;
      const d = this.objects.detectForVideo(video, ts).detections[0];
      const b = d?.boundingBox;
      const W = video.videoWidth,
        H = video.videoHeight;
      this.phone =
        d && b
          ? { score: d.categories[0]?.score ?? 0, box: { x: b.originX / W, y: b.originY / H, w: b.width / W, h: b.height / H } }
          : null;
    }

    this.fpsN++;
    if (nowMs - this.fpsT >= 1000) {
      this.fps = Math.round((this.fpsN * 1000) / (nowMs - this.fpsT || 1));
      this.fpsT = nowMs;
      this.fpsN = 0;
    }
    return { faces, pose, faceBox, phone: this.phone, phoneFresh, fps: this.fps };
  }

  close() {
    this.face.close();
    this.objects.close();
  }
}
