# Next.js App Router のルート構成ガイド（日本語）

このドキュメントは、Next.js 16.4.6 の [Project structure and organization](https://nextjs.org/docs/app/getting-started/project-structure) をもとに、このリポジトリへ実際に追加したルーティング例の解説です。

> 重要: Next.js 16 では `middleware.ts` が `proxy.ts` へ改名され、`params` / `searchParams` は Promise、`error.tsx` の回復関数は `retry()` です。旧バージョンの記事や AI の知識と異なる場合があります。

## 1. URLとセグメントの基本用語

Next.js のルーティングを理解するには、まず URL の各部と用語を押さえると分かりやすいです。

### URLの構成

次のURLを例にします。

```txt
https://example.com/shop/clothes/tops?sort=asc#reviews
```

| 部分 | 例 | 意味 |
| --- | --- | --- |
| スキーム | `https` | 通信方法。通常は `https` |
| ホスト | `example.com` | サイトの場所。ドメインとも呼ばれる |
| パス | `/shop/clothes/tops` | サイト内のどの画面・資源かを表す部分 |
| クエリ文字列 | `?sort=asc` | 絞り込みや並び順などの追加情報 |
| フラグメント | `#reviews` | ページ内位置。通常はブラウザ内で使われ、サーバーには送られない |

### セグメントとは

**セグメント**は、URLパスを `/` で区切った1つ1つの部分です。

```txt
/shop/clothes/tops
```

この場合のセグメントは次の3つです。

```txt
shop
clothes
tops
```

App Router では、このURLセグメントに対応するようにフォルダを作ります。

```txt
src/app/shop/clothes/tops/page.tsx
```

ただし、実務では商品カテゴリの深さが固定とは限りません。そのため、次のような **可変のセグメント** を用意できます。

```txt
src/app/shop/[...slug]/page.tsx
```

重要なのは、`[...]` が「複数ネストするディレクトリ」そのものを意味するわけではない点です。`[...slug]` は、**URLパスの残りのセグメントをすべて配列として受け取る** という意味です。

### パスパラメータとクエリパラメータ

次のURLを例にします。

```txt
/shop/clothes/tops?sort=price&page=2
```

| 種類 | 例 | Next.jsでの受け取り方 |
| --- | --- | --- |
| パスパラメータ | `clothes`, `tops` | `params` |
| クエリパラメータ | `sort=price`, `page=2` | `searchParams` |

パスパラメータは「どの商品・記事・ページか」という対象そのものを表すことが多いです。クエリパラメータは、並び順、ページ番号、検索条件など、表示方法を変える追加情報に使われることが多いです。

### スラッグとは

**スラッグ（slug）**は、記事や商品などをURLで識別するための短い文字列です。

```txt
/blog/dynamic-routes
```

この例では `dynamic-routes` がスラッグです。一般に、英小文字、数字、ハイフンのようなURLに安全な文字で作られます。`slug` という名前はNext.js専用ではなく、Web開発で広く使われる名前です。`[id]` や `[post]` のように、内容に合わせた別名を付けても構いません。

### ルートとネストとは

**ルート**は、URLとそれを処理するコードの組み合わせです。たとえば `/blog/dynamic-routes` というURLを `src/app/blog/[slug]/page.tsx` が処理する場合、この一連の対応をルートと呼びます。

**ネスト**は、URLやUIが親子関係になっていることです。

```txt
/blog/dynamic-routes
```

このURLでは `dynamic-routes` が `blog` の下にネストしています。App RouterではフォルダのネストがURLのネストに対応し、各階層の `layout.tsx` が子孫のページを包みます。

### Catch-allという表現

`[...slug]` は英語で **catch-all segment** と呼ばれます。「残りを全部捕まえる」という意味です。

| ファイル | 一致するURL | `params.slug` |
| --- | --- | --- |
| `shop/[...slug]/page.tsx` | `/shop/clothes` | `['clothes']` |
| `shop/[...slug]/page.tsx` | `/shop/clothes/tops` | `['clothes', 'tops']` |
| `guide/[[...slug]]/page.tsx` | `/guide` | `undefined` |
| `guide/[[...slug]]/page.tsx` | `/guide/routing/modal` | `['routing', 'modal']` |

`[[...slug]]` は optional catch-all で、セグメントが0個のURLにも一致します。

### Soft NavigationとHard Navigation

モーダルの例で出てくる用語です。

| 用語 | 意味 | このプロジェクトでの挙動 |
| --- | --- | --- |
| Soft Navigation | ブラウザ内でクライアントサイド遷移すること | `/login` に遷移してもモーダルとして表示される |
| Hard Navigation | ページ全体を読み込み直すこと。直接アクセスやリロードなど | `/login` が通常ページとして表示される |

Intercepting Routes は、Soft Navigation の時だけ別ルートを現在の文脈に重ねる仕組みです。

### よく見るHTTPステータスコード

| コード | 意味 | このプロジェクトでの例 |
| --- | --- | --- |
| `200` | 成功 | `/blog` の表示 |
| `307` | 一時的なリダイレクト | `/legacy-blog` から `/blog` への転送 |
| `404` | 対象が見つからない | `/unknown-path` |
| `500` | サーバー側の予期しないエラー | Error Boundaryで捕捉できない重大な障害など |

ストリーミングが始まった後に `notFound()` が発生した場合、HTML上は Not Found UI が表示されてもステータスコードが `200` になることがあります。これはNext.jsの仕様上の挙動です。

## 2. ルーティングの基本モデル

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

## 3. トップレベルの配置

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

## 4. ルーティング用の特殊ファイル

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

## 5. ダイナミックルーティング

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

## 6. ルートグループとプライベートフォルダ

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

## 7. Parallel Routes + Intercepting Routes のモーダル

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

## 8. `proxy.ts`

Next.js 16 では Middleware が Proxy へ改名されました。リクエストがページやAPIに到達する前に、リダイレクト、リライト、ヘッダー変更などを行います。

このプロジェクトの `src/proxy.ts` では次の2つを行います。

- `/legacy-blog` へのアクセスを `/blog` へリダイレクトする
- 対象レスポンスに `x-routing-example-path` ヘッダーを付ける

Proxy は便利ですが、重いデータ取得や完全な認可処理を置く場所ではありません。認証・認可は各 Server Function や Data Access Layer でも必ず検証してください。また `matcher` を設定しないと静的アセットにも実行されるため、必要なパスだけに絞るのが推奨です。

## 9. エラーページと Not Found ページの配置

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

## 10. このプロジェクトで試せる URL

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

## 11. 参考リンク

- [Project structure and organization](https://nextjs.org/docs/app/getting-started/project-structure)
- [Dynamic Route Segments](https://nextjs.org/docs/app/api-reference/file-conventions/dynamic-routes)
- [Parallel Routes](https://nextjs.org/docs/app/api-reference/file-conventions/parallel-routes)
- [Intercepting Routes](https://nextjs.org/docs/app/api-reference/file-conventions/intercepting-routes)
- [Proxy](https://nextjs.org/docs/app/getting-started/proxy)
- [Error Handling](https://nextjs.org/docs/app/getting-started/error-handling)
