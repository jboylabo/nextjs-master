import Link from "next/link";

export default function ShopIndexPage() {
  return (
    <div className="section-stack">
      <section>
        <p className="eyebrow">Catch-all entry</p>
        <h1>ショップのカテゴリ例</h1>
        <p className="hero-copy">
          <code>shop/[...slug]</code> は <code>/shop</code>{" "}
          自体には一致しません。そのため、この
          <code>shop/page.tsx</code> を入口として置いています。
        </p>
      </section>
      <div className="link-card-grid">
        <Link className="link-card" href="/shop/clothes">
          <span className="badge">1 segment</span>
          <strong>/shop/clothes</strong>
          <span>slug は ["clothes"] になります。</span>
        </Link>
        <Link className="link-card" href="/shop/clothes/tops">
          <span className="badge">2 segments</span>
          <strong>/shop/clothes/tops</strong>
          <span>slug は ["clothes", "tops"] になります。</span>
        </Link>
        <Link className="link-card" href="/shop/clothes/tops/t-shirts">
          <span className="badge">3 segments</span>
          <strong>/shop/clothes/tops/t-shirts</strong>
          <span>深い階層も同じ page.tsx で処理できます。</span>
        </Link>
      </div>
    </div>
  );
}
