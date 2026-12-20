"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { markNotificationsRead } from "@/lib/notify";

export async function markNotificationsReadAction() {
  const user = await requireUser();
  await markNotificationsRead(user.id);
  revalidatePath("/", "layout");
}