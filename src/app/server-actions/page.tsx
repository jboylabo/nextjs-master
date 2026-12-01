import type { Metadata } from "next";
import { Suspense } from "react";
import { refreshExternalPostsAction } from "@/features/external-posts/actions";
import { CreateTaskForm } from "./_components/create-task-form";
import { ExternalPosts } from "./_components/external-posts";
import { TaskList } from "./_components/task-list";

export const metadata: Metadata = {
  title: "Server Actions + Drizzle CRUD",
};

export default function ServerActionsPage() {
  return (
    <div className="page-stack">
      <section className="hero">
        <div>
          <p className="eyebrow">Server Actions / use server / Cache</p>
          <h1>Server Actions と SQLite CRUD</h1>
          <p className="hero-copy">
            Next.js 16 の Server Actions、useActionState、use cache、Drizzle ORM
            + SQLite を 1つの画面で確認できる実装例です。
          </p>
        </div>
        <aside className="hero-card" aria-label="この例で使う技術">
          <span>この例で使う技術</span>
          <code>"use server"</code>
          <code>useActionState</code>
          <code>use cache</code>
          <code>Drizzle + SQLite</code>
        </aside>
      </section>

      <section className="section" aria-labelledby="crud-heading">
        <div className="section-heading">
          <p className="eyebrow">CRUD</p>
          <h2 id="crud-heading">タスクの作成・参照・更新・削除</h2>
          <p className="prose">
            作成フォームは Client Component で <code>useActionState</code>{" "}
            を使い、 更新・完了切り替え・削除は Server Component
            のフォームから直接 Server Action を呼びます。
          </p>
        </div>
        <div className="content-card crud-layout">
          <CreateTaskForm />
          <Suspense
            fallback={
              <div className="skeleton">
                SQLiteからタスクを読み込んでいます…
              </div>
            }
          >
            <TaskList />
          </Suspense>
        </div>
      </section>

      <section className="section" aria-labelledby="cache-heading">
        <div className="section-heading">
          <p className="eyebrow">Fetch cache</p>
          <h2 id="cache-heading">use cache を使った外部API取得</h2>
          <p className="prose">
            <code>https://api.vercel.app/blog</code> から取得した記事を
            <code>cacheLife("minutes")</code> と{" "}
            <code>cacheTag("external-posts")</code> でキャッシュします。
          </p>
        </div>
        <div className="content-card">
          <form action={refreshExternalPostsAction} className="cache-actions">
            <button type="submit" className="primary-button">
              updateTagでキャッシュを更新
            </button>
            <span>
              Server Action 内で updateTag
              を呼び、同じレスポンスで再描画します。
            </span>
          </form>
          <ExternalPosts />
        </div>
      </section>

      <section className="section prose" aria-labelledby="directory-heading">
        <p className="eyebrow">Directory</p>
        <h2 id="directory-heading">解説用ディレクトリ</h2>
        <p>
          UIは <code>src/app/server-actions</code>、DBとServer Actionは
          <code>src/features/tasks</code>、外部APIキャッシュは
          <code>src/features/external-posts</code>{" "}
          に配置しています。詳しい解説は
          <code>docs/server-actions-crud-guide.ja.md</code> にあります。
        </p>
      </section>
    </div>
  );
}
