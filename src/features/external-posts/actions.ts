"use server";

import { updateTag } from "next/cache";

export async function refreshExternalPostsAction() {
  updateTag("external-posts");
}
