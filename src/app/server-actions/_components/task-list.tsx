import { connection } from "next/server";
import {
  deleteTaskAction,
  toggleTaskAction,
  updateTaskAction,
} from "@/features/tasks/actions";
import { listTasks } from "@/features/tasks/data";

export async function TaskList() {
  await connection();
  const allTasks = await listTasks();

  if (allTasks.length === 0) {
    return (
      <div className="empty-state">
        <strong>タスクはまだありません</strong>
        <p>上のフォームから最初のタスクを追加してください。</p>
      </div>
    );
  }

  return (
    <ul className="task-list">
      {allTasks.map((task) => (
        <li className="task-item" key={task.id}>
          <div className="task-item-header">
            <form action={toggleTaskAction}>
              <input type="hidden" name="id" value={task.id} />
              <button
                type="submit"
                className={
                  task.completed ? "status-badge status-done" : "status-badge"
                }
              >
                {task.completed ? "完了" : "未完了"}
              </button>
            </form>
            <span className="task-created-at">{task.createdAt}</span>
          </div>

          <form action={updateTaskAction} className="task-edit-form">
            <input type="hidden" name="id" value={task.id} />
            <input
              name="title"
              type="text"
              defaultValue={task.title}
              maxLength={120}
              required
            />
            <button type="submit" className="secondary-button">
              保存
            </button>
          </form>

          <form action={deleteTaskAction} className="task-delete-form">
            <input type="hidden" name="id" value={task.id} />
            <button type="submit" className="danger-button">
              削除
            </button>
          </form>
        </li>
      ))}
    </ul>
  );
}
