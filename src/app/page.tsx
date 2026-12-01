import Link from "next/link";
import AlertButton from "./component/AlertButton";

const examples = [
  {
    href: "/blog",
    title: "ダイナミックルーティング",
    description:
      "blog/[slug]/page.tsx が URL パラメータを Promise として受け取る例です。",
    tag: "[slug]",
  },
  {
    href: "/shop/clothes/tops",
    title: "キャッチオールルート",
    description:
      "shop/[...slug]/page.tsx が複数セグメントを配列として受け取る例です。",
    tag: "[...slug]",
  },
  {
    href: "/guide/routing/modal",
    title: "オプショナルキャッチオール",
    description: "guide/[[...slug]]/page.tsx は /guide 単体にも一致します。",
    tag: "[[...slug]]",
  },
  {
    href: "/login",
    title: "インターセプトモーダル",
    description:
      "@auth スロットと (.)login で、遷移時はモーダル、直アクセス時はページにします。",
    tag: "@auth + (.)",
  },
  {
    href: "/about",
    title: "ルートグループ",
    description:
      "(info)/about/page.tsx は /about にマッピングされ、グループ名は URL に出ません。",
    tag: "(info)",
  },
  {
    href: "/legacy-blog",
    title: "Proxy リダイレクト",
    description: "src/proxy.ts が /legacy-blog を /blog へリダイレクトします。",
    tag: "proxy.ts",
  },
  {
    href: "/error-demo",
    title: "エラーページ",
    description:
      "Client Component のレンダリングエラーを app/error.tsx で捕捉する例です。",
    tag: "error.tsx",
  },
  {
    href: "/server-actions",
    title: "Server Actions + CRUD",
    description:
      "use server、useActionState、use cache、Drizzle + SQLite を組み合わせた例です。",
    tag: "use server",
  },
];

export default function Home() {
  return (
    <div className="page-stack">
      <section className="hero">
        <div>
          <p className="eyebrow">Next.js 16 App Router</p>
          <h1>ルート規約を、動くコードで確認する</h1>
          <p className="hero-copy">
            ダイナミックセグメント、プライベートフォルダ、Parallel / Intercepted
            Routes、Proxy、 Error Boundary、Not Found
            の配置をこのプロジェクト内で試せます。
          </p>
        </div>
        <aside className="hero-card" aria-label="現在の構成">
          <span>現在の構成</span>
          <code>src/app</code>
          <code>src/proxy.ts</code>
          <code>cacheComponents: true</code>
        </aside>
      </section>

      <section className="section" aria-labelledby="examples-heading">
        <div className="section-heading">
          <p className="eyebrow">Examples</p>
          <h2 id="examples-heading">実装例</h2>
        </div>
        <div className="link-card-grid">
          {examples.map((example) => (
            <Link href={example.href} className="link-card" key={example.href}>
              <span className="badge">{example.tag}</span>
              <strong>{example.title}</strong>
              <span>{example.description}</span>
            </Link>
          ))}
        </div>
      </section>

      <section
        className="content-card prose"
        aria-labelledby="client-component-heading"
      >
        <h2 id="client-component-heading">既存の Client Component</h2>
        <p>
          ルーティング例に置き換えた後も、もともとあったアラートボタンはここで動作確認できます。
        </p>
        <AlertButton message="クリックされました！" />
      </section>

      <section className="section prose" aria-labelledby="docs-heading">
        <p className="eyebrow">Documentation</p>
        <h2 id="docs-heading">日本語ガイド</h2>
        <p>
          詳しい解説は <code>docs/routing-guide.ja.md</code>{" "}
          にあります。特に、プライベートフォルダ
          <code>_folder</code> とモーダルのための Parallel / Intercepting Routes
          は別の概念なので、 混同しやすいポイントとして整理しています。
        </p>
      </section>
    </div>
  );
}
