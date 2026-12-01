# Server Actions / use server / useActionState / Drizzle + SQLite CRUD ガイド

このドキュメントは、`/server-actions` に追加した実装例の解説です。Next.js 16.4.6、React 19.3.0、Drizzle ORM 0.45.4、better-sqlite3 13.2.0 を使っています。

> 重要: React 19 では `useFormState` は `useActionState` に置き換わりました。`useFormState` は deprecated なので、このプロジェクトでは `useActionState` を使います。

## 1. 実装例の場所

解説用のコードは、画面、タスク機能、外部API取得機能に分けています。

```txt
src/
├── app/
│   └── server-actions/                 # /server-actions の画面
│       ├── page.tsx                    # 解説ページ本体
│       ├── loading.tsx                 # ルートのローディングUI
│       └── _components/                # このページ専用UI。ルーティングされない
│           ├── create-task-form.tsx    # useActionState を使う Client Component
│           ├── task-list.tsx           # SQLiteのタスク一覧とCRUDフォーム
│           └── external-posts.tsx      # 外部APIの結果表示
└── features/
    ├── tasks/                          # タスクCRUD機能
    │   ├── actions.ts                  # "use server" を置いた Server Actions
    │   ├── data.ts                     # タスク取得
    │   ├── types.ts                    # フォーム状態の型
    │   └── db/
    │       ├── index.ts                # SQLite接続とデモ用テーブル初期化
    │       └── schema.ts               # Drizzleのテーブル定義
    └── external-posts/
        ├── actions.ts                  # updateTagを呼ぶ Server Action
        └── data.ts                     # use cache を使った fetch
```

ドキュメントは用途ごとに分けています。

- ルーティング全般: `docs/routing-guide.ja.md`
- このServer Actions / CRUD例: `docs/server-actions-crud-guide.ja.md`

## 2. `use server` とは

`use server` は、関数またはファイルを **サーバー側で実行する関数** としてマークするディレクティブです。Reactの仕組みであり、Next.jsがServer Actionsとして利用します。

### ファイル先頭に置く

```ts
"use server";

export async function createTaskAction(formData: FormData) {
  // サーバーで実行される
}
```

ファイル先頭に置く場合、そのファイルからexportする関数はasync関数にします。Client ComponentからServer Actionをimportして使う場合は、この形が基本です。

### 関数内に置く

```ts
async function createPost(formData: FormData) {
  "use server";
  // サーバーで実行される
}
```

Server Component内でそのページ専用のactionを作る時に使えます。

### Client Componentには定義できない

`"use client"` のコンポーネントファイル内ではServer Actionを定義できません。Client Componentから使いたい場合は、`"use server"` を置いた別ファイルに定義してimportします。

このプロジェクトでは `src/features/tasks/actions.ts` にまとめています。

## 3. Server Function と Server Action の違い

- **Server Function**: サーバーで実行されるasync関数全般
- **Server Action**: Server Functionのうち、`<form action>`、`formAction`、`startTransition` などを通してmutation用途で呼ばれるもの

つまりServer ActionはServer Functionの用途別の呼び方です。日常の会話では混同されがちですが、ドキュメントではこの区別で書かれています。

## 4. Server Actionの重要な性質

### POSTで呼ばれる

Server ActionはHTTP POSTで呼ばれます。ブラウザのUI経由だけでなく、action IDを知っている人なら直接POSTできます。そのため、Server Actionは常に公開されたサーバー側入口として扱ってください。

実務では各action内で必ず次を行います。

- 認証・認可
- 入力値の検証
- 返却値をUIに必要な形だけに絞る

このデモには認証を入れていません。ローカル学習用のCRUDなので省略していますが、本番コードでは必ず認証・認可を追加してください。

### actionのレスポンスにはUI更新も入る

Server Action内で `refresh()`、`updateTag()`、`revalidatePath()`、`redirect()` などを呼ぶと、Next.jsは1回のPOSTレスポンスに次の両方を含められます。

1. actionの戻り値
2. 再描画された現在ルートのRSC Payload

そのため、mutation後に別途GETしなくても一覧UIが更新されます。

### Client側では順番に実行される

Next.jsのclient dispatcherはServer Actionを1つずつ順番に実行します。複数のactionを並列実行したい場合でも、client側で `Promise.all` する設計にはしません。必要なら1つのServer Action内で並列処理を行います。

## 5. `useFormState` と `useActionState`

React 19では `useFormState` はdeprecatedです。現在は `useActionState` を使います。

```tsx
"use client";

import { useActionState } from "react";
import { createTaskAction } from "@/features/tasks/actions";

const initialState = {
  status: "idle",
  message: "2文字以上120文字以内で入力してください。",
};

export function CreateTaskForm() {
  const [state, formAction, isPending] = useActionState(
    createTaskAction,
    initialState,
  );

  return (
    <form action={formAction}>
      <input name="title" />
      <button disabled={isPending}>
        {isPending ? "追加しています…" : "タスクを追加"}
      </button>
      <p>{state.message}</p>
    </form>
  );
}
```

`useActionState` は次の3つを返します。

| 戻り値 | 意味 |
| --- | --- |
| `state` | 前回actionが返した状態 |
| `formAction` | `<form action>` に渡す関数 |
| `isPending` | action実行中かどうか |

このプロジェクトでは、タスク作成フォームだけ `useActionState` を使っています。バリデーションエラーや成功メッセージをServer Actionの戻り値として受け取り、pending状態でボタンを無効化しています。

## 6. CRUDの実装

タスクはSQLiteの `tasks` テーブルに保存します。

```txt
id          INTEGER PRIMARY KEY AUTOINCREMENT
title       TEXT NOT NULL
completed   INTEGER NOT NULL DEFAULT 0
created_at  TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
```

Drizzleの定義は `src/features/tasks/db/schema.ts` にあります。

### Create

`createTaskAction` は `useActionState` から呼ばれます。

```ts
export async function createTaskAction(previousState, formData) {
  const title = String(formData.get("title") ?? "").trim();

  if (title.length < 2) {
    return { status: "error", message: "タスクは2文字以上で入力してください。" };
  }

  db.insert(tasks).values({ title }).run();
  refresh();

  return { status: "success", message: `「${title}」を追加しました。` };
}
```

期待されるエラー（入力不足など）はthrowせず、戻り値として返しています。これはフォームのエラーメッセージとして表示するためです。

### Read

`src/features/tasks/data.ts` の `listTasks()` がDrizzleで一覧を読みます。

画面側の `TaskList` では先に `connection()` を呼んでいます。

```tsx
export async function TaskList() {
  await connection();
  const allTasks = await listTasks();
  // ...
}
```

このプロジェクトでは `cacheComponents: true` です。SQLiteのタスク一覧はキャッシュせず毎回読みたいので、`connection()` でリクエスト時処理であることを明示し、`<Suspense>` で包んでいます。これにより、ページの静的な外側だけ先に表示し、DBの一覧はリクエスト時にストリーミングできます。

### Update

各行の編集フォームは `updateTaskAction` を呼びます。hidden inputで `id` を送り、入力された `title` を保存します。

IDは数値かどうか、1以上の整数かどうかをサーバー側で確認しています。hidden inputでもユーザーは書き換えられるため、クライアントから来た値は必ず検証が必要です。

### Updateに近い状態切り替え

`toggleTaskAction` は完了状態を反転します。clientから現在の完了状態を信用せず、サーバー側で現在の行を読んでから反転しています。

### Delete

`deleteTaskAction` はIDを検証して行を削除します。このデモでは確認ダイアログを付けていませんが、実務では重要なデータの削除に確認や権限チェックを入れてください。

## 7. `refresh()` を使う理由

タスクCRUDの後は `refresh()` を呼んでいます。

```ts
import { refresh } from "next/cache";

db.insert(tasks).values({ title }).run();
refresh();
```

`refresh()` は現在ルートのRSC Payloadを再取得します。タスク一覧は `use cache` に入れていないので、キャッシュを無効化する必要はありません。「SQLiteというキャッシュ外の状態が変わったので、現在の画面だけ読み直したい」という用途に合います。

使い分けは次の通りです。

| API | 用途 |
| --- | --- |
| `refresh()` | 現在ルートを再描画したい。キャッシュ無効化は不要 |
| `updateTag()` | タグ付きキャッシュを即時期限切れにし、同じレスポンスで新しいデータを見せたい |
| `revalidateTag()` | stale-while-revalidate。少し古い値を見せながら裏で更新してよい |
| `revalidatePath()` | URLパス単位でキャッシュを無効化したい |

## 8. fetchと `use cache` の実装

外部APIの取得は `src/features/external-posts/data.ts` にあります。

```ts
export async function getExternalPosts() {
  "use cache";
  cacheLife("minutes");
  cacheTag("external-posts");

  const response = await fetch("https://api.vercel.app/blog");
  const posts = await response.json();
  return posts.slice(0, 5);
}
```

### `use cache`

`use cache` はasync関数やcomponentの結果をキャッシュします。ここでは外部APIの結果をキャッシュしています。

### `cacheLife("minutes")`

キャッシュの寿命を決めます。`minutes` プロファイルでは、数分間はstale扱いにならず、1分単位で再検証され、最長1時間保持されます。

### `cacheTag("external-posts")`

キャッシュにタグを付けます。あとからServer Actionでこのタグを指定して更新できます。

### `updateTag("external-posts")`

画面上の「updateTagでキャッシュを更新」ボタンは、次のServer Actionを呼びます。

```ts
"use server";

import { updateTag } from "next/cache";

export async function refreshExternalPostsAction() {
  updateTag("external-posts");
}
```

`updateTag` は即時期限切れにするため、同じactionレスポンスで再描画される画面には新しいfetch結果が反映されます。

## 9. Drizzle + SQLiteの構成

### 依存パッケージ

```txt
drizzle-orm       0.45.4
better-sqlite3    13.2.0
@types/better-sqlite3 9.6.0 (devDependency)
```

`better-sqlite3` はnative moduleなので、`next.config.ts` に次を追加しています。

```ts
const nextConfig: NextConfig = {
  serverExternalPackages: ["better-sqlite3"],
  // ...
};
```

### SQLiteファイル

デモ用DBは次に作られます。

```txt
data/server-actions-demo.db
```

WALモードを使うため、実行中は次のファイルもできます。

```txt
data/server-actions-demo.db-shm
data/server-actions-demo.db-wal
```

これらはローカルデータなので `.gitignore` に追加済みです。

### テーブル初期化について

`src/features/tasks/db/index.ts` では、デモをすぐ動かせるように `CREATE TABLE IF NOT EXISTS` を実行しています。これは学習用の簡易構成です。

本番アプリケーションでは、drizzle-kitのmigrationでスキーマ変更を管理するのが推奨です。自動作成に頼ると、カラム追加・削除・インデックス変更の履歴を追いにくくなります。

## 10. 動作確認方法

開発サーバーを起動します。

```sh
pnpm dev
```

次を開きます。

```txt
http://localhost:3000/server-actions
```

確認できること:

1. タスクを2文字以上で追加する
2. タスク一覧に表示される
3. タイトルを編集して保存する
4. 「未完了 / 完了」を切り替える
5. 削除する
6. 外部API記事が表示される
7. 「updateTagでキャッシュを更新」を押してキャッシュ更新の動作を確認する
8. 1文字だけ入力して、`useActionState` のエラーメッセージが返ることを確認する

## 11. このデモで意図的に省略しているもの

- 認証・認可
- CSRFを意識したアプリケーション側の追加防御
- drizzle-kitによる正式なmigration
- 削除前の確認UI
- 楽観的UI (`useOptimistic`)
- Rate limiting

Server Actionは公開POST入口なので、本番ではこれらを必要に応じて追加してください。

## 12. 参考リンク

- [Mutating Data](https://nextjs.org/docs/app/getting-started/mutating-data)
- [Server Actions and Mutations](https://nextjs.org/docs/app/guides/server-actions)
- [`use server`](https://nextjs.org/docs/app/api-reference/directives/use-server)
- [Caching](https://nextjs.org/docs/app/getting-started/caching)
- [Revalidating](https://nextjs.org/docs/app/getting-started/revalidating)
- [React `useActionState`](https://react.dev/reference/react/useActionState)
- [Drizzle ORM SQLite](https://orm.drizzle.team/docs/get-started-sqlite)
