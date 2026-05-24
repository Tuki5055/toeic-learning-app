"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getProgress, getAllHistory, getTodayRecord, getStudyStreak, getLast7DaysSummary, type UserProgress, type DailyRecord, type WeeklySummary } from "@/lib/storage";
import { questions, CATEGORY_LABELS, type Category } from "@/data/questions";

type CategoryStat = {
  category: Category;
  answered: number;
  correct: number;
  rate: number | null;
  label: string;
  badge: "未学習" | "データ不足" | "得意" | "普通" | "苦手";
  badgeColor: string;
};

function buildCategoryStats(): CategoryStat[] {
  const history = getAllHistory();

  return (Object.keys(CATEGORY_LABELS) as Category[]).map((category) => {
    const ids = questions.filter((q) => q.category === category).map((q) => q.id);
    let answered = 0;
    let correct = 0;
    for (const id of ids) {
      const h = history[id];
      if (h) {
        answered += h.answeredCount;
        correct += h.correctCount;
      }
    }
    const rate = answered > 0 ? Math.round((correct / answered) * 100) : null;

    let badge: CategoryStat["badge"];
    let badgeColor: string;
    if (answered === 0) {
      badge = "未学習"; badgeColor = "bg-gray-100 text-gray-500";
    } else if (answered <= 2) {
      badge = "データ不足"; badgeColor = "bg-yellow-100 text-yellow-700";
    } else if (rate! >= 80) {
      badge = "得意"; badgeColor = "bg-green-100 text-green-700";
    } else if (rate! >= 60) {
      badge = "普通"; badgeColor = "bg-blue-100 text-blue-700";
    } else {
      badge = "苦手"; badgeColor = "bg-red-100 text-red-700";
    }

    return { category, answered, correct, rate, label: CATEGORY_LABELS[category], badge, badgeColor };
  });
}

export default function Home() {
  const [progress, setProgress] = useState<UserProgress | null>(null);
  const [today, setToday] = useState<DailyRecord | null>(null);
  const [streak, setStreak] = useState(0);
  const [weekly, setWeekly] = useState<WeeklySummary | null>(null);
  const [stats, setStats] = useState<CategoryStat[]>([]);

  useEffect(() => {
    setProgress(getProgress());
    setToday(getTodayRecord());
    setStreak(getStudyStreak());
    setWeekly(getLast7DaysSummary());
    setStats(buildCategoryStats());
  }, []);

  return (
    <div className="flex flex-col items-center gap-8 pt-8">
      <h1 className="text-3xl font-bold">TOEIC Part5 トレーニング</h1>

      {today && (
        <div className="w-full max-w-sm rounded-lg border border-gray-200 bg-white p-6 space-y-3">
          <p className="text-sm font-semibold text-gray-700 text-center">今日の学習状況</p>
          <div className="grid grid-cols-2 gap-3 text-center">
            <div>
              <p className="text-2xl font-bold text-gray-800">{today.answered}</p>
              <p className="text-xs text-gray-500">回答数</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-green-600">{today.correct}</p>
              <p className="text-xs text-gray-500">正解数</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-red-500">{today.wrong}</p>
              <p className="text-xs text-gray-500">誤答数</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-blue-600">
                {today.answered > 0 ? Math.round((today.correct / today.answered) * 100) : "—"}
                {today.answered > 0 && <span className="text-base font-normal">%</span>}
              </p>
              <p className="text-xs text-gray-500">正答率</p>
            </div>
          </div>
          {progress && (
            <p className="text-xs text-center text-gray-400">
              復習リスト: {progress.reviewList.length} 件
            </p>
          )}
        </div>
      )}

      <Link
        href="/study"
        className="rounded-lg bg-blue-600 px-8 py-3 text-lg font-semibold text-white hover:bg-blue-700 transition-colors"
      >
        今日の学習を開始
      </Link>

      {weekly && (
        <div className="w-full max-w-sm rounded-lg border border-gray-200 bg-white p-6 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-gray-700">過去7日間</p>
            <span className="text-sm font-bold text-orange-500">
              🔥 {streak}日連続
            </span>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div>
              <p className="text-xl font-bold text-gray-800">{weekly.answered}</p>
              <p className="text-xs text-gray-500">回答数</p>
            </div>
            <div>
              <p className="text-xl font-bold text-green-600">{weekly.correct}</p>
              <p className="text-xs text-gray-500">正解数</p>
            </div>
            <div>
              <p className="text-xl font-bold text-blue-600">
                {weekly.answered > 0
                  ? `${Math.round((weekly.correct / weekly.answered) * 100)}%`
                  : "—"}
              </p>
              <p className="text-xs text-gray-500">正答率</p>
            </div>
          </div>
        </div>
      )}

      {stats.length > 0 && (
        <div className="w-full max-w-sm space-y-3">
          <h2 className="text-sm font-semibold text-gray-700">カテゴリ別成績</h2>
          {stats.map((s) => (
            <div
              key={s.category}
              className="flex items-center justify-between rounded-lg border border-gray-200 bg-white px-4 py-3"
            >
              <div>
                <p className="text-sm font-medium text-gray-800">{s.label}</p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {s.answered === 0
                    ? "未回答"
                    : `${s.correct} / ${s.answered} 回正解（${s.rate}%）`}
                </p>
              </div>
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${s.badgeColor}`}>
                {s.badge}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
