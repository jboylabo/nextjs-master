export type Post = {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  body: string[];
};

const posts: Post[] = [
  {
    slug: "app-router-basics",
    title: "App Router の基本",
    excerpt:
      "フォルダ、page.tsx、layout.tsx がどのように URL と画面を作るのかを確認します。",
    date: "2026-12-01",
    body: [
      "App Router ではフォルダが URL セグメントになり、page.tsx を置いたセグメントが公開されます。",
      "layout.tsx は子ルートを包む共通 UI です。ネストしたレイアウトは親レイアウトの内側に描画されます。",
      "この記事自体が src/app/blog/[slug]/page.tsx によって描画されています。",
    ],
  },
  {
    slug: "dynamic-routes",
    title: "ダイナミックルートの受け取り方",
    excerpt: "[slug]、params、generateStaticParams の関係を最短で把握します。",
    date: "2026-12-01",
    body: [
      "[slug] のような角括弧付きフォルダは、URL の一部をパラメータとして受け取ります。",
      "Next.js 16 では params は Promise なので、Server Component では await して読み取ります。",
      "generateStaticParams を返すと、対象パラメータのページをビルド時に生成できます。",
    ],
  },
  {
    slug: "parallel-modal",
    title: "Parallel Routes のモーダル",
    excerpt:
      "@slot と intercepting route を組み合わせ、URL を保ったモーダルを作ります。",
    date: "2026-12-01",
    body: [
      "Parallel Routes は @folder という名前付きスロットをレイアウトへ渡します。",
      "Intercepting Routes は別ルートを現在の文脈に重ねて表示します。",
      "このプロジェクトではナビゲーションから /login を開くとモーダル、直接開くと通常ページになります。",
    ],
  },
];

export function getPosts() {
  return posts;
}

export function getPostBySlug(slug: string) {
  return posts.find((post) => post.slug === slug);
}
