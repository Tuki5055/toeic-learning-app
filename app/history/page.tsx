"use client";

import { useEffect, useState } from "react";
import { getDailyHistory, type DailyRecord } from "@/lib/storage";

export default function HistoryPage() {
  const [records, setRecords] = useState<DailyRecord[]>([]);

  useEffect(() => {
    const all = getDailyHistory();
    const sorted = Object.values(all).sort((a, b) =>
      b.date.localeCompare(a.date)
    );
    setRecords(sorted);
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">学習履歴</h1>

      {records.length === 0 ? (
        <p className="text-gray-500">まだ学習履歴がありません。</p>
      ) : (
        <div className="space-y-3">
          {records.map((r) => {
            const rate = r.answered > 0
              ? Math.round((r.correct / r.answered) * 100)
              : null;
            return (
              <div
                key={r.date}
                className="rounded-lg border border-gray-200 bg-white px-4 py-3"
              >
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-semibold text-gray-800">{r.date}</p>
                  <span className={`text-sm font-bold ${rate === null ? "text-gray-400" : rate >= 80 ? "text-green-600" : rate >= 60 ? "text-blue-600" : "text-red-500"}`}>
                    {rate !== null ? `${rate}%` : "—"}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div>
                    <p className="text-lg font-bold text-gray-700">{r.answered}</p>
                    <p className="text-xs text-gray-400">回答</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold text-green-600">{r.correct}</p>
                    <p className="text-xs text-gray-400">正解</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold text-red-400">{r.wrong}</p>
                    <p className="text-xs text-gray-400">誤答</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
