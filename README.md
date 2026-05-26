# Natsuki TOEIC Trainer

TOEIC Part 5（文法・語彙）の問題を繰り返し練習するための PWA アプリです。

## 機能

- 100 問の Part 5 問題（品詞・時制・前置詞・接続詞・関係詞・語彙）
- 目標レベル設定（450 / 600 / 700 / 800）に合わせた出題
- 間違えた問題は復習リストに追加、2 回連続正解で削除
- 日別学習履歴・連続学習ストリーク・週間サマリー
- 全データ LocalStorage 保存（アカウント不要）
- エクスポート / インポートによるバックアップ
- PWA 対応（iPad / iPhone ホーム画面追加可能）

---

## ローカルで起動する

```bash
cd toeic-app
npm install
npm run dev
```

ブラウザで [http://localhost:3000](http://localhost:3000) を開きます。

---

## ビルド & 本番確認

```bash
npm run build
npm start
```

---

## Vercel へデプロイ

1. [vercel.com](https://vercel.com) にサインイン
2. **Add New Project** → このリポジトリをインポート
3. Framework Preset: **Next.js** のまま Deploy

環境変数・データベースは不要です。

---

## iPad / iPhone のホーム画面に追加（PWA）

1. Safari でアプリの URL を開く
2. 共有ボタン（□↑）をタップ
3. **「ホーム画面に追加」** をタップ → 追加

ホーム画面からアイコンで起動すると、スタンドアロンアプリとして動作します。

---

## データのバックアップと復元

学習データはすべてブラウザの LocalStorage に保存されています。
ブラウザのキャッシュクリアやデバイス変更の前にバックアップを取ってください。

**エクスポート（バックアップ）**
1. アプリの **設定** ページを開く
2. **エクスポート** ボタンをクリック
3. `toeic-app-backup-YYYY-MM-DD.json` がダウンロードされます

**インポート（復元）**
1. 設定ページの **インポート** ボタンをクリック
2. バックアップファイルを選択
3. 確認ダイアログで **OK** → 自動リロード

> **注意**: LocalStorage はブラウザ・デバイスごとに独立しています。
> 別のブラウザやデバイスで使い始める場合は、エクスポートしたファイルをインポートしてください。

---

## 技術スタック

- [Next.js](https://nextjs.org/) 16 (App Router)
- TypeScript
- Tailwind CSS
- LocalStorage（サーバー・DB なし）
