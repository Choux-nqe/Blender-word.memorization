import React from "react";
import "./TermDetail.css";

export default function TermDetail({
  term,
  stage,
  stageNumber,
  isLearned,
  onToggleLearned,
  onBack,
  onOpen,
  prevTerm,
  nextTerm,
  idByName,
}) {
  return (
    <article className="detail">
      <button type="button" className="back-btn" onClick={onBack}>
        ← 一覧へ戻る
      </button>

      <div className="detail-head">
        <div className="detail-titles">
          <h2 className="detail-title">{term.term_ja}</h2>
          {term.term_en && <span className="detail-en">{term.term_en}</span>}
        </div>
        <span className={`chip chip-${term.stage}`}>
          工程{stageNumber} {stage ? stage.label : ""}
        </span>
      </div>

      <p className="detail-definition">{term.short_definition}</p>

      <Section label="なぜ重要か" tone="why">
        {term.why_important}
      </Section>

      <Section label="思想的な意味づけ" tone="philo">
        {term.philosophical_meaning}
      </Section>

      {term.concrete_examples?.length > 0 && (
        <div className="section">
          <h3 className="section-label">Blender上での具体例</h3>
          <ul className="list list-good">
            {term.concrete_examples.map((ex, i) => (
              <li key={i}>{ex}</li>
            ))}
          </ul>
        </div>
      )}

      {term.common_mistakes?.length > 0 && (
        <div className="section section-mistakes">
          <h3 className="section-label">初心者がやりがちな勘違い</h3>
          <ul className="list list-bad">
            {term.common_mistakes.map((m, i) => (
              <li key={i}>{m}</li>
            ))}
          </ul>
        </div>
      )}

      {term.one_line_mission && (
        <div className="mission">
          <span className="mission-label">一行ミッション</span>
          <p className="mission-text">{term.one_line_mission}</p>
        </div>
      )}

      <button
        type="button"
        className={`learned-btn ${isLearned ? "is-learned" : ""}`}
        aria-pressed={isLearned}
        onClick={onToggleLearned}
      >
        {isLearned ? "✓ 学習済み（押すと取り消す）" : "この用語を学習済みにする"}
      </button>

      {term.related_terms?.length > 0 && (
        <div className="section">
          <h3 className="section-label">関連用語</h3>
          <div className="related-wrap">
            {term.related_terms.map((name) => {
              const id = idByName[name];
              return id ? (
                <button
                  type="button"
                  key={name}
                  className="related-chip clickable"
                  onClick={() => onOpen(id)}
                >
                  {name}
                </button>
              ) : (
                <span key={name} className="related-chip">
                  {name}
                </span>
              );
            })}
          </div>
        </div>
      )}

      <div className="pager">
        {prevTerm ? (
          <button type="button" className="pager-btn" onClick={() => onOpen(prevTerm.id)}>
            <span className="pager-dir">← 前の用語</span>
            <span className="pager-name">{prevTerm.term_ja}</span>
          </button>
        ) : (
          <span />
        )}
        {nextTerm ? (
          <button
            type="button"
            className="pager-btn pager-next"
            onClick={() => onOpen(nextTerm.id)}
          >
            <span className="pager-dir">次の用語 →</span>
            <span className="pager-name">{nextTerm.term_ja}</span>
          </button>
        ) : (
          <span />
        )}
      </div>
    </article>
  );
}

function Section({ label, tone, children }) {
  return (
    <div className={`section section-${tone}`}>
      <h3 className="section-label">{label}</h3>
      <p className="section-body">{children}</p>
    </div>
  );
}
