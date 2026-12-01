"use client";

import { useState } from "react";

export function ErrorTrigger() {
  const [shouldThrow, setShouldThrow] = useState(false);

  if (shouldThrow) {
    throw new Error("エラーページの動作確認用のエラーです");
  }

  return (
    <button
      type="button"
      className="primary-button"
      onClick={() => setShouldThrow(true)}
    >
      エラーを発生させる
    </button>
  );
}
