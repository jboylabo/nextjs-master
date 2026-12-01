import { cacheLife, cacheTag } from "next/cache";

export type ExternalPost = {
  id: number;
  title: string;
  author: string;
  date: string;
  category: string;
};

export async function getExternalPosts(): Promise<ExternalPost[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("external-posts");

  try {
    const response = await fetch("https://api.vercel.app/blog");

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status}`);
    }

    const posts = (await response.json()) as ExternalPost[];
    return posts.slice(0, 5);
  } catch (error) {
    console.error(error);

    return [
      {
        id: 0,
        title: "API に接続できない場合のフォールバック記事",
        author: "Local fallback",
        date: "2026-12-01",
        category: "Cache demo",
      },
    ];
  }
}
