"use client";

export default function AlertButton({ message }: { message: string }) {
  return (
    <button
      type="button"
      className="primary-button"
      onClick={() => alert(message)}
    >
      アラートを表示
    </button>
  );
}
