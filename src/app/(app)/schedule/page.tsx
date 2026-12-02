import { Topbar } from "@/components/Topbar";
import { ScheduleView } from "@/components/ScheduleView";
import { getSession } from "@/lib/queries";
import { createClient } from "@/lib/supabase/server";
import { iso } from "@/lib/schedule";
import type { CompletionRow } from "@/lib/engagement";

export default async function SchedulePage() {
  const { profile } = await getSession();
  const today = iso(new Date());

  const supabase = await createClient();
  const { data } = await supabase
    .from("day_completions")
    .select("item_key, kind, points, done_on")
    .eq("student_id", profile.id);
  const rows = (data ?? []) as CompletionRow[];

  const initials =
    profile.full_name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase() || "S";

  return (
    <>
      <Topbar
        title="Schedule"
        subtitle="His day, week, and month at a glance"
        name={profile.full_name || "Student"}
        initials={initials}
      />
      <div className="animate-pw-fade px-[28px] py-[22px]">
        <ScheduleView today={today} rows={rows} />
      </div>
    </>
  );
}

