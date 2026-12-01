"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";

export function Modal({ children }: { children: ReactNode }) {
  const router = useRouter();

  return (
    <div className="modal-backdrop">
      <button
        type="button"
        className="modal-scrim"
        aria-label="モーダルを閉じる"
        onClick={() => router.back()}
      />
      <section
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="login-title"
      >
        <button
          type="button"
          className="modal-close"
          onClick={() => router.back()}
        >
          閉じる
        </button>
        {children}
      </section>
    </div>
  );
}
