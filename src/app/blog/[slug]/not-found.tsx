import Link from "next/link";

export default function BlogPostNotFound() {
  return (
    <div className="not-found-panel">
      <span className="badge">blog/[slug]/not-found.tsx</span>
      <h1>記事が見つかりません</h1>
      <p>
        指定された slug の記事はありません。このページは <code>notFound()</code>{" "}
        が<code>src/app/blog/[slug]</code>{" "}
        セグメント内で呼ばれた時に表示されます。
      </p>
      <Link className="primary-button" href="/blog">
        記事一覧へ戻る
      </Link>
    </div>
  );
}
