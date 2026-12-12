import { useState, useEffect, useCallback } from "react";

// URLの # 以降で画面を切り替える。
//   #/            用語一覧
//   #/term/<id>   用語の詳細
//   #/quiz        クイズ
// ブラウザの「戻る」が効き、用語ごとのURLを共有できる。
function parse(hash) {
  const path = (hash || "").replace(/^#\/?/, "");
  const [head, ...rest] = path.split("/");
  if (head === "term" && rest[0]) {
    return { name: "term", id: decodeURIComponent(rest[0]) };
  }
  if (head === "quiz") {
    return { name: "quiz" };
  }
  return { name: "home" };
}

export default function useHashRoute() {
  const [route, setRoute] = useState(() => parse(window.location.hash));

  useEffect(() => {
    const onChange = () => setRoute(parse(window.location.hash));
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);

  const navigate = useCallback((to) => {
    window.location.hash = to;
  }, []);

  return [route, navigate];
}
