import { desc } from "drizzle-orm";
import { db } from "./db";
import { type Task, tasks } from "./db/schema";

export async function listTasks(): Promise<Task[]> {
  return db.select().from(tasks).orderBy(desc(tasks.id)).all();
}
