# Next.js App Router のルート構成ガイド（日本語）

このドキュメントは、Next.js 16.4.6 の [Project structure and organization](https://nextjs.org/docs/app/getting-started/project-structure) をもとに、このリポジトリへ実際に追加したルーティング例の解説です。

> 重要: Next.js 16 では `middleware.ts` が `proxy.ts` へ改名され、`params` / `searchParams` は Promise、`error.tsx` の回復関数は `retry()` です。旧バージョンの記事や AI の知識と異なる場合があります。

## 1. ルーティングの基本モデル

App Router では `src/app` 内のフォルダが URL のセグメントになります。ただし、フォルダを作っただけでは公開されません。`page.tsx` または `route.ts` を置いた時点で公開ルートになります。

```txt
src/app/page.tsx              -> /
src/app/blog/page.tsx         -> /blog
src/app/blog/[slug]/page.tsx  -> /blog/dynamic-routes など
```

1つのセグメント内では、特殊ファイルはおおよそ次の順にネストします。

```txt
layout.tsx
  template.tsx
    error.tsx
      loading.tsx
        not-found.tsx
          page.tsx
```

実際には `error.tsx` は Error Boundary、`loading.tsx` は Suspense Boundary です。`error.tsx` は同じセグメントの `layout.tsx` 自体のエラーは捕捉しないため、ルートレイアウトの致命的なエラーには `global-error.tsx` を使います。

## 2. トップレベルの配置

このプロジェクトは `src` ディレクトリを使う構成です。

```txt
nextjs-master/
├── src/
│   ├── app/          # App Router
│   └── proxy.ts      # app と同じ階層に置く Proxy
├── public/           # 静的ファイル
├── docs/             # この解説など、ルーティングされない資料
├── next.config.ts
└── package.json
```

`src` を使わない構成なら `proxy.ts` はプロジェクトルートに置きます。このプロジェクトでは `app` が `src/app` なので、Proxy は `src/proxy.ts` です。

## 3. ルーティング用の特殊ファイル

| ファイル | 役割 |
| --- | --- |
| `layout.tsx` | 子ルートに共通する UI。ルートレイアウトでは `<html>` と `<body>` が必須 |
| `page.tsx` | その URL 固有の UI。これがあると公開ルートになる |
| `loading.tsx` | セグメント単位のローディング UI |
| `error.tsx` | セグメント以下の予期しないレンダリングエラーを捕捉する Client Component |
| `global-error.tsx` | ルートレイアウトを置き換える最終手段のエラー UI。`<html>` / `<body>` が必須 |
| `not-found.tsx` | `notFound()` が呼ばれた時の UI。ルートの `app/not-found.tsx` は一致しない URL 全体にも使われる |
| `route.ts` | API などの HTTP エンドポイント |
| `default.tsx` | Parallel Route のスロットが現在 URL に一致しない時のフォールバック |

## 4. ダイナミックルーティング

### 単一セグメント: `[slug]`

```txt
src/app/blog/[slug]/page.tsx -> /blog/app-router-basics
```

Next.js 16 では `params` は Promise です。

```tsx
export default async function Page(props: PageProps<'/blog/[slug]'>) {
  const { slug } = await props.params
  return <h1>{slug}</h1>
}
```

このプロジェクトでは `generateStaticParams()` ですべてのデモ記事をビルド時に生成しています。`cacheComponents: true` では、`generateStaticParams()` がない動的ルートで `params` を使う場合、Suspense で包む必要があります。

### Catch-all: `[...slug]`

```txt
src/app/shop/[...slug]/page.tsx
```

`/shop/clothes`、`/shop/clothes/tops` のように、1つ以上の連続したセグメントを配列として受け取ります。`/shop` 自体には一致しません。このプロジェクトでは `/shop` に別途 `page.tsx` を置き、キャッチオールの入口にしています。

### Optional Catch-all: `[[...slug]]`

```txt
src/app/guide/[[...slug]]/page.tsx
```

`/guide` にも `/guide/routing/basic` にも一致します。パラメータがない時は `undefined` です。

## 5. ルートグループとプライベートフォルダ

この2つは名前が似た印象を受けますが、目的はまったく異なります。

### ルートグループ `(folder)`

`(folder)` は URL に現れません。URL を変えずに、レイアウトやチーム単位でルートを整理するための仕組みです。

```txt
src/app/(info)/about/page.tsx -> /about
```

`(info)` は URL に含まれません。実装例として `/about` をこの形で追加しています。

### プライベートフォルダ `_folder`

`_folder` はルーティング対象から除外されます。認証済みユーザー専用という意味ではなく、「ルートではない内部実装」を明示するための命名規則です。

```txt
src/app/_components/        # 複数ルートで使う内部 UI
src/app/blog/_lib/posts.ts  # blog 機能のデータアクセス
src/app/blog/_components/   # blog 専用 UI
```

App Router では `page.tsx` などの特殊ファイル以外はそもそも公開されませんが、`_` を付けると意図が明確になり、将来の Next.js 特殊ファイル名との衝突も避けやすくなります。

## 6. Parallel Routes + Intercepting Routes のモーダル

「モーダルをURLで共有したい」「一覧の文脈を残したまま詳細だけ重ねたい」場合は、Parallel Routes と Intercepting Routes を組み合わせます。

このプロジェクトでは `/login` を例にしています。

```txt
src/app/login/page.tsx
src/app/@auth/(.)login/page.tsx
src/app/@auth/default.tsx
src/app/@auth/page.tsx
src/app/@auth/[...catchAll]/page.tsx
```

- `/login`: 直接アクセスやリロード時に表示する通常ページ
- `@auth`: モーダルを差し込む名前付きスロット
- `(.)login`: 同じルートセグメント階層にある `login` をインターセプト
- `default.tsx`: スロットが無効な時は `null` を返す
- `[...catchAll]/page.tsx`: 別ページへ移動した時にモーダルを残さないためのフォールバック

ルートレイアウトは `auth` スロットを受け取り、通常の `children` と一緒に描画します。

```tsx
export default function RootLayout({ children, auth }: LayoutProps<'/'>) {
  return (
    <html lang="ja">
      <body>
        {children}
        {auth}
      </body>
    </html>
  )
}
```

実際の動作:

1. ナビゲーションの「ログイン・モーダル」をクリックする
2. URL は `/login` になるが、通常ページではなくモーダルが重なって表示される
3. ブラウザをリロードするか `/login` に直接アクセスすると、モーダルではなく通常のログインページが表示される
4. 「閉じる」で `router.back()` を呼ぶとモーダルが閉じる

ここでいう「プライベート」は認証の意味ではありません。モーダル部品を置く `src/app/_components` は、ルーティングされないプライベートフォルダの例です。

## 7. `proxy.ts`

Next.js 16 では Middleware が Proxy へ改名されました。リクエストがページやAPIに到達する前に、リダイレクト、リライト、ヘッダー変更などを行います。

このプロジェクトの `src/proxy.ts` では次の2つを行います。

- `/legacy-blog` へのアクセスを `/blog` へリダイレクトする
- 対象レスポンスに `x-routing-example-path` ヘッダーを付ける

Proxy は便利ですが、重いデータ取得や完全な認可処理を置く場所ではありません。認証・認可は各 Server Function や Data Access Layer でも必ず検証してください。また `matcher` を設定しないと静的アセットにも実行されるため、必要なパスだけに絞るのが推奨です。

## 8. エラーページと Not Found ページの配置

このプロジェクトでは次のように配置しています。

```txt
src/app/error.tsx                    # ルートレベルの Error Boundary
src/app/global-error.tsx             # ルートレイアウトごと失敗した時の最終 fallback
src/app/not-found.tsx                # アプリ全体の 404 / notFound()
src/app/blog/error.tsx               # blog セグメント専用の Error Boundary
src/app/blog/[slug]/not-found.tsx    # 記事が見つからない時専用の 404
```

`/error-demo` では、Client Component のレンダリング中に意図的な例外を発生させて `src/app/error.tsx` の表示を確認できます。使い分けは次の通りです。

- 存在しないデータを扱う: `notFound()` を投げ、近いセグメントの `not-found.tsx` で案内する
- バグや一時的な描画失敗: `error.tsx` で捕捉し、`retry()` ボタンを提供する
- ルートレイアウト自体が失敗する場合: `global-error.tsx` を用意する

Next.js 16 の `error.tsx` では、従来の `reset()` ではなく基本的に `retry()` を使います。`error` は `unknown` なので、`instanceof Error` などで絞り込んでから扱います。

## 9. このプロジェクトで試せる URL

| URL | 確認できること |
| --- | --- |
| `/` | 実装例の索引 |
| `/blog` | 通常のネストしたルート |
| `/blog/dynamic-routes` | `[slug]` ダイナミックルート |
| `/blog/no-such-post` | セグメント専用 `not-found.tsx` |
| `/shop/clothes/tops` | `[...slug]` キャッチオール |
| `/guide` | `[[...slug]]` でパラメータなし |
| `/guide/routing/modal` | `[[...slug]]` で複数セグメント |
| `/about` | `(info)` ルートグループ。URL に `(info)` は出ない |
| `/login` | 直接アクセス時の通常ログインページ |
| `/legacy-blog` | Proxy による `/blog` へのリダイレクト |
| `/error-demo` | `error.tsx` による Error Boundary の fallback |
| `/unknown-path` | ルートの `not-found.tsx` |

## 10. 参考リンク

- [Project structure and organization](https://nextjs.org/docs/app/getting-started/project-structure)
- [Dynamic Route Segments](https://nextjs.org/docs/app/api-reference/file-conventions/dynamic-routes)
- [Parallel Routes](https://nextjs.org/docs/app/api-reference/file-conventions/parallel-routes)
- [Intercepting Routes](https://nextjs.org/docs/app/api-reference/file-conventions/intercepting-routes)
- [Proxy](https://nextjs.org/docs/app/getting-started/proxy)
- [Error Handling](https://nextjs.org/docs/app/getting-started/error-handling)
