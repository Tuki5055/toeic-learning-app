"use client";

import { useState, useEffect } from "react";
import {
  questions,
  CATEGORY_LABELS,
  type Category,
  type Question,
} from "@/data/questions";
import {
  getProgress,
  removeFromReviewList,
  getAllHistory,
  getReviewStreaks,
  incrementReviewStreak,
  resetReviewStreak,
  clearReviewStreak,
  type QuestionHistory,
} from "@/lib/storage";

const ALL_CATEGORIES = Object.keys(CATEGORY_LABELS) as Category[];
const CLEAR_THRESHOLD = 2;

export default function ReviewPage() {
  const [reviewIds, setReviewIds] = useState<number[]>([]);
  const [filterCategory, setFilterCategory] = useState<Category | "all">("all");
  const [activeQuestion, setActiveQuestion] = useState<Question | null>(null);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [history, setHistory] = useState<Record<number, QuestionHistory>>({});
  const [streaks, setStreaks] = useState<Record<string, number>>({});
  // 再挑戦後の結果表示用
  const [lastResult, setLastResult] = useState<{ correct: boolean; newStreak: number } | null>(null);

  useEffect(() => {
    setReviewIds(getProgress().reviewList);
    setHistory(getAllHistory());
    setStreaks(getReviewStreaks());
  }, []);

  const reviewQuestions = questions.filter((q) => reviewIds.includes(q.id));
  const filteredQuestions =
    filterCategory === "all"
      ? reviewQuestions
      : reviewQuestions.filter((q) => q.category === filterCategory);

  const handleRetry = (q: Question) => {
    setActiveQuestion(q);
    setSelectedOption(null);
    setLastResult(null);
  };

  const handleSelect = (label: string) => {
    if (selectedOption || !activeQuestion) return;
    setSelectedOption(label);
    const correct = label === activeQuestion.answer;

    if (correct) {
      const newStreak = incrementReviewStreak(activeQuestion.id);
      setLastResult({ correct: true, newStreak });
      if (newStreak >= CLEAR_THRESHOLD) {
        removeFromReviewList(activeQuestion.id);
        clearReviewStreak(activeQuestion.id);
        setReviewIds((prev) => prev.filter((id) => id !== activeQuestion.id));
      }
      setStreaks(getReviewStreaks());
    } else {
      resetReviewStreak(activeQuestion.id);
      setLastResult({ correct: false, newStreak: 0 });
      setStreaks(getReviewStreaks());
    }
  };

  const handleBack = () => {
    setHistory(getAllHistory());
    setActiveQuestion(null);
    setSelectedOption(null);
    setLastResult(null);
  };

  // ── 再挑戦画面 ─────────────────────────────────────
  if (activeQuestion) {
    const q = activeQuestion;
    const isCorrect = selectedOption === q.answer;
    const cleared = isCorrect && lastResult && lastResult.newStreak >= CLEAR_THRESHOLD;

    return (
      <div className="space-y-6">
        <button onClick={handleBack} className="text-sm text-blue-600 hover:underline">
          &larr; 復習リストに戻る
        </button>
        <div className="rounded-lg border border-gray-200 bg-white p-6 space-y-4">
          <div className="flex items-center gap-2">
            <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
              {CATEGORY_LABELS[q.category]}
            </span>
            <span className="text-xs text-gray-400">Lv.{q.level}</span>
          </div>
          <p className="text-lg leading-relaxed">{q.sentence}</p>

          <div className="grid gap-2">
            {q.options.map((opt) => {
              let btnClass = "w-full text-left px-4 py-3 rounded-lg border transition-colors ";
              if (!selectedOption) {
                btnClass += "border-gray-200 hover:bg-gray-50";
              } else if (opt.label === q.answer) {
                btnClass += "border-green-500 bg-green-50 text-green-800";
              } else if (opt.label === selectedOption) {
                btnClass += "border-red-500 bg-red-50 text-red-800";
              } else {
                btnClass += "border-gray-200 opacity-50";
              }
              return (
                <button key={opt.label} onClick={() => handleSelect(opt.label)} className={btnClass} disabled={!!selectedOption}>
                  <span className="font-semibold mr-2">{opt.label}.</span>
                  {opt.text}
                </button>
              );
            })}
          </div>

          {selectedOption && lastResult && (
            <div className="space-y-3 border-t border-gray-200 pt-4">
              <p className={`font-semibold ${isCorrect ? "text-green-600" : "text-red-600"}`}>
                {cleared
                  ? "2回連続正解！復習リストから削除しました。"
                  : isCorrect
                  ? `正解！（連続正解 ${lastResult.newStreak} / ${CLEAR_THRESHOLD} 回）`
                  : `不正解 (正解: ${q.answer})　連続正解リセット`}
              </p>
              <p className="text-sm text-gray-700">{q.explanation}</p>
              <p className="text-sm text-gray-500">訳: {q.translation}</p>
              <button onClick={handleBack} className="rounded-lg bg-blue-600 px-6 py-2 text-white font-semibold hover:bg-blue-700 transition-colors">
                復習リストに戻る
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ── 復習リスト画面 ─────────────────────────────────
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">復習リスト</h1>
      {reviewQuestions.length === 0 ? (
        <p className="text-gray-500">復習する問題はありません。</p>
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setFilterCategory("all")}
              className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${filterCategory === "all" ? "bg-blue-600 text-white border-blue-600" : "border-gray-300 text-gray-700 hover:bg-gray-50"}`}
            >
              すべて（{reviewQuestions.length}）
            </button>
            {ALL_CATEGORIES.filter((cat) => reviewQuestions.some((q) => q.category === cat)).map((cat) => {
              const count = reviewQuestions.filter((q) => q.category === cat).length;
              return (
                <button
                  key={cat}
                  onClick={() => setFilterCategory(cat)}
                  className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${filterCategory === cat ? "bg-blue-600 text-white border-blue-600" : "border-gray-300 text-gray-700 hover:bg-gray-50"}`}
                >
                  {CATEGORY_LABELS[cat]}（{count}）
                </button>
              );
            })}
          </div>

          {filteredQuestions.length === 0 ? (
            <p className="text-gray-500">このカテゴリの復習問題はありません。</p>
          ) : (
            <div className="space-y-3">
              {filteredQuestions.map((q) => {
                const h = history[q.id];
                const streak = streaks[String(q.id)] ?? 0;
                const remaining = CLEAR_THRESHOLD - streak;
                return (
                  <div key={q.id} className="flex items-center justify-between rounded-lg border border-gray-200 bg-white px-4 py-3 gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">
                          {CATEGORY_LABELS[q.category]}
                        </span>
                        {h && (
                          <span className="text-xs text-gray-400">
                            正解 {h.correctCount} / {h.answeredCount} 回
                          </span>
                        )}
                      </div>
                      <p className="text-sm truncate">{q.sentence}</p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        連続正解 {streak} / {CLEAR_THRESHOLD}　あと{remaining}回
                      </p>
                    </div>
                    <button
                      onClick={() => handleRetry(q)}
                      className="shrink-0 rounded bg-blue-600 px-4 py-1 text-sm text-white hover:bg-blue-700 transition-colors"
                    >
                      再挑戦
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
