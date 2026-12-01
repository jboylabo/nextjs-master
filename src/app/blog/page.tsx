import type { Metadata } from "next";
import { PostCard } from "./_components/post-card";
import { getPosts } from "./_lib/posts";

export const metadata: Metadata = {
  title: "ブログ例",
};

export default function BlogIndexPage() {
  const posts = getPosts();

  return (
    <div className="section-stack">
      <section>
        <p className="eyebrow">Nested route</p>
        <h1>ブログ記事一覧</h1>
        <p className="hero-copy">
          これは <code>src/app/blog/page.tsx</code> です。各カードは
          <code>src/app/blog/[slug]/page.tsx</code> へのリンクです。
        </p>
      </section>
      <div className="post-grid">
        {posts.map((post) => (
          <PostCard key={post.slug} post={post} />
        ))}
      </div>
    </div>
  );
}
