import { getExternalPosts } from "@/features/external-posts/data";

export async function ExternalPosts() {
  const posts = await getExternalPosts();

  return (
    <ul className="external-post-list">
      {posts.map((post) => (
        <li key={post.id}>
          <span className="badge">{post.category}</span>
          <strong>{post.title}</strong>
          <span>
            {post.author} / {post.date}
          </span>
        </li>
      ))}
    </ul>
  );
}
