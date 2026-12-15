import type { Metadata } from "next";
import ProctorGame from "@/components/proctor/ProctorGame";

export const metadata: Metadata = {
  title: "Exam Hall · a ProctorVision game · Aniruddha Saini",
  description:
    "Try to cheat on an exam while ProctorVision watches through your webcam. Its head-pose, face and phone detection run entirely in your browser.",
};

export default function Page() {
  return <ProctorGame />;
}
