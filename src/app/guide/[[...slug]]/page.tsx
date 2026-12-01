import Link from "next/link";
import { Suspense } from "react";

function withUniqueKeys(segments: string[]) {
  const counts = new Map<string, number>();

  return segments.map((segment) => {
    const count = counts.get(segment) ?? 0;
    counts.set(segment, count + 1);

    return {
      key: count === 0 ? segment : `${segment}-${count + 1}`,
      segment,
    };
  });
}

function GuideParameters({ segments }: { segments: string[] }) {
  return (
    <div className="content-card">
      <h2>現在のセグメント</h2>
      {segments.length > 0 ? (
        <ul className="path-list">
          {withUniqueKeys(segments).map(({ key, segment }) => (
            <li key={key}>{segment}</li>
          ))}
        </ul>
      ) : (
        <p className="prose">
          セグメントはありません。optional catch-all では params.slug は
          undefined です。
        </p>
      )}
    </div>
  );
}

export default function GuidePage({ params }: PageProps<"/guide/[[...slug]]">) {
  return (
    <div className="section-stack">
      <section>
        <p className="eyebrow">Optional catch-all route</p>
        <h1>[[...slug]] の例</h1>
        <p className="hero-copy">
          この1つのファイルが <code>/guide</code> と、それ以下の任意の深さの URL
          に一致します。
        </p>
      </section>
      <div className="link-card-grid">
        <Link className="link-card" href="/guide">
          <span className="badge">no params</span>
          <strong>/guide</strong>
          <span>パラメータなしでも一致します。</span>
        </Link>
        <Link className="link-card" href="/guide/routing">
          <span className="badge">1 segment</span>
          <strong>/guide/routing</strong>
          <span>1セグメントの例です。</span>
        </Link>
        <Link className="link-card" href="/guide/routing/modal">
          <span className="badge">2 segments</span>
          <strong>/guide/routing/modal</strong>
          <span>複数セグメントの例です。</span>
        </Link>
      </div>
      <Suspense
        fallback={
          <div className="skeleton">URL パラメータを読み込んでいます…</div>
        }
      >
        {params.then(({ slug }) => (
          <GuideParameters segments={slug ?? []} />
        ))}
      </Suspense>
    </div>
  );
}
