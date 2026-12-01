export default function AboutPage() {
  return (
    <div className="section-stack">
      <section>
        <p className="eyebrow">Route group</p>
        <h1>ルートグループの例</h1>
        <p className="hero-copy">
          このファイルは <code>src/app/(info)/about/page.tsx</code>{" "}
          にありますが、URL は<code>/about</code> です。括弧付きの{" "}
          <code>(info)</code> は URL に含まれません。
        </p>
      </section>
      <div className="content-card prose">
        <h2>いつ使うのか</h2>
        <p>
          ルートグループは、URL
          を変えずに関連するページを整理したり、特定のページ群だけにレイアウトや
          loading.tsx
          を適用したりするために使います。チームやサイトセクションごとの整理に便利です。
        </p>
      </div>
    </div>
  );
}
