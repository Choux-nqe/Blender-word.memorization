import React from "react";
import "./StageMap.css";

// 制作工程を順番に並べた帯。工程を押すと、その工程の用語だけに絞り込む。
export default function StageMap({ stages, counts, activeStage, onSelect }) {
  return (
    <nav className="stage-map" aria-label="制作工程">
      <ol className="stage-list">
        {stages.map((s, i) => {
          const c = counts[s.id] || { total: 0, learned: 0 };
          const pct = c.total ? Math.round((c.learned / c.total) * 100) : 0;
          const active = activeStage === s.id;
          return (
            <li key={s.id} className="stage-item">
              <button
                type="button"
                className={`stage-step stage-${s.id} ${active ? "active" : ""}`}
                aria-pressed={active}
                onClick={() => onSelect(active ? "all" : s.id)}
              >
                <span className="stage-num">{i + 1}</span>
                <span className="stage-label">{s.label}</span>
                <span className="stage-desc">{s.desc}</span>
                <span className="stage-progress">
                  <span className="stage-bar">
                    <span className="stage-bar-fill" style={{ width: `${pct}%` }} />
                  </span>
                  <span className="stage-count">
                    {c.learned}/{c.total}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
