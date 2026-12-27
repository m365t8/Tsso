import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { listHomes, loadRow, stateResponse } from "@/lib/game/server";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const row = await loadRow(supabase, user.id);
  if (!row) return NextResponse.json({ error: "no_profile" }, { status: 404 });

  const homes = await listHomes(supabase);
  return NextResponse.json(stateResponse(row, homes));
}
