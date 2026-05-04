import { useState, useEffect, useRef } from "react";

const WASTE_COMMENTS = [
  "この時間で本が読めました",
  "筋トレ{min}回できました",
  "新しい言語の単語を{min}個覚えられました",
  "瞑想{min}分できました",
  "大切な人に電話できました",
  "部屋の掃除ができました",
  "散歩{min}分できました",
  "水を{min}杯飲めました",
  "日記が{min}ページ書けました",
  "この時間で眠れました",
];

const STAT_LABELS = [
  { key: "today", label: "今日の浪費", unit: "分" },
  { key: "week", label: "今週の浪費", unit: "時間" },
  { key: "total", label: "累計浪費", unit: "時間" },
];

const MILESTONES = [
  { minutes: 5, msg: "5分。コーヒーが冷めました。", emoji: "☕" },
  { minutes: 15, msg: "15分。誰かの誕生日を忘れていました。", emoji: "🎂" },
  { minutes: 30, msg: "30分。夕食が作れました。", emoji: "🍳" },
  { minutes: 60, msg: "1時間。人生の0.000114%が過ぎました。", emoji: "⌛" },
  { minutes: 120, msg: "2時間。映画1本分です。良い映画でしたか？", emoji: "🎬" },
  { minutes: 180, msg: "3時間。会社に遅刻できる時間です。", emoji: "🏢" },
];

export default function DigitalDetox() {
  const [isOpen, setIsOpen] = useState(false);
  const [sessionStart, setSessionStart] = useState(null);
  const [sessionSeconds, setSessionSeconds] = useState(0);
  const [todayMinutes, setTodayMinutes] = useState(0);
  const [totalMinutes, setTotalMinutes] = useState(() => {
    try { return parseInt(localStorage.getItem("detox_total") || "0"); } catch { return 0; }
  });
  const [sessions, setSessions] = useState(() => {
    try { return JSON.parse(localStorage.getItem("detox_sessions") || "[]"); } catch { return []; }
  });
  const [shownMilestone, setShownMilestone] = useState(null);
  const [quote, setQuote] = useState(null);
  const [tab, setTab] = useState("main");
  const tickRef = useRef(null);
  const openTimeRef = useRef(null);

  // アプリを開いた瞬間に計測開始
  useEffect(() => {
    openTimeRef.current = Date.now();
    setSessionStart(Date.now());
    setIsOpen(true);

    tickRef.current = setInterval(() => {
      const elapsed = Math.floor((Date.now() - openTimeRef.current) / 1000);
      setSessionSeconds(elapsed);

      // マイルストーンチェック
      const mins = Math.floor(elapsed / 60);
      const milestone = MILESTONES.filter(m => m.minutes <= mins).pop();
      if (milestone && milestone.minutes !== shownMilestone) {
        setShownMilestone(milestone.minutes);
      }
    }, 1000);

    return () => clearInterval(tickRef.current);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("detox_total", totalMinutes.toString());
      localStorage.setItem("detox_sessions", JSON.stringify(sessions));
    } catch {}
  }, [totalMinutes, sessions]);

  const formatSession = (s) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    if (m === 0) return `${sec}秒`;
    return `${m}分${sec}秒`;
  };

  const getWasteComment = (minutes) => {
    const template = WASTE_COMMENTS[Math.floor(Math.random() * WASTE_COMMENTS.length)];
    return template.replace("{min}", Math.max(minutes, 1));
  };

  const currentMins = Math.floor(sessionSeconds / 60);
  const currentMilestone = MILESTONES.filter(m => m.minutes <= currentMins).pop();

  const weekTotal = sessions.slice(0, 20).reduce((sum, s) => sum + s.duration, 0);

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0d0d0d",
      fontFamily: "'Hiragino Sans', 'Noto Sans JP', sans-serif",
      maxWidth: 480,
      margin: "0 auto",
      position: "relative",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@300;400;700;900&family=Playfair+Display:wght@400;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }

        .card {
          background: #1a1a1a; border-radius: 20px; padding: 20px;
          margin: 8px 16px; box-shadow: 0 2px 16px #00000040;
          border: 1px solid #2a2a2a;
        }

        .big-timer {
          font-family: 'Playfair Display', serif;
          font-size: 64px; font-weight: 700;
          color: #f0f0f0; line-height: 1;
          letter-spacing: -2px;
        }

        .waste-badge {
          display: inline-block;
          background: #2a1a1a; border: 1px solid #4a2a2a;
          color: #cc4444; border-radius: 20px;
          padding: 6px 14px; font-size: 12px; font-weight: 700;
        }

        .close-btn {
          width: 100%; padding: 18px; background: #2a2a2a; color: #e0e0e0;
          border: 1px solid #3a3a3a; border-radius: 16px; font-size: 15px; font-weight: 700;
          cursor: pointer; font-family: inherit; transition: all 0.2s;
          letter-spacing: 0.5px;
        }
        .close-btn:active { transform: scale(0.98); background: #333; }

        .milestone-card {
          background: #1e1e1e; color: #e0e0e0; border-radius: 16px;
          border: 1px solid #2e2e2e;
          padding: 16px 20px; margin: 8px 16px;
          animation: fadeIn 0.5s ease;
        }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }

        .stat-row {
          display: flex; justify-content: space-between; align-items: center;
          padding: 12px 0; border-bottom: 1px solid #252525;
        }
        .stat-row:last-child { border-bottom: none; }

        .session-item {
          display: flex; justify-content: space-between; align-items: center;
          padding: 10px 0; border-bottom: 1px solid #222;
          font-size: 13px; color: #666;
        }
        .session-item:last-child { border-bottom: none; }

        .tab-row {
          display: flex; gap: 4px; padding: 0 16px; margin-bottom: 4px;
        }
        .tab-pill {
          padding: 8px 16px; border-radius: 20px; border: none;
          font-family: inherit; font-size: 12px; cursor: pointer;
          transition: all 0.2s;
          background: #1e1e1e; color: #666;
        }
        .tab-pill.active { background: #e0e0e0; color: #111; }

        .ring-container {
          position: relative; width: 160px; height: 160px; margin: 0 auto;
        }
        .ring-svg { width: 160px; height: 160px; transform: rotate(-90deg); }
        .ring-center {
          position: absolute; inset: 0; display: flex;
          flex-direction: column; align-items: center; justify-content: center;
        }
      `}</style>

      {/* ヘッダー */}
      <div style={{
        background: "#111", borderBottom: "1px solid #222",
        padding: "20px 20px 16px",
      }}>
        <div style={{ fontSize: 11, color: "#555", letterSpacing: 2, marginBottom: 4 }}>
          📵 DIGITAL DETOX
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontSize: 18, fontWeight: 900, color: "#e0e0e0" }}>
            デジタルデトックス
          </div>
          <div className="waste-badge">
            計測中 🔴
          </div>
        </div>
      </div>

      {/* タブ */}
      <div style={{ padding: "12px 0 4px", background: "#0d0d0d" }}>
        <div className="tab-row">
          {[{ id: "main", label: "今" }, { id: "stats", label: "記録" }, { id: "advice", label: "反省" }].map(t => (
            <button key={t.id} className={`tab-pill ${tab === t.id ? "active" : ""}`} onClick={() => setTab(t.id)}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* メイン */}
      {tab === "main" && (
        <div style={{ paddingBottom: 32 }}>

          {/* タイマー */}
          <div className="card" style={{ textAlign: "center", padding: "32px 20px" }}>
            <div style={{ fontSize: 12, color: "#555", letterSpacing: 2, marginBottom: 16 }}>
              このアプリを見ている時間
            </div>
            <div className="big-timer">{formatSession(sessionSeconds)}</div>
            <div style={{ marginTop: 16, fontSize: 13, color: "#666", lineHeight: 1.7 }}>
              {sessionSeconds < 10
                ? "起動しました。すでに遅い。"
                : sessionSeconds < 30
                ? "画面から目を離してください。"
                : sessionSeconds < 60
                ? `${getWasteComment(0)}`
                : `${getWasteComment(currentMins)}`}
            </div>
          </div>

          {/* 現在のマイルストーン */}
          {currentMilestone && (
            <div className="milestone-card">
              <div style={{ fontSize: 24, marginBottom: 8 }}>{currentMilestone.emoji}</div>
              <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>{currentMilestone.msg}</div>
              <div style={{ fontSize: 11, color: "#ffffff66" }}>マイルストーン達成（喜ばしくない）</div>
            </div>
          )}

          {/* 今日の累計 */}
          <div className="card">
            <div style={{ fontSize: 12, color: "#555", marginBottom: 12 }}>今日このアプリを見た時間</div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontSize: 28, fontWeight: 900, color: "#cc4444" }}>
                {todayMinutes + currentMins}<span style={{ fontSize: 14, fontWeight: 400, color: "#999" }}>分</span>
              </div>
              <div style={{ fontSize: 12, color: "#999", textAlign: "right", lineHeight: 1.7 }}>
                「デトックス中」<br/>なのにここを見てます
              </div>
            </div>
          </div>

          {/* 閉じるボタン */}
          <div style={{ padding: "8px 16px" }}>
            <button className="close-btn" onClick={() => {
              const mins = Math.floor(sessionSeconds / 60);
              const newSession = {
                duration: sessionSeconds,
                date: new Date().toLocaleDateString("ja-JP"),
                time: new Date().toLocaleTimeString("ja-JP"),
                comment: getWasteComment(mins),
              };
              setSessions(s => [newSession, ...s].slice(0, 50));
              setTodayMinutes(d => d + mins);
              setTotalMinutes(t => t + mins);
              // リセット
              openTimeRef.current = Date.now();
              setSessionSeconds(0);
              setShownMilestone(null);
              setTab("stats");
            }}>
              アプリを閉じる（集計されます）
            </button>
            <div style={{ textAlign: "center", fontSize: 11, color: "#444", marginTop: 8 }}>
              ※ 再度開くと計測再開します
            </div>
          </div>
        </div>
      )}

      {/* 統計 */}
      {tab === "stats" && (
        <div style={{ paddingBottom: 32 }}>
          <div className="card">
            <div style={{ fontSize: 12, color: "#555", marginBottom: 16 }}>浪費サマリー</div>
            <div className="stat-row">
              <span style={{ fontSize: 13, color: "#888" }}>今のセッション</span>
              <span style={{ fontSize: 15, fontWeight: 700, color: "#cc4444" }}>{formatSession(sessionSeconds)}</span>
            </div>
            <div className="stat-row">
              <span style={{ fontSize: 13, color: "#888" }}>今日の合計</span>
              <span style={{ fontSize: 15, fontWeight: 700, color: "#cc4444" }}>{todayMinutes + Math.floor(sessionSeconds / 60)}分</span>
            </div>
            <div className="stat-row">
              <span style={{ fontSize: 13, color: "#888" }}>累計浪費</span>
              <span style={{ fontSize: 15, fontWeight: 700, color: "#e0e0e0" }}>
                {Math.floor((totalMinutes + Math.floor(sessionSeconds / 60)) / 60)}時間{(totalMinutes + Math.floor(sessionSeconds / 60)) % 60}分
              </span>
            </div>
            <div className="stat-row">
              <span style={{ fontSize: 13, color: "#888" }}>セッション数</span>
              <span style={{ fontSize: 15, fontWeight: 700, color: "#e0e0e0" }}>{sessions.length}回</span>
            </div>
          </div>

          <div className="card">
            <div style={{ fontSize: 12, color: "#555", marginBottom: 12 }}>直近のセッション</div>
            {sessions.length === 0 ? (
              <div style={{ color: "#444", fontSize: 13, textAlign: "center", padding: 16 }}>記録なし</div>
            ) : sessions.slice(0, 8).map((s, i) => (
              <div key={i} className="session-item">
                <div>
                  <div style={{ fontWeight: 700, color: "#ccc" }}>{formatSession(s.duration)}</div>
                  <div style={{ fontSize: 11, color: "#bbb" }}>{s.date} {s.time}</div>
                </div>
                <div style={{ fontSize: 11, color: "#999", textAlign: "right", maxWidth: 160, lineHeight: 1.5 }}>
                  {s.comment}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 反省 */}
      {tab === "advice" && (
        <div style={{ paddingBottom: 32 }}>
          <div className="card">
            <div style={{ fontSize: 12, color: "#555", marginBottom: 16 }}>あなたへのメッセージ</div>
            {[
              {
                q: "このアプリ何のためにありますか？",
                a: "デジタルデトックスを支援するためです。見ている時間を記録します。",
              },
              {
                q: "このアプリを見ている時間は？",
                a: "デジタル時間です。つまりデトックスできていません。",
              },
              {
                q: "どうすればいいですか？",
                a: "このアプリを閉じてください。",
              },
              {
                q: "でもまた開きますよね？",
                a: "はい。それも記録します。",
              },
            ].map((item, i) => (
              <div key={i} style={{ marginBottom: 16, paddingBottom: 16, borderBottom: i < 3 ? "1px solid #222" : "none" }}>
                <div style={{ fontSize: 12, color: "#555", marginBottom: 4 }}>Q. {item.q}</div>
                <div style={{ fontSize: 14, color: "#ccc", lineHeight: 1.6 }}>A. {item.a}</div>
              </div>
            ))}
          </div>

          <div className="card" style={{ background: "#111", border: "1px solid #2a2a2a" }}>
            <div style={{ color: "#ffffff99", fontSize: 12, marginBottom: 8 }}>本日の総括</div>
            <div style={{ color: "white", fontSize: 16, fontWeight: 700, lineHeight: 1.7 }}>
              あなたは今日、このアプリを<br/>
              <span style={{ color: "#ffd700", fontSize: 24 }}>{todayMinutes + Math.floor(sessionSeconds / 60)}分</span><br/>
              見ました。<br />
              <span style={{ color: "#ffffff66", fontSize: 13, fontWeight: 400 }}>
                デトックス、できていません。
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
