'use client';
export default function AlertButton({ message }: { message: string }) {
  return (
    <main>
      <button onClick={() => alert(message)}>アラートを表示</button>
    </main>
  );
}