export interface UserProgress {
  todayCorrect: number;
  todayTotal: number;
  lastStudyDate: string; // YYYY-MM-DD
  reviewList: number[]; // Question の id 配列
}

export type TargetLevel = 450 | 600 | 700 | 800;

export interface QuestionHistory {
  questionId: number;
  answeredCount: number;
  correctCount: number;
  wrongCount: number;
  lastAnsweredAt: string; // ISO string
}

const STORAGE_KEY = "toeic-progress";
const SETTINGS_KEY = "toeic-settings";
const HISTORY_KEY = "toeic-history";

const defaultProgress: UserProgress = {
  todayCorrect: 0,
  todayTotal: 0,
  lastStudyDate: "",
  reviewList: [],
};

function getTodayStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function getProgress(): UserProgress {
  if (typeof window === "undefined") return { ...defaultProgress };
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return { ...defaultProgress };
  const data: UserProgress = JSON.parse(raw);
  if (data.lastStudyDate !== getTodayStr()) {
    data.todayCorrect = 0;
    data.todayTotal = 0;
    data.lastStudyDate = getTodayStr();
    saveProgress(data);
  }
  return data;
}

export function saveProgress(progress: UserProgress): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

export function addToReviewList(questionId: number): void {
  const p = getProgress();
  if (!p.reviewList.includes(questionId)) {
    p.reviewList.push(questionId);
    saveProgress(p);
  }
}

export function removeFromReviewList(questionId: number): void {
  const p = getProgress();
  p.reviewList = p.reviewList.filter((id) => id !== questionId);
  saveProgress(p);
}

export function recordAnswer(correct: boolean): void {
  const p = getProgress();
  p.todayTotal += 1;
  if (correct) p.todayCorrect += 1;
  p.lastStudyDate = getTodayStr();
  saveProgress(p);
}

// ── 目標レベル設定 ──────────────────────────────────

export function getTargetLevel(): TargetLevel {
  if (typeof window === "undefined") return 600;
  const raw = localStorage.getItem(SETTINGS_KEY);
  if (!raw) return 600;
  const s = JSON.parse(raw) as { targetLevel?: TargetLevel };
  return s.targetLevel ?? 600;
}

export function setTargetLevel(level: TargetLevel): void {
  if (typeof window === "undefined") return;
  const raw = localStorage.getItem(SETTINGS_KEY);
  const s = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
  s.targetLevel = level;
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
}

// ── 問題ごとの回答履歴 ──────────────────────────────

type HistoryMap = Record<number, QuestionHistory>;

export function getAllHistory(): HistoryMap {
  if (typeof window === "undefined") return {};
  const raw = localStorage.getItem(HISTORY_KEY);
  if (!raw) return {};
  return JSON.parse(raw) as HistoryMap;
}

export function getQuestionHistory(questionId: number): QuestionHistory | null {
  const all = getAllHistory();
  return all[questionId] ?? null;
}

export function recordQuestionAnswer(questionId: number, correct: boolean): void {
  const all = getAllHistory();
  const h = all[questionId] ?? {
    questionId,
    answeredCount: 0,
    correctCount: 0,
    wrongCount: 0,
    lastAnsweredAt: "",
  };
  h.answeredCount += 1;
  if (correct) {
    h.correctCount += 1;
  } else {
    h.wrongCount += 1;
  }
  h.lastAnsweredAt = new Date().toISOString();
  all[questionId] = h;
  localStorage.setItem(HISTORY_KEY, JSON.stringify(all));
}

// ── 復習連続正解数 ─────────────────────────────────

const REVIEW_STREAKS_KEY = "toeic-review-streaks";

// { [questionId]: 連続正解数 }
type ReviewStreaksMap = Record<string, number>;

export function getReviewStreaks(): ReviewStreaksMap {
  if (typeof window === "undefined") return {};
  const raw = localStorage.getItem(REVIEW_STREAKS_KEY);
  if (!raw) return {};
  return JSON.parse(raw) as ReviewStreaksMap;
}

export function getReviewStreak(questionId: number): number {
  return getReviewStreaks()[String(questionId)] ?? 0;
}

export function incrementReviewStreak(questionId: number): number {
  const all = getReviewStreaks();
  const next = (all[String(questionId)] ?? 0) + 1;
  all[String(questionId)] = next;
  localStorage.setItem(REVIEW_STREAKS_KEY, JSON.stringify(all));
  return next;
}

export function resetReviewStreak(questionId: number): void {
  const all = getReviewStreaks();
  all[String(questionId)] = 0;
  localStorage.setItem(REVIEW_STREAKS_KEY, JSON.stringify(all));
}

export function clearReviewStreak(questionId: number): void {
  const all = getReviewStreaks();
  delete all[String(questionId)];
  localStorage.setItem(REVIEW_STREAKS_KEY, JSON.stringify(all));
}

// ── 日別学習履歴 ───────────────────────────────────

const DAILY_KEY = "toeic-daily-history";

export interface DailyRecord {
  date: string; // YYYY-MM-DD
  answered: number;
  correct: number;
  wrong: number;
}

type DailyMap = Record<string, DailyRecord>;

export function getDailyHistory(): DailyMap {
  if (typeof window === "undefined") return {};
  const raw = localStorage.getItem(DAILY_KEY);
  if (!raw) return {};
  return JSON.parse(raw) as DailyMap;
}

export function getTodayRecord(): DailyRecord {
  const today = getTodayStr();
  const all = getDailyHistory();
  return all[today] ?? { date: today, answered: 0, correct: 0, wrong: 0 };
}

export function getStudyStreak(): number {
  const all = getDailyHistory();
  const today = getTodayStr();
  if (!all[today] || all[today].answered === 0) return 0;
  let streak = 0;
  const d = new Date();
  while (true) {
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    if (all[key] && all[key].answered > 0) {
      streak++;
      d.setDate(d.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

export interface WeeklySummary {
  answered: number;
  correct: number;
  wrong: number;
}

export function getLast7DaysSummary(): WeeklySummary {
  const all = getDailyHistory();
  const summary: WeeklySummary = { answered: 0, correct: 0, wrong: 0 };
  const d = new Date();
  for (let i = 0; i < 7; i++) {
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const rec = all[key];
    if (rec) {
      summary.answered += rec.answered;
      summary.correct += rec.correct;
      summary.wrong += rec.wrong;
    }
    d.setDate(d.getDate() - 1);
  }
  return summary;
}

export function recordDailyAnswer(correct: boolean): void {
  const today = getTodayStr();
  const all = getDailyHistory();
  const rec = all[today] ?? { date: today, answered: 0, correct: 0, wrong: 0 };
  rec.answered += 1;
  if (correct) {
    rec.correct += 1;
  } else {
    rec.wrong += 1;
  }
  all[today] = rec;
  localStorage.setItem(DAILY_KEY, JSON.stringify(all));
}

// ── リセット ──────────────────────────────────────

export function clearAllData(): void {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(SETTINGS_KEY);
  localStorage.removeItem(HISTORY_KEY);
  localStorage.removeItem(DAILY_KEY);
  localStorage.removeItem(REVIEW_STREAKS_KEY);
}

// ── エクスポート / インポート ──────────────────────

const BACKUP_KEYS = [
  STORAGE_KEY,
  SETTINGS_KEY,
  HISTORY_KEY,
  DAILY_KEY,
  REVIEW_STREAKS_KEY,
] as const;

export function exportAllData(): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const key of BACKUP_KEYS) {
    const raw = localStorage.getItem(key);
    result[key] = raw ? JSON.parse(raw) : null;
  }
  return result;
}

export function importAllData(data: Record<string, unknown>): void {
  for (const key of BACKUP_KEYS) {
    if (data[key] !== undefined && data[key] !== null) {
      localStorage.setItem(key, JSON.stringify(data[key]));
    } else {
      localStorage.removeItem(key);
    }
  }
}
