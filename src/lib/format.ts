import { allCourses, type Course } from "../data/siteContent";
import { BUCKETS, supabase } from "./supabase";
import type { Attachment } from "./types";

const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 31536000], ["month", 2592000], ["day", 86400], ["hour", 3600], ["minute", 60],
];
export function timeAgo(iso: string): string {
  const s = Math.round((Date.now() - new Date(iso).getTime()) / 1000);
  for (const [unit, sec] of UNITS) if (Math.abs(s) >= sec) return rtf.format(-Math.round(s / sec), unit);
  return "just now";
}

export const initials = (name: string) =>
  name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("") || "?";

export const publicUrl = (bucket: string, path: string) => supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;

export const attachmentUrl = (a: Attachment): string =>
  a.static_path ?? (a.bucket && a.path ? publicUrl(a.bucket, a.path) : "");

const byId = new Map<string, Course>(allCourses.map((c) => [c.id, c]));
export const courseById = (id: string | null | undefined) => (id ? byId.get(id) : undefined);

export { BUCKETS };
