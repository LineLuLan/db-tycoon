import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PlayClient } from "@/components/app/play-client";
import { getLevelById, levels } from "@/lib/game/levels";

interface PlayPageProps {
  params: Promise<{ levelId: string }>;
}

export function generateStaticParams() {
  return levels.map((level) => ({
    levelId: level.id,
  }));
}

export async function generateMetadata({ params }: PlayPageProps): Promise<Metadata> {
  const { levelId } = await params;
  const level = getLevelById(levelId);
  return {
    title: level ? level.title : "Mission",
  };
}

export default async function PlayPage({ params }: PlayPageProps) {
  const { levelId } = await params;
  const level = getLevelById(levelId);

  if (!level) {
    notFound();
  }

  return <PlayClient level={level} />;
}
