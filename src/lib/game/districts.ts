import type { Chapter } from "./types";

export interface District {
  chapter: Chapter;
  name: string;
  tagline: string;
  description: string;
  concept: string;
}

export const districts: District[] = [
  {
    chapter: "Data Apprentice",
    name: "Catalog Row",
    tagline: "Clean lists, sharp filters, fast reads.",
    description: "A storefront strip where every query lights up the product board.",
    concept: "SELECT, WHERE, ORDER BY",
  },
  {
    chapter: "Schema Architect",
    name: "Schema Yard",
    tagline: "Turn messy spreadsheets into durable structures.",
    description: "A construction yard for entities, keys, and normalized workflows.",
    concept: "Tables, keys, normalization",
  },
  {
    chapter: "Query Operator",
    name: "Join Junction",
    tagline: "Connect business facts without duplicating truth.",
    description: "A transit hub where joins and aggregates route work across teams.",
    concept: "JOIN, GROUP BY, revenue logic",
  },
  {
    chapter: "Performance Tycoon",
    name: "Index Industrial Park",
    tagline: "Speed up hot paths without taxing every write.",
    description: "A factory district for query plans, indexes, and storage tradeoffs.",
    concept: "Indexes, plans, write cost",
  },
];

export function getDistrictByChapter(chapter: Chapter) {
  return districts.find((district) => district.chapter === chapter);
}
