# 📵 デジタルデトックス

見た時間だけ「浪費しました」と伝えるアプリ。

---

## ローカルで動かす

```bash
npm install
npm run dev
```

ブラウザで http://localhost:5173 を開く。

---

## Vercelにデプロイする手順

### 1. GitHubにpush

```bash
git init
git add .
git commit -m "first commit"
git branch -M main
git remote add origin https://github.com/あなたのユーザー名/digital-detox.git
git push -u origin main
```

### 2. Vercelと連携

1. https://vercel.com にアクセス
2. 「Add New Project」
3. GitHubのリポジトリを選択
4. そのまま「Deploy」

→ `https://digital-detox-xxxx.vercel.app` のようなURLが発行される

### 3. スマホのホーム画面に追加

**iPhoneの場合（Safari）**
1. 発行されたURLをSafariで開く
2. 下の共有ボタン（□↑）をタップ
3. 「ホーム画面に追加」

**Androidの場合（Chrome）**
1. 発行されたURLをChromeで開く
2. 右上メニュー → 「アプリをインストール」または「ホーム画面に追加」

---

## アイコンについて

`public/icon-192.png` と `public/icon-512.png` に
アイコン画像を置くとホーム画面アイコンになります。
（今はプレースホルダーなし。適当な📵画像をPNGで用意してください）
