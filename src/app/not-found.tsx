import Link from "next/link";

export default function NotFound() {
  return (
    <div className="not-found-panel">
      <span className="badge">app/not-found.tsx</span>
      <h1>ページが見つかりません</h1>
      <p>
        URL に一致するルートがないか、ページ側で <code>notFound()</code>{" "}
        が呼ばれました。 存在しない記事の例では、より近い{" "}
        <code>blog/[slug]/not-found.tsx</code> が使われます。
      </p>
      <div className="error-actions">
        <Link className="primary-button" href="/">
          ホームへ戻る
        </Link>
        <Link className="secondary-button" href="/blog">
          ブログを見る
        </Link>
      </div>
    </div>
  );
}
