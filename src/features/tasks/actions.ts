"use server";

import { eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { db } from "./db";
import { tasks } from "./db/schema";
import type { TaskFormState } from "./types";

function readTaskId(formData: FormData) {
  const id = Number(formData.get("id"));

  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("不正なタスクIDです");
  }

  return id;
}

function readTitle(formData: FormData) {
  return String(formData.get("title") ?? "").trim();
}

export async function createTaskAction(
  _previousState: TaskFormState,
  formData: FormData,
): Promise<TaskFormState> {
  const title = readTitle(formData);

  if (title.length < 2) {
    return {
      status: "error",
      message: "タスクは2文字以上で入力してください。",
    };
  }

  if (title.length > 120) {
    return {
      status: "error",
      message: "タスクは120文字以内で入力してください。",
    };
  }

  db.insert(tasks).values({ title }).run();
  refresh();

  return {
    status: "success",
    message: `「${title}」を追加しました。`,
  };
}

export async function updateTaskAction(formData: FormData) {
  const id = readTaskId(formData);
  const title = readTitle(formData);

  if (title.length < 2 || title.length > 120) {
    throw new Error("タスクは2文字以上120文字以内で入力してください");
  }

  db.update(tasks).set({ title }).where(eq(tasks.id, id)).run();
  refresh();
}

export async function toggleTaskAction(formData: FormData) {
  const id = readTaskId(formData);
  const task = db.select().from(tasks).where(eq(tasks.id, id)).get();

  if (!task) {
    throw new Error("対象のタスクが見つかりません");
  }

  db.update(tasks)
    .set({ completed: !task.completed })
    .where(eq(tasks.id, id))
    .run();
  refresh();
}

export async function deleteTaskAction(formData: FormData) {
  const id = readTaskId(formData);

  db.delete(tasks).where(eq(tasks.id, id)).run();
  refresh();
}
