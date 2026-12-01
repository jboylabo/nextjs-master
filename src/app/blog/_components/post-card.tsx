import Link from "next/link";
import type { Post } from "../_lib/posts";

export function PostCard({ post }: { post: Post }) {
  return (
    <Link href={`/blog/${post.slug}`} className="post-card">
      <span className="badge">/blog/[slug]</span>
      <strong>{post.title}</strong>
      <p>{post.excerpt}</p>
      <time dateTime={post.date}>{post.date}</time>
    </Link>
  );
}
