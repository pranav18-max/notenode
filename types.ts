import type { Role } from "../data/siteContent";

export interface Profile {
  id: string; display_name: string; bio: string | null; avatar_url: string | null;
  branch: string | null; semester: number | null; role: Role; xp: number;
  is_demo: boolean; onboarded: boolean; created_at: string;
}
export interface Attachment {
  id: string; kind: "image" | "clip"; bucket: string | null; path: string | null; static_path: string | null;
}
export interface QuestionRow {
  id: string; title: string; body: string | null; course_id: string; module_number: number | null;
  created_at: string; is_seed: boolean; author_id: string | null; author_name: string; author_avatar: string | null;
  answer_count: number; has_verified: boolean; has_accepted: boolean;
}
export interface AnswerRow {
  id: string; question_id: string; body: string; created_at: string; is_seed: boolean; is_accepted: boolean;
  is_verified: boolean; verified_at: string | null; verified_is_demo: boolean;
  author_id: string | null; author_name: string; author_avatar: string | null;
  upvotes: number; attachments: Attachment[];
}
export interface Note { id: string; answer_id: string; text: string; created_at: string; reviewer: { display_name: string } | null }
export interface MaterialRow {
  id: string; title: string; description: string | null; course_id: string | null;
  kind: "syllabus" | "lab-sheet"; storage_path: string; source: string | null; created_at: string;
}
export interface BoardRow { id: string; display_name: string; avatar_url: string | null; xp: number }
