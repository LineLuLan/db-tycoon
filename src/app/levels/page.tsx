import type { Metadata } from "next";
import { LevelMap } from "@/components/app/level-map";

export const metadata: Metadata = {
  title: "Level Map",
};

export default function LevelsPage() {
  return <LevelMap />;
}
