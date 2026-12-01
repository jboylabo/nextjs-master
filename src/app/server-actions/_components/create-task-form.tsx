"use client";

import { useActionState } from "react";
import { createTaskAction } from "@/features/tasks/actions";
import type { TaskFormState } from "@/features/tasks/types";

const initialState: TaskFormState = {
  status: "idle",
  message: "2文字以上120文字以内で入力してください。",
};

export function CreateTaskForm() {
  const [state, formAction, isPending] = useActionState(
    createTaskAction,
    initialState,
  );

  return (
    <form action={formAction} className="task-create-form">
      <label htmlFor="task-title">
        新しいタスク
        <input
          id="task-title"
          name="title"
          type="text"
          maxLength={120}
          placeholder="例: Server Actions を試す"
          required
        />
      </label>
      <button type="submit" className="primary-button" disabled={isPending}>
        {isPending ? "追加しています…" : "タスクを追加"}
      </button>
      <p
        className={`form-message form-message-${state.status}`}
        aria-live="polite"
      >
        {state.message}
      </p>
    </form>
  );
}
