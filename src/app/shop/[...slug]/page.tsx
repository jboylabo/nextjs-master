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

function PathDetails({ segments }: { segments: string[] }) {
  return (
    <div className="content-card">
      <h2>受け取ったパラメータ</h2>
      <ul className="path-list">
        {withUniqueKeys(segments).map(({ key, segment }) => (
          <li key={key}>{segment}</li>
        ))}
      </ul>
      <p className="prose">
        <code>params.slug</code> は <code>{JSON.stringify(segments)}</code>{" "}
        です。
      </p>
    </div>
  );
}

export default function ShopCatchAllPage({
  params,
}: PageProps<"/shop/[...slug]">) {
  return (
    <div className="section-stack">
      <section>
        <nav className="breadcrumbs" aria-label="パンくずリスト">
          <Link href="/shop">ショップ</Link>
          <span>/</span>
          <span>キャッチオール</span>
        </nav>
        <p className="eyebrow">Catch-all route</p>
        <h1>[...slug] の例</h1>
        <p className="hero-copy">
          このページは <code>src/app/shop/[...slug]/page.tsx</code>{" "}
          です。複数セグメントを1つの配列として受け取ります。
        </p>
      </section>
      <Suspense
        fallback={
          <div className="skeleton">URL パラメータを読み込んでいます…</div>
        }
      >
        {params.then(({ slug }) => (
          <PathDetails segments={slug} />
        ))}
      </Suspense>
    </div>
  );
}
