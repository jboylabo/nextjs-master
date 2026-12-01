"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function BlogError({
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
      <span className="badge">blog/error.tsx</span>
      <h1>ブログでエラーが発生しました</h1>
      <p>
        このエラーページはブログセグメント専用です。ルートの error.tsx
        より近い位置にあるため、 blog 以下のエラーはこちらが捕捉します。
      </p>
      <div className="error-actions">
        <button
          type="button"
          className="primary-button"
          onClick={() => retry()}
        >
          再試行する
        </button>
        <Link className="secondary-button" href="/blog">
          ブログ一覧へ
        </Link>
      </div>
    </div>
  );
}
