import React, { useState, useMemo, useEffect } from "react";
import terms from "./data/terms.json";
import stages from "./data/stages.json";
import StageMap from "./components/StageMap";
import TermDetail from "./components/TermDetail";
import Quiz from "./components/Quiz";
import useLearned from "./hooks/useLearned";
import useHashRoute from "./hooks/useHashRoute";
import "./App.css";

const stageIndex = Object.fromEntries(stages.map((s, i) => [s.id, i]));
const stageById = Object.fromEntries(stages.map((s) => [s.id, s]));
const idByName = Object.fromEntries(
  terms.flatMap((t) => [
    [t.term_ja, t.id],
    [t.term_en, t.id],
  ])
);

function matches(term, q) {
  if (!q) return true;
  const haystack = [
    term.term_ja,
    term.term_en,
    term.short_definition,
    term.why_important,
    stageById[term.stage]?.label,
    ...(term.related_terms || []),
  ]
    .join(" ")
    .toLowerCase();
  return haystack.includes(q);
}

export default function App() {
  const [route, navigate] = useHashRoute();
  const [learned, toggleLearned] = useLearned();
  const [query, setQuery] = useState("");
  const [activeStage, setActiveStage] = useState("all");

  // 画面を切り替えたら先頭から読めるようにする
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [route.name, route.id]);

  const counts = useMemo(() => {
    const c = {};
    stages.forEach((s) => {
      c[s.id] = { total: 0, learned: 0 };
    });
    terms.forEach((t) => {
      c[t.stage].total += 1;
      if (learned.has(t.id)) c[t.stage].learned += 1;
    });
    return c;
  }, [learned]);

  const learnedTotal = terms.filter((t) => learned.has(t.id)).length;

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    return stages
      .filter((s) => activeStage === "all" || s.id === activeStage)
      .map((s) => ({
        stage: s,
        items: terms.filter((t) => t.stage === s.id && matches(t, q)),
      }))
      .filter((g) => g.items.length > 0);
  }, [query, activeStage]);

  const shownCount = groups.reduce((n, g) => n + g.items.length, 0);

  const openTerm = (id) => navigate(`/term/${encodeURIComponent(id)}`);
  const goHome = () => navigate("/");

  let body;

  if (route.name === "term") {
    const i = terms.findIndex((t) => t.id === route.id);
    const term = terms[i];
    body = term ? (
      <TermDetail
        term={term}
        stage={stageById[term.stage]}
        stageNumber={stageIndex[term.stage] + 1}
        isLearned={learned.has(term.id)}
        onToggleLearned={() => toggleLearned(term.id)}
        onBack={goHome}
        onOpen={openTerm}
        prevTerm={terms[i - 1]}
        nextTerm={terms[i + 1]}
        idByName={idByName}
      />
    ) : (
      <div className="not-found">
        <p>この用語は見つかりませんでした。</p>
        <button type="button" className="primary-btn" onClick={goHome}>
          一覧へ戻る
        </button>
      </div>
    );
  } else if (route.name === "quiz") {
    body = <Quiz terms={terms} stages={stages} onOpenTerm={openTerm} onExit={goHome} />;
  } else {
    body = (
      <>
        <section className="map-section">
          <div className="map-head">
            <h2 className="map-title">制作工程マップ</h2>
            <p className="map-note">
              一般的な3DCGアニメーション制作の流れの順に用語を並べています。工程を押すと絞り込めます。
            </p>
          </div>
          <StageMap
            stages={stages}
            counts={counts}
            activeStage={activeStage}
            onSelect={setActiveStage}
          />
        </section>

        <div className="controls">
          <input
            type="search"
            className="search-input"
            placeholder="用語・意味・関連語で検索（例：光、キー、node）"
            aria-label="用語を検索"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="status-row">
            <span>
              {shownCount} 語を表示 / 全 {terms.length} 語
              {activeStage !== "all" && (
                <button
                  type="button"
                  className="link-btn clear-btn"
                  onClick={() => setActiveStage("all")}
                >
                  絞り込みを解除
                </button>
              )}
            </span>
            <span className="learned-total">
              学習済み {learnedTotal} / {terms.length}
            </span>
          </div>
        </div>

        {groups.map(({ stage, items }) => (
          <section key={stage.id} className="stage-section">
            <h3 className="stage-heading">
              <span className={`stage-heading-num num-${stage.id}`}>
                {stageIndex[stage.id] + 1}
              </span>
              <span className="stage-heading-label">{stage.label}</span>
              <span className="stage-heading-desc">{stage.desc}</span>
            </h3>
            <div className="term-grid">
              {items.map((t) => (
                <button
                  type="button"
                  key={t.id}
                  className={`term-card ${learned.has(t.id) ? "is-learned" : ""}`}
                  onClick={() => openTerm(t.id)}
                >
                  <span className="term-card-head">
                    <span className="term-card-ja">{t.term_ja}</span>
                    {learned.has(t.id) && <span className="learned-mark">✓ 学習済み</span>}
                  </span>
                  {t.term_en && <span className="term-card-en">{t.term_en}</span>}
                  <span className="term-card-def">{t.short_definition}</span>
                </button>
              ))}
            </div>
          </section>
        ))}

        {shownCount === 0 && <p className="empty">該当する用語がありません。</p>}
      </>
    );
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-inner">
          <div className="brand">
            <h1 className="logo">
              <button type="button" className="logo-btn" onClick={goHome}>
                Blender<span className="logo-accent"> 概念辞典</span>
              </button>
            </h1>
            <p className="tagline">
              アニメーション制作の工程に沿って、操作ではなく概念を言葉で学ぶ
            </p>
          </div>
          <nav className="top-nav" aria-label="メニュー">
            <button
              type="button"
              className={`nav-btn ${route.name !== "quiz" ? "active" : ""}`}
              onClick={goHome}
            >
              辞典
            </button>
            <button
              type="button"
              className={`nav-btn ${route.name === "quiz" ? "active" : ""}`}
              onClick={() => navigate("/quiz")}
            >
              クイズ
            </button>
          </nav>
        </div>
      </header>

      <main className="app-main">{body}</main>

      <footer className="app-footer">
        <p>
          学習用のプロトタイプです。解説文はAI（ChatGPT・Claude）が下書きしたもので、Blender上で確かめながら改訂していきます。
        </p>
      </footer>
    </div>
  );
}
