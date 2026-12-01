import type { Metadata } from "next";
import { LoginPanel } from "@/app/_components/login-panel";

export const metadata: Metadata = {
  title: "ログイン",
};

export default function LoginPage() {
  return (
    <div className="login-page">
      <LoginPanel mode="page" />
    </div>
  );
}
