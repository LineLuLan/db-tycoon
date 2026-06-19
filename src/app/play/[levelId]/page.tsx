import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PlayClient } from "@/components/app/play-client";
import { getSideContractById } from "@/lib/game/contracts";
import { getLevelById, levels } from "@/lib/game/levels";

interface PlayPageProps {
  params: Promise<{ levelId: string }>;
  searchParams?: Promise<{ contract?: string | string[] }>;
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

export default async function PlayPage({ params, searchParams }: PlayPageProps) {
  const { levelId } = await params;
  const query = await searchParams;
  const level = getLevelById(levelId);

  if (!level) {
    notFound();
  }

  const contractId =
    typeof query?.contract === "string" ? query.contract : query?.contract?.[0];
  const sideContract = getSideContractById(contractId);
  const playableContract =
    sideContract?.baseLevelId === level.id ? sideContract : undefined;

  return <PlayClient level={level} sideContract={playableContract} />;
}
