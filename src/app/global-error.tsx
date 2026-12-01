"use client";

import { useEffect } from "react";

export default function GlobalError({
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
    <html lang="ja">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#f6f3ed",
          color: "#1e293b",
          fontFamily: "sans-serif",
        }}
      >
        <main style={{ maxWidth: 560, padding: 24 }}>
          <p style={{ color: "#0f766e", fontWeight: 800 }}>
            app/global-error.tsx
          </p>
          <h1>アプリケーションエラー</h1>
          <p>
            ルートレイアウトを含む重大なエラーが発生しました。global-error は
            root layout を置き換えるため、 独自に html と body を返します。
          </p>
          <button
            type="button"
            onClick={() => retry()}
            style={{
              border: 0,
              borderRadius: 999,
              padding: "0.75rem 1rem",
              background: "#0f766e",
              color: "white",
              cursor: "pointer",
              fontWeight: 800,
            }}
          >
            再試行する
          </button>
        </main>
      </body>
    </html>
  );
}
