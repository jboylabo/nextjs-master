import { ErrorTrigger } from "../_components/error-trigger";

export default function ErrorDemoPage() {
  return (
    <div className="section-stack">
      <section>
        <p className="eyebrow">Error boundary</p>
        <h1>エラーページの動作確認</h1>
        <p className="hero-copy">
          ボタンを押すと Client Component
          の状態が更新され、次のレンダリングで意図的に例外を投げます。
          このページより上位にある <code>src/app/error.tsx</code> が fallback UI
          を表示します。
        </p>
      </section>
      <div className="content-card prose">
        <h2>試し方</h2>
        <p>
          開発サーバーではエラーオーバーレイが出る場合があります。閉じると、その下に
          error.tsx の UI を確認できます。
        </p>
        <ErrorTrigger />
      </div>
    </div>
  );
}
