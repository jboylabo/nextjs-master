"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function RootError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="error-panel">
      <span className="badge">app/error.tsx</span>
      <h1>エラーが発生しました</h1>
      <p>
        予期しないレンダリングエラーをルートレベルの Error Boundary
        で捕捉しました。 一時的な問題であれば再試行で復帰できます。
      </p>
      <div className="error-actions">
        <button
          type="button"
          className="primary-button"
          onClick={() => retry()}
        >
          再試行する
        </button>
        <Link className="secondary-button" href="/">
          ホームへ戻る
        </Link>
      </div>
    </div>
  );
}
