import { supabase, BUCKETS } from "./supabase";
import type { AnswerRow, BoardRow, MaterialRow, Note, Profile, QuestionRow } from "./types";

function check<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data as T;
}

/* ───── reading (works without signing in) ───── */
export async function fetchQuestions(o: { courseIds?: string[]; q?: string; onlyOpen?: boolean; limit?: number }): Promise<QuestionRow[]> {
  let query = supabase.from("question_feed").select("*").order("created_at", { ascending: false }).limit(o.limit ?? 40);
  if (o.courseIds?.length) query = query.in("course_id", o.courseIds);
  if (o.q?.trim()) query = query.ilike("title", `%${o.q.trim().replace(/[%_\\]/g, (m) => "\\" + m)}%`);
  if (o.onlyOpen) query = query.eq("answer_count", 0);
  return check(await query) as QuestionRow[];
}

export async function fetchQuestion(id: string): Promise<QuestionRow | null> {
  return (check(await supabase.from("question_feed").select("*").eq("id", id).maybeSingle()) as QuestionRow | null) ?? null;
}

export async function fetchAnswers(questionId: string): Promise<AnswerRow[]> {
  const rows = check(await supabase.from("answer_feed").select("*").eq("question_id", questionId)) as AnswerRow[];
  // gold-stamped first, then accepted, then most upvoted, then oldest
  return [...rows].sort((a, b) =>
    Number(b.is_verified) - Number(a.is_verified) || Number(b.is_accepted) - Number(a.is_accepted) ||
    b.upvotes - a.upvotes || a.created_at.localeCompare(b.created_at));
}

export async function fetchNotes(answerIds: string[]): Promise<Note[]> {
  if (!answerIds.length) return [];
  const res = await supabase.from("answer_reviews").select("id, answer_id, text, created_at, reviewer:profiles!reviewer_id(display_name)")
    .in("answer_id", answerIds).eq("kind", "note").order("created_at");
  return check(res) as unknown as Note[];
}

export async function fetchMyVotes(uid: string, answerIds: string[]): Promise<Set<string>> {
  if (!answerIds.length) return new Set();
  const rows = check(await supabase.from("votes").select("answer_id").eq("voter_id", uid).in("answer_id", answerIds)) as { answer_id: string }[];
  return new Set(rows.map((r) => r.answer_id));
}

export async function fetchProfile(id: string): Promise<Profile | null> {
  return (check(await supabase.from("profiles").select("*").eq("id", id).maybeSingle()) as Profile | null) ?? null;
}

export async function fetchBadgeIds(uid: string): Promise<string[]> {
  return (check(await supabase.from("user_badges").select("badge_id").eq("user_id", uid)) as { badge_id: string }[]).map((r) => r.badge_id);
}

async function countRows(table: string, col: string, uid: string, verifiedOnly = false): Promise<number> {
  let q = supabase.from(table).select("id", { count: "exact", head: true }).eq(col, uid);
  if (verifiedOnly) q = q.not("verified_by", "is", null);
  return (await q).count ?? 0;
}
export async function fetchStats(uid: string) {
  const [questions, answers, verified] = await Promise.all([
    countRows("questions", "author_id", uid), countRows("answers", "author_id", uid), countRows("answers", "author_id", uid, true),
  ]);
  return { questions, answers, verified };
}

export interface Contribution { kind: "asked" | "answered"; id: string; title: string; created_at: string; verified: boolean }
export async function fetchContributions(uid: string): Promise<Contribution[]> {
  const [a, q] = await Promise.all([
    supabase.from("answers").select("id, created_at, verified_by, question:questions(id, title)").eq("author_id", uid).order("created_at", { ascending: false }).limit(5),
    supabase.from("questions").select("id, title, created_at").eq("author_id", uid).order("created_at", { ascending: false }).limit(5),
  ]);
  const answered = ((check(a) as unknown as { created_at: string; verified_by: string | null; question: { id: string; title: string } | null }[]) ?? [])
    .filter((r) => r.question).map((r) => ({ kind: "answered" as const, id: r.question!.id, title: r.question!.title, created_at: r.created_at, verified: !!r.verified_by }));
  const asked = (check(q) as { id: string; title: string; created_at: string }[]).map((r) => ({ kind: "asked" as const, id: r.id, title: r.title, created_at: r.created_at, verified: false }));
  return [...answered, ...asked].sort((x, y) => y.created_at.localeCompare(x.created_at)).slice(0, 6);
}

export async function weeklyLeaderboard(limit = 20): Promise<BoardRow[]> {
  const rows = check(await supabase.rpc("weekly_leaderboard", { p_limit: limit })) as { user_id: string; display_name: string; avatar_url: string | null; weekly_xp: number }[];
  return rows.map((r) => ({ id: r.user_id, display_name: r.display_name, avatar_url: r.avatar_url, xp: Number(r.weekly_xp) }));
}
export async function allTimeLeaderboard(limit = 20): Promise<BoardRow[]> {
  const rows = check(await supabase.from("profiles").select("id, display_name, avatar_url, xp").eq("role", "student").gt("xp", 0).order("xp", { ascending: false }).limit(limit)) as BoardRow[];
  return rows;
}

export async function fetchMaterials(): Promise<MaterialRow[]> {
  return check(await supabase.from("materials").select("*").order("created_at", { ascending: false })) as MaterialRow[];
}

/* ───── actions (need sign-in; the database enforces every rule) ───── */
export async function uploadFile(bucket: string, uid: string, file: File): Promise<string> {
  const ext = (file.name.split(".").pop() ?? "bin").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 5) || "bin";
  const path = `${uid}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from(bucket).upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw new Error(error.message);
  return path;
}

export async function postQuestion(courseId: string, moduleNumber: number | null, title: string, body: string): Promise<string> {
  return check(await supabase.rpc("post_question", { p_course_id: courseId, p_module: moduleNumber, p_title: title, p_body: body || null })) as string;
}
export interface NewAttachment { kind: "image" | "clip"; bucket: string; path: string }
export async function postAnswer(questionId: string, body: string, attachments: NewAttachment[]): Promise<string> {
  return check(await supabase.rpc("post_answer", { p_question_id: questionId, p_body: body, p_attachments: attachments })) as string;
}
export async function upvoteAnswer(id: string): Promise<boolean> { return check(await supabase.rpc("upvote_answer", { p_answer_id: id })) as boolean; }
export async function acceptAnswer(id: string): Promise<void> { check(await supabase.rpc("accept_answer", { p_answer_id: id })); }
export async function completeOnboarding(a: { branch: string; section: string; semester: number; year: number; usn: string; esc2: string | null }): Promise<void> {
  check(await supabase.rpc("complete_onboarding", { p_branch: a.branch, p_section: a.section, p_semester: a.semester, p_year: a.year, p_usn: a.usn || null, p_esc2: a.esc2 }));
}
export async function reportContent(uid: string, kind: "question" | "answer", id: string, reason: string): Promise<void> {
  const { error } = await supabase.from("reports").insert({ reporter_id: uid, target_kind: kind, target_id: id, reason });
  if (error) throw new Error(error.message);
}
export async function updateProfile(uid: string, v: { display_name: string; bio: string | null; avatar_url?: string | null }): Promise<void> {
  const { error } = await supabase.from("profiles").update(v).eq("id", uid);
  if (error) throw new Error(error.message);
}
export async function addMaterial(uid: string, m: { title: string; kind: "syllabus" | "lab-sheet"; course_id: string | null; file: File }): Promise<void> {
  const safe = m.file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const path = `${crypto.randomUUID()}-${safe}`;
  const up = await supabase.storage.from(BUCKETS.materials).upload(path, m.file, { contentType: m.file.type });
  if (up.error) throw new Error(up.error.message);
  const { error } = await supabase.from("materials").insert({ title: m.title, kind: m.kind, course_id: m.course_id, storage_path: path, uploaded_by: uid });
  if (error) throw new Error(error.message);
}

/** Consecutive IST days (ending today, or yesterday if today is still empty) on which this person asked or answered. Looks back 40 days. */
export async function fetchStreak(uid: string): Promise<number> {
  const since = new Date(Date.now() - 40 * 86400000).toISOString();
  const [a, q] = await Promise.all([
    supabase.from("answers").select("created_at").eq("author_id", uid).gte("created_at", since),
    supabase.from("questions").select("created_at").eq("author_id", uid).gte("created_at", since),
  ]);
  const istDay = (iso: string) => new Date(iso).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  const prev = (day: string) => { const d = new Date(`${day}T00:00:00Z`); d.setUTCDate(d.getUTCDate() - 1); return d.toISOString().slice(0, 10); };
  const days = new Set<string>();
  for (const r of [...((a.data as { created_at: string }[] | null) ?? []), ...((q.data as { created_at: string }[] | null) ?? [])]) days.add(istDay(r.created_at));
  const today = istDay(new Date().toISOString());
  let cursor = days.has(today) ? today : prev(today);
  let n = 0;
  while (days.has(cursor)) { n++; cursor = prev(cursor); }
  return n;
}
