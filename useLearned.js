import { useState, useCallback } from "react";

// 「学習済み」にした用語のIDを、このブラウザの中だけに保存する。
// 保存に失敗しても（プライベートウィンドウなど）アプリは動く。
const KEY = "blender-concept-dictionary:learned:v1";

function load() {
  try {
    const raw = window.localStorage.getItem(KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(arr) ? arr : []);
  } catch (e) {
    return new Set();
  }
}

function save(set) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify([...set]));
  } catch (e) {
    // 保存できない環境では、画面を開いている間だけ覚えておく
  }
}

export default function useLearned() {
  const [learned, setLearned] = useState(load);

  const toggle = useCallback((id) => {
    setLearned((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      save(next);
      return next;
    });
  }, []);

  return [learned, toggle];
}
