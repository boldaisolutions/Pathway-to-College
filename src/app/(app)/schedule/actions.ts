"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export interface ToggleInput {
  itemKey: string;
  kind: string;
  label: string;
  points: number;
  doneOn: string;
}

/** Check (insert) or uncheck (delete) a completion. Returns the new state. */
export async function toggleCompletion(i: ToggleInput) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false as const, error: "Not signed in." };

  const { data: existing } = await supabase
    .from("day_completions")
    .select("item_key")
    .eq("student_id", user.id)
    .eq("item_key", i.itemKey)
    .maybeSingle();

  if (existing) {
    await supabase.from("day_completions").delete().eq("student_id", user.id).eq("item_key", i.itemKey);
    revalidatePath("/schedule");
    revalidatePath("/dashboard");
    return { ok: true as const, done: false };
  }

  const { error } = await supabase.from("day_completions").insert({
    student_id: user.id,
    item_key: i.itemKey,
    kind: i.kind || "block",
    label: i.label.slice(0, 120),
    points: i.points || 10,
    done_on: i.doneOn,
  });
  if (error) return { ok: false as const, error: error.message };
  revalidatePath("/schedule");
  revalidatePath("/dashboard");
  return { ok: true as const, done: true };
}
