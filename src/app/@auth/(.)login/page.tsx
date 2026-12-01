import { LoginPanel } from "@/app/_components/login-panel";
import { Modal } from "@/app/_components/modal";

export default function InterceptedLoginPage() {
  return (
    <Modal>
      <LoginPanel mode="modal" />
    </Modal>
  );
}
