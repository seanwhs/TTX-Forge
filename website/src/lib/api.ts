// Content API — fetches the exported book/tutorial JSON from /content/.
import { useEffect, useState } from "react";

export type BlockType =
  | "h1" | "h2" | "h3" | "para" | "list" | "keybox" | "callout"
  | "table" | "figure" | "pitfall" | "lab";

export interface Block {
  type: BlockType;
  text?: string;
  items?: string[];
  ordered?: boolean;
  title?: string;
  paras?: string[];
  variant?: "trap" | "tip";
  caption?: string;
  headers?: string[];
  rows?: string[][];
  widths?: number[];
  src?: string;
  width?: number;
  setup?: string;
  task?: string;
  steps?: string;
  selfcheck?: string;
  answer?: string;
  objective?: string;
}

export interface Chapter {
  title: string;
  blocks: Block[];
}

export interface BookDoc {
  id: string;
  title: string;
  subtitle: string;
  meta: string[];
  abstract?: string[];
  license?: string;
  figures?: boolean;
  chapters: Chapter[];
}

const cache = new Map<string, Promise<unknown>>();

function fetchJson<T>(path: string): Promise<T> {
  if (!cache.has(path)) {
    cache.set(path, fetch(`${import.meta.env.BASE_URL}content/${path}`).then((r) => {
      if (!r.ok) throw new Error(`content ${path} → HTTP ${r.status}`);
      return r.json() as Promise<T>;
    }));
  }
  return cache.get(path) as Promise<T>;
}

export function useBookDoc(id: string): BookDoc | null {
  const [doc, setDoc] = useState<BookDoc | null>(null);
  useEffect(() => {
    let alive = true;
    fetchJson<BookDoc>(`${id}.json`)
      .then((d) => alive && setDoc(d))
      .catch(() => alive && setDoc(null));
    return () => { alive = false; };
  }, [id]);
  return doc;
}

export interface TutorialIndex {
  title: string;
  subtitle: string;
  parts: Array<{ file: string; title: string; module: string }>;
}

export function useTutorialIndex(): TutorialIndex | null {
  const [idx, setIdx] = useState<TutorialIndex | null>(null);
  useEffect(() => {
    let alive = true;
    fetchJson<TutorialIndex>("tutorials.json").then((d) => alive && setIdx(d)).catch(() => {});
    return () => { alive = false; };
  }, []);
  return idx;
}

export async function fetchTutorialMarkdown(file: string): Promise<string> {
  const r = await fetch(`${import.meta.env.BASE_URL}content/tutorials/${file}`);
  if (!r.ok) throw new Error(`tutorial ${file} → HTTP ${r.status}`);
  return r.text();
}

export interface ProblemBankEntry {
  module: string;
  set: string;
  n: number;
  question: string;
}

export async function fetchProblemBank(): Promise<ProblemBankEntry[]> {
  return fetchJson<ProblemBankEntry[]>("problem-bank.json");
}
