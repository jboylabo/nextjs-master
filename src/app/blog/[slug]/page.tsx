import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPostBySlug, getPosts } from "../_lib/posts";

export function generateStaticParams() {
  return getPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata(
  props: PageProps<"/blog/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const post = getPostBySlug(slug);

  return {
    title: post?.title ?? "記事が見つかりません",
    description: post?.excerpt,
  };
}

export default async function BlogPostPage(props: PageProps<"/blog/[slug]">) {
  const { slug } = await props.params;
  const post = getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  return (
    <article className="article">
      <nav className="breadcrumbs" aria-label="パンくずリスト">
        <Link href="/blog">ブログ</Link>
        <span>/</span>
        <span>{post.slug}</span>
      </nav>
      <span className="badge">src/app/blog/[slug]/page.tsx</span>
      <h1>{post.title}</h1>
      <time className="article-meta" dateTime={post.date}>
        {post.date}
      </time>
      <div className="article-body">
        {post.body.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </article>
  );
}
