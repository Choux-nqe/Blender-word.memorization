import React, { useState, useMemo } from "react";
import "./Quiz.css";

const QUESTIONS_PER_ROUND = 5;
const BLANK = "＿＿＿";

function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// 定義文の中に答えの用語そのものが出てくる場合は伏せる
function maskDefinition(term) {
  const words = [term.term_ja, term.term_en, ...(term.quiz_mask || [])]
    .filter(Boolean)
    .sort((a, b) => b.length - a.length);
  let text = term.short_definition;
  words.forEach((w) => {
    text = text.split(w).join(BLANK);
  });
  return text;
}

function buildQuestions(pool, allTerms) {
  const picked = shuffle(pool).slice(0, Math.min(QUESTIONS_PER_ROUND, pool.length));
  return picked.map((term) => {
    // 同じ工程の用語を優先して選択肢にする（紛らわしいものを区別する練習になる）
    const sameStage = shuffle(
      allTerms.filter((t) => t.id !== term.id && t.stage === term.stage)
    );
    const others = shuffle(
      allTerms.filter((t) => t.id !== term.id && t.stage !== term.stage)
    );
    const distractors = [...sameStage, ...others].slice(0, 3);
    return {
      term,
      prompt: maskDefinition(term),
      options: shuffle([term, ...distractors]),
    };
  });
}

export default function Quiz({ terms, stages, onOpenTerm, onExit }) {
  const [scope, setScope] = useState("all");
  const [questions, setQuestions] = useState(null);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState([]); // 各問で選んだ用語のID

  const countByStage = useMemo(() => {
    const m = {};
    terms.forEach((t) => {
      m[t.stage] = (m[t.stage] || 0) + 1;
    });
    return m;
  }, [terms]);

  const start = () => {
    const pool = scope === "all" ? terms : terms.filter((t) => t.stage === scope);
    setQuestions(buildQuestions(pool, terms));
    setIndex(0);
    setAnswers([]);
  };

  const reset = () => {
    setQuestions(null);
    setIndex(0);
    setAnswers([]);
  };

  // ---- 出題範囲を選ぶ画面 ----
  if (!questions) {
    return (
      <section className="quiz">
        <h2 className="quiz-title">用語クイズ</h2>
        <p className="quiz-lead">
          説明文を読んで、当てはまる用語を4つの中から選びます。1回{QUESTIONS_PER_ROUND}問です。
        </p>

        <h3 className="quiz-sub">出題範囲</h3>
        <div className="quiz-scopes">
          <button
            type="button"
            className={`scope-btn ${scope === "all" ? "active" : ""}`}
            aria-pressed={scope === "all"}
            onClick={() => setScope("all")}
          >
            すべての工程
            <span className="scope-count">{terms.length}語</span>
          </button>
          {stages.map((s, i) => (
            <button
              type="button"
              key={s.id}
              className={`scope-btn ${scope === s.id ? "active" : ""}`}
              aria-pressed={scope === s.id}
              onClick={() => setScope(s.id)}
            >
              {i + 1}. {s.label}
              <span className="scope-count">{countByStage[s.id] || 0}語</span>
            </button>
          ))}
        </div>

        <div className="quiz-actions">
          <button type="button" className="primary-btn" onClick={start}>
            クイズを始める
          </button>
          <button type="button" className="ghost-btn" onClick={onExit}>
            辞典に戻る
          </button>
        </div>
      </section>
    );
  }

  // ---- 結果画面 ----
  if (index >= questions.length) {
    const correctCount = questions.filter((q, i) => answers[i] === q.term.id).length;
    return (
      <section className="quiz">
        <h2 className="quiz-title">結果</h2>
        <p className="quiz-score">
          <span className="score-num">{correctCount}</span>
          <span className="score-of"> / {questions.length} 問正解</span>
        </p>

        <ul className="result-list">
          {questions.map((q, i) => {
            const ok = answers[i] === q.term.id;
            return (
              <li key={q.term.id} className={`result-row ${ok ? "ok" : "ng"}`}>
                <span className="result-mark" aria-hidden="true">
                  {ok ? "○" : "×"}
                </span>
                <span className="result-text">
                  <span className="result-term">{q.term.term_ja}</span>
                  <span className="result-label">{ok ? "正解" : "不正解"}</span>
                </span>
                <button
                  type="button"
                  className="link-btn"
                  onClick={() => onOpenTerm(q.term.id)}
                >
                  解説を読む
                </button>
              </li>
            );
          })}
        </ul>

        <div className="quiz-actions">
          <button type="button" className="primary-btn" onClick={start}>
            同じ範囲でもう一度
          </button>
          <button type="button" className="ghost-btn" onClick={reset}>
            出題範囲を選び直す
          </button>
        </div>
      </section>
    );
  }

  // ---- 出題中 ----
  const q = questions[index];
  const chosen = answers[index];
  const answered = chosen !== undefined;
  const isLast = index === questions.length - 1;

  const choose = (id) => {
    if (answered) return;
    setAnswers((prev) => {
      const next = [...prev];
      next[index] = id;
      return next;
    });
  };

  return (
    <section className="quiz">
      <div className="quiz-progress">
        <span>
          {index + 1} / {questions.length} 問目
        </span>
        <button type="button" className="link-btn" onClick={reset}>
          やめる
        </button>
      </div>

      <p className="quiz-question-label">次の説明に当てはまる用語はどれですか。</p>
      <p className="quiz-prompt">{q.prompt}</p>

      <div className="quiz-options">
        {q.options.map((opt) => {
          let state = "";
          if (answered) {
            if (opt.id === q.term.id) state = "correct";
            else if (opt.id === chosen) state = "wrong";
            else state = "dim";
          }
          return (
            <button
              type="button"
              key={opt.id}
              className={`option-btn ${state}`}
              disabled={answered}
              onClick={() => choose(opt.id)}
            >
              <span className="option-name">{opt.term_ja}</span>
              {state === "correct" && <span className="option-tag">正解</span>}
              {state === "wrong" && <span className="option-tag">あなたの回答</span>}
            </button>
          );
        })}
      </div>

      {answered && (
        <div className={`feedback ${chosen === q.term.id ? "ok" : "ng"}`} role="status">
          <p className="feedback-head">
            {chosen === q.term.id ? "正解です。" : `不正解です。正解は「${q.term.term_ja}」。`}
          </p>
          <p className="feedback-body">{q.term.why_important}</p>
          <button
            type="button"
            className="primary-btn"
            onClick={() => setIndex((n) => n + 1)}
          >
            {isLast ? "結果を見る" : "次の問題へ"}
          </button>
        </div>
      )}
    </section>
  );
}
