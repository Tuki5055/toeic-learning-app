"use client";

import { useRef, useState, useEffect } from "react";
import {
  clearAllData,
  exportAllData,
  importAllData,
  getTargetLevel,
  setTargetLevel,
  type TargetLevel,
} from "@/lib/storage";

const LEVELS: TargetLevel[] = [450, 600, 700, 800];

export default function SettingsPage() {
  const [message, setMessage] = useState("");
  const [targetLevel, setTargetLevelState] = useState<TargetLevel>(600);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setTargetLevelState(getTargetLevel());
  }, []);

  const handleLevelChange = (level: TargetLevel) => {
    setTargetLevel(level);
    setTargetLevelState(level);
    setMessage(`目標レベルを ${level} に設定しました。`);
    setTimeout(() => setMessage(""), 2000);
  };

  const handleReset = () => {
    if (window.confirm("本当にすべてのデータをリセットしますか?")) {
      clearAllData();
      setTargetLevelState(600);
      setMessage("データをリセットしました。");
    }
  };

  const handleExport = () => {
    const data = exportAllData();
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const today = new Date().toISOString().slice(0, 10);
    const a = document.createElement("a");
    a.href = url;
    a.download = `toeic-app-backup-${today}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMessage("エクスポートしました。");
    setTimeout(() => setMessage(""), 2000);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target?.result as string);
        if (!window.confirm("現在のデータを上書きしてインポートしますか?")) return;
        importAllData(data);
        setMessage("インポートしました。ページをリロードします。");
        setTimeout(() => window.location.reload(), 1000);
      } catch {
        setMessage("ファイルの読み込みに失敗しました。");
        setTimeout(() => setMessage(""), 3000);
      }
    };
    reader.readAsText(file);
    // reset so same file can be re-selected
    e.target.value = "";
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">設定</h1>

      <div className="rounded-lg border border-gray-200 bg-white p-6 space-y-4">
        <h2 className="font-semibold text-gray-800">目標レベル</h2>
        <p className="text-sm text-gray-500">
          設定したレベル以下の問題が出題されます。
        </p>
        <div className="flex gap-2">
          {LEVELS.map((lv) => (
            <button
              key={lv}
              onClick={() => handleLevelChange(lv)}
              className={`px-4 py-2 rounded-lg border font-semibold text-sm transition-colors ${
                targetLevel === lv
                  ? "bg-blue-600 text-white border-blue-600"
                  : "border-gray-300 text-gray-700 hover:bg-gray-50"
              }`}
            >
              {lv}
            </button>
          ))}
        </div>
        {message && (
          <p className="text-sm text-green-600 font-medium">{message}</p>
        )}
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-6 space-y-4">
        <h2 className="font-semibold text-gray-800">バックアップ</h2>
        <p className="text-sm text-gray-600">
          学習データをJSONファイルにエクスポート・インポートできます。
        </p>
        <div className="flex gap-3 flex-wrap">
          <button
            onClick={handleExport}
            className="rounded-lg bg-blue-600 px-6 py-2 text-white font-semibold hover:bg-blue-700 transition-colors"
          >
            エクスポート
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="rounded-lg border border-gray-300 px-6 py-2 text-gray-700 font-semibold hover:bg-gray-50 transition-colors"
          >
            インポート
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={handleImport}
          />
        </div>
        {message && (
          <p className="text-sm text-green-600 font-medium">{message}</p>
        )}
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-6 space-y-4">
        <h2 className="font-semibold text-gray-800">データリセット</h2>
        <p className="text-sm text-gray-600">
          学習データ(今日の成績・復習リスト・回答履歴)をすべて削除します。
        </p>
        <button
          onClick={handleReset}
          className="rounded-lg bg-red-600 px-6 py-2 text-white font-semibold hover:bg-red-700 transition-colors"
        >
          データをリセット
        </button>
      </div>
    </div>
  );
}
