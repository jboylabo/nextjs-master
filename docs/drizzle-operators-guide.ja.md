# Drizzle ORM の演算子・ヘルパー関数ガイド（`eq` など）

このドキュメントは、Drizzle ORM 0.45.4 で提供されている式（expression）を組み立てるための演算子関数やヘルパー関数を、プロジェクト内の `tasks` テーブルを例に解説します。

## 1. まず用語の整理

`eq` などは厳密には言語の「組み込み関数」ではなく、**Drizzle ORMがexportしている演算子関数（式ビルダーのヘルパー）** です。

```ts
import { eq, and, desc } from "drizzle-orm";
```

これらはSQLの式をJavaScriptのコードとして安全に組み立てるための関数です。特徴は次の通りです。

- 値は自動的にパラメータ化される（SQLインジェクション対策）
- TypeScriptの型が付く（カラムの型と比較する値の型がチェックされる）
- 組み立てた式は `.where()` などのクエリビルダーメソッドに渡す

関連する概念の整理:

| 分類 | 例 | 役割 |
| --- | --- | --- |
| 演算子関数 | `eq`, `gt`, `like`, `between` | 比較や条件の式を作る |
| 論理演算子 | `and`, `or`, `not` | 式を組み合わせる |
| ソート関数 | `asc`, `desc` | 並び順の式を作る |
| 集計関数 | `count`, `sum`, `avg` | SQL集計関数の式を作る |
| クエリビルダー | `.where()`, `.orderBy()`, `.limit()` | クエリそのものの形を決めるメソッド |
| `sql` テンプレート | `` sql`...` `` | 任意のSQL片を型付きで書く |

## 2. 前提となるスキーマ

このプロジェクトの `src/features/tasks/db/schema.ts` を使います。

```ts
export const tasks = sqliteTable("tasks", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  completed: integer("completed").notNull().default(0),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});
```

## 3. 比較演算子

### `eq` — 等しい（`=`）

```ts
import { eq } from "drizzle-orm";

// SELECT * FROM tasks WHERE id = 1
await db.select().from(tasks).where(eq(tasks.id, 1));

// SQLiteでは真偽値を0/1で表現するこのプロジェクトでは:
await db.select().from(tasks).where(eq(tasks.completed, 0));
```

### `ne` — 等しくない（`!=` / `<>`）

```ts
import { ne } from "drizzle-orm";

await db.select().from(tasks).where(ne(tasks.completed, 1));
```

### `gt` / `gte` — より大きい / 以上（`>` / `>=`）

```ts
import { gt, gte } from "drizzle-orm";

await db.select().from(tasks).where(gt(tasks.id, 10));   // id > 10
await db.select().from(tasks).where(gte(tasks.id, 10));  // id >= 10
```

### `lt` / `lte` — より小さい / 以下（`<` / `<=`）

```ts
import { lt, lte } from "drizzle-orm";

await db.select().from(tasks).where(lt(tasks.id, 100));
await db.select().from(tasks).where(lte(tasks.id, 100));
```

### `isNull` / `isNotNull` — NULL判定

```ts
import { isNull, isNotNull } from "drizzle-orm";

await db.select().from(tasks).where(isNull(tasks.createdAt));
await db.select().from(tasks).where(isNotNull(tasks.createdAt));
```

注意: `eq(tasks.createdAt, null)` とは書きません。SQLではNULL比較に `IS NULL` / `IS NOT NULL` が必要なため、専用の関数を使います。

### `between` / `notBetween` — 範囲

```ts
import { between } from "drizzle-orm";

// id が 5 以上 10 以下（両端を含む）
await db.select().from(tasks).where(between(tasks.id, 5, 10));
```

### `inArray` / `notInArray` — IN / NOT IN

```ts
import { inArray } from "drizzle-orm";

await db.select().from(tasks).where(inArray(tasks.id, [1, 2, 3]));
```

## 4. 文字列マッチング

### `like` / `notLike` — パターンマッチ

`%` は任意の0文字以上、`_` は任意の1文字にマッチします。

```ts
import { like } from "drizzle-orm";

await db.select().from(tasks).where(like(tasks.title, "%レポート%"));  // 含む
await db.select().from(tasks).where(like(tasks.title, "買い物%"));     // 前方一致
await db.select().from(tasks).where(like(tasks.title, "%を終える"));   // 後方一致
```

SQLiteの `LIKE` はASCII範囲では大文字小文字を区別しません。日本語は完全一致の比較になります。

### `ilike` / `notIlike` — 大文字小文字を区別しないマッチ

```ts
import { ilike } from "drizzle-orm";

await db.select().from(tasks).where(ilike(tasks.title, "%next%"));
```

`ilike` はPostgreSQLの `ILIKE` に対応するもので、PostgreSQL利用時に意味を持ちます。SQLiteでは `LIKE` と同じ動作になります。

## 5. 論理演算子

### `and` — すべての条件を満たす

```ts
import { and, eq, gt } from "drizzle-orm";

await db
  .select()
  .from(tasks)
  .where(and(eq(tasks.completed, 0), gt(tasks.id, 5)));
```

### `or` — いずれかの条件を満たす

```ts
import { or, eq } from "drizzle-orm";

await db
  .select()
  .from(tasks)
  .where(or(eq(tasks.completed, 0), eq(tasks.id, 1)));
```

### `not` — 条件の否定

```ts
import { not, eq } from "drizzle-orm";

await db.select().from(tasks).where(not(eq(tasks.completed, 1)));
```

### 組み合わせの注意

`and` と `or` を混在させるときは、SQLと同じく括弧の構造が重要です。ネストして明示します。

```ts
import { and, or, eq, like } from "drizzle-orm";

// (completed = 0) AND (title に "レポート" を含む OR id = 1)
await db
  .select()
  .from(tasks)
  .where(
    and(
      eq(tasks.completed, 0),
      or(like(tasks.title, "%レポート%"), eq(tasks.id, 1)),
    ),
  );
```

## 6. ソート

```ts
import { asc, desc } from "drizzle-orm";

// 新しい順
await db.select().from(tasks).orderBy(desc(tasks.createdAt));

// 複数キー: 未完了を先に、その中ではid降順
await db
  .select()
  .from(tasks)
  .orderBy(asc(tasks.completed), desc(tasks.id));
```

実際にこのプロジェクトでも `src/features/tasks/data.ts` で `desc(tasks.createdAt)` を使っています。

## 7. 集計関数

```ts
import { count, countDistinct, sum, avg, max, min } from "drizzle-orm";

// 件数
const [result] = await db.select({ value: count() }).from(tasks);

// 条件付き件数
const [done] = await db
  .select({ value: count() })
  .from(tasks)
  .where(eq(tasks.completed, 1));

// 最大値・最小値
await db.select({ latest: max(tasks.id), first: min(tasks.id) }).from(tasks);
```

戻り値は配列なので、最初の要素を取り出すのが一般的です。

## 8. UPDATE / DELETE でも同じ演算子を使う

演算子はSELECTだけでなく、UPDATEやDELETEの `.where()` でも同じように使います。

```ts
// UPDATE: 特定行だけ更新
await db.update(tasks).set({ title: "新しいタイトル" }).where(eq(tasks.id, 1));

// DELETE: 完了済みをすべて削除
await db.delete(tasks).where(eq(tasks.completed, 1));
```

`.where()` を付けないUPDATE/DELETEは**全行が対象**になります。本番コードでは特に注意してください。

## 9. `sql` テンプレート

演算子関数で表現できないSQLは `sql` テンプレートで書きます。

```ts
import { sql } from "drizzle-orm";

// 文字列連結して検索など、生のSQLが必要な式
await db
  .select()
  .from(tasks)
  .where(sql`length(${tasks.title}) > 5`);
```

重要なポイント:

- テンプレートリテラル内の `${tasks.title}` はカラム参照として、`${value}` はパラメータとして安全に埋め込まれます
- `sql.raw("...")` は文字列を無加工でSQLに埋め込むため、ユーザー入力を渡してはいけません。固定のSQL片に限定してください

## 10. クエリビルダーのメソッド

演算子とは別に、クエリの形を作るメソッドがあります。

| メソッド | 役割 | 例 |
| --- | --- | --- |
| `.select()` | 取得カラムを決める | `db.select({ id: tasks.id }).from(tasks)` |
| `.where()` | 絞り込み | `.where(eq(tasks.id, 1))` |
| `.orderBy()` | 並び順 | `.orderBy(desc(tasks.createdAt))` |
| `.limit()` | 件数制限 | `.limit(10)` |
| `.offset()` | 開始位置 | `.offset(20)` |
| `.groupBy()` | グループ化 | `.groupBy(tasks.completed)` |
| `.having()` | 集計後の絞り込み | `.having(gt(count(), 5))` |
| `.get()` / `.all()` / `.run()` | 実行方法（better-sqlite3） | 1件 / 全件 / 実行のみ |

### ページネーションの例

```ts
const page = 2;
const pageSize = 10;

await db
  .select()
  .from(tasks)
  .orderBy(desc(tasks.createdAt))
  .limit(pageSize)
  .offset((page - 1) * pageSize);
```

### カラムを絞る例

```ts
// 必要なカラムだけ取得（転送量とメモリを減らす）
await db
  .select({ id: tasks.id, title: tasks.title })
  .from(tasks);
```

## 11. PostgreSQL / MySQL固有の演算子

以下は配列カラムを持つデータベース（主にPostgreSQL）向けです。SQLiteのこのプロジェクトでは使いません。

- `arrayContains` — 配列が指定配列を含む
- `arrayContained` — 配列が指定配列に含まれる
- `arrayOverlaps` — 配列が重なりを持つ
- `exists` / `notExists` — サブクエリの存在確認

```ts
// PostgreSQLの例（このプロジェクトでは動作しません）
import { arrayContains } from "drizzle-orm";
await db.select().from(posts).where(arrayContains(posts.tags, ["nextjs"]));
```

## 12. このプロジェクトでの実用例

`src/features/tasks` を、より実務に近い形に拡張する場合の例です。

### 検索機能

```ts
export function searchTasks(keyword: string) {
  return db
    .select()
    .from(tasks)
    .where(like(tasks.title, `%${keyword}%`))
    .orderBy(desc(tasks.createdAt))
    .all();
}
```

キーワードはパラメータ化されるので、`%` や `_` を含む入力をエスケープしたい場合だけ追加の処理が必要です。

### 未完了だけを取得

```ts
export function listIncompleteTasks() {
  return db
    .select()
    .from(tasks)
    .where(eq(tasks.completed, 0))
    .orderBy(desc(tasks.createdAt))
    .all();
}
```

### 完了数の集計

```ts
export function countCompletedTasks() {
  const rows = db
    .select({ value: count() })
    .from(tasks)
    .where(eq(tasks.completed, 1))
    .all();
  return rows[0]?.value ?? 0;
}
```

## 13. よくある間違い

### 1. JavaScriptの演算子で書いてしまう

```ts
// 誤り: これはbooleanを返すだけでSQLの式にならない
.where(tasks.id === 1)

// 正しい
.where(eq(tasks.id, 1))
```

### 2. NULLを `eq` で比較する

```ts
// 誤り
.where(eq(tasks.createdAt, null))

// 正しい
.where(isNull(tasks.createdAt))
```

### 3. ユーザー入力を `sql.raw` に入れる

```ts
// 危険: SQLインジェクションになる
sql.raw(`title = '${userInput}'`)

// 正しい: パラメータとして埋め込む
sql`${tasks.title} = ${userInput}`
// または演算子を使う
eq(tasks.title, userInput)
```

## 14. 参考リンク

- [Drizzle ORM Operators](https://orm.drizzle.team/docs/operators)
- [Drizzle ORM Select](https://orm.drizzle.team/docs/select)
- [Drizzle ORM sql template](https://orm.drizzle.team/docs/sql)
- このプロジェクトのCRUD解説: `docs/server-actions-crud-guide.ja.md`
