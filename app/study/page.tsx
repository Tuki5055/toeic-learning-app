"use client";

import { useState } from "react";
import Link from "next/link";
import {
  questions,
  CATEGORY_LABELS,
  type Category,
  type Question,
} from "@/data/questions";
import { recordAnswer, addToReviewList, getTargetLevel, recordQuestionAnswer, recordDailyAnswer, getAllHistory, getProgress } from "@/lib/storage";

const NUM_QUESTIONS = 5;
const ALL_CATEGORIES = Object.keys(CATEGORY_LABELS) as Category[];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function StudyPage() {
  const [selectedCategory, setSelectedCategory] = useState<Category | "all">("all");
  const [quizQuestions, setQuizQuestions] = useState<Question[]>([]);
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);

  const handleStart = () => {
    const targetLevel = getTargetLevel();
    const pool = questions.filter((q) => {
      const levelOk = q.level <= targetLevel;
      const catOk = selectedCategory === "all" || q.category === selectedCategory;
      return levelOk && catOk;
    });

    // 重み付きランダム選出
    // 通常: weight 1、wrongCount が1以上: +wrongCount、復習リストにある: +2
    const history = getAllHistory();
    const reviewList = getProgress().reviewList;
    const weighted = pool.flatMap((q) => {
      const h = history[q.id];
      const wrongBonus = h && h.wrongCount > 0 ? Math.min(h.wrongCount, 5) : 0;
      const reviewBonus = reviewList.includes(q.id) ? 2 : 0;
      const weight = 1 + wrongBonus + reviewBonus;
      return Array(weight).fill(q) as Question[];
    });
    // weighted配列をシャッフルして重複なく5問選ぶ
    const seen = new Set<number>();
    const picked: Question[] = [];
    for (const q of shuffle(weighted)) {
      if (!seen.has(q.id)) {
        seen.add(q.id);
        picked.push(q);
      }
      if (picked.length >= Math.min(NUM_QUESTIONS, pool.length)) break;
    }

    setQuizQuestions(picked);
    setIndex(0);
    setSelectedOption(null);
    setFinished(false);
    setStarted(true);
  };

  if (!started) {
    const targetLevel = getTargetLevel();
    const previewCount = questions.filter((q) => {
      const levelOk = q.level <= targetLevel;
      const catOk = selectedCategory === "all" || q.category === selectedCategory;
      return levelOk && catOk;
    }).length;

    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">学習</h1>
        <div className="rounded-lg border border-gray-200 bg-white p-6 space-y-5">
          <p className="text-sm text-gray-500">
            目標レベル: <span className="font-semibold text-gray-800">{targetLevel}</span>
            （対象 {previewCount} 問）
          </p>
          <div>
            <p className="text-sm font-medium text-gray-700 mb-3">カテゴリを選択</p>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedCategory("all")}
                className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
                  selectedCategory === "all"
                    ? "bg-blue-600 text-white border-blue-600"
                    : "border-gray-300 text-gray-700 hover:bg-gray-50"
                }`}
              >
                すべて
              </button>
              {ALL_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
                    selectedCategory === cat
                      ? "bg-blue-600 text-white border-blue-600"
                      : "border-gray-300 text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  {CATEGORY_LABELS[cat]}
                </button>
              ))}
            </div>
          </div>
          <button
            onClick={handleStart}
            disabled={previewCount === 0}
            className="w-full rounded-lg bg-blue-600 px-6 py-3 text-white font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            開始する（5問）
          </button>
        </div>
      </div>
    );
  }

  if (finished) {
    return (
      <div className="flex flex-col items-center gap-6 pt-12">
        <h1 className="text-2xl font-bold">学習完了!</h1>
        <p className="text-gray-600">お疲れさまでした。</p>
        <div className="flex gap-3">
          <button
            onClick={() => setStarted(false)}
            className="rounded-lg bg-green-600 px-6 py-2 text-white font-semibold hover:bg-green-700 transition-colors"
          >
            もう一度
          </button>
          <Link
            href="/"
            className="rounded-lg bg-blue-600 px-6 py-2 text-white font-semibold hover:bg-blue-700 transition-colors"
          >
            ホームへ戻る
          </Link>
        </div>
      </div>
    );
  }

  const q = quizQuestions[index];
  const isCorrect = selectedOption === q.answer;

  const handleSelect = (label: string) => {
    if (selectedOption) return;
    setSelectedOption(label);
    const correct = label === q.answer;
    recordAnswer(correct);
    recordQuestionAnswer(q.id, correct);
    recordDailyAnswer(correct);
    if (!correct) {
      addToReviewList(q.id);
    }
  };

  const handleNext = () => {
    if (index + 1 >= quizQuestions.length) {
      setFinished(true);
    } else {
      setIndex(index + 1);
      setSelectedOption(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">学習</h1>
          <p className="text-xs text-gray-400 mt-0.5">
            {selectedCategory === "all" ? "すべて" : CATEGORY_LABELS[selectedCategory]}
          </p>
        </div>
        <span className="text-sm text-gray-500">
          {index + 1} / {quizQuestions.length}
        </span>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-6 space-y-4">
        <p className="text-lg leading-relaxed">{q.sentence}</p>

        <div className="grid gap-2">
          {q.options.map((opt) => {
            let btnClass =
              "w-full text-left px-4 py-3 rounded-lg border transition-colors ";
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
              <button
                key={opt.label}
                onClick={() => handleSelect(opt.label)}
                className={btnClass}
                disabled={!!selectedOption}
              >
                <span className="font-semibold mr-2">{opt.label}.</span>
                {opt.text}
              </button>
            );
          })}
        </div>

        {selectedOption && (
          <div className="space-y-3 border-t border-gray-200 pt-4">
            <p className={`font-semibold ${isCorrect ? "text-green-600" : "text-red-600"}`}>
              {isCorrect ? "正解!" : `不正解 (正解: ${q.answer})`}
            </p>
            <p className="text-sm text-gray-700">{q.explanation}</p>
            <p className="text-sm text-gray-500">訳: {q.translation}</p>
            <button
              onClick={handleNext}
              className="rounded-lg bg-blue-600 px-6 py-2 text-white font-semibold hover:bg-blue-700 transition-colors"
            >
              {index + 1 >= quizQuestions.length ? "完了" : "次の問題"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
