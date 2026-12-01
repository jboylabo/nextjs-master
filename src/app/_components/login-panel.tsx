export function LoginPanel({ mode }: { mode: "page" | "modal" }) {
  return (
    <div className="login-panel">
      <span className="badge">
        {mode === "modal" ? "Intercepted Route" : "Normal Route"}
      </span>
      <h1 id="login-title">ログイン</h1>
      <p>
        {mode === "modal"
          ? "これは一覧やレイアウトの文脈を保ったまま表示されるモーダルです。リロードすると通常の /login ページに切り替わります。"
          : "これは /login へ直接アクセスした時、またはリロード時に表示される通常ページです。"}
      </p>
      <form className="login-form">
        <label htmlFor="email">
          メールアドレス
          <input
            id="email"
            name="email"
            type="email"
            placeholder="you@example.com"
          />
        </label>
        <label htmlFor="password">
          パスワード
          <input
            id="password"
            name="password"
            type="password"
            placeholder="••••••••"
          />
        </label>
        <button className="primary-button" type="button">
          デモ用フォーム
        </button>
      </form>
    </div>
  );
}
