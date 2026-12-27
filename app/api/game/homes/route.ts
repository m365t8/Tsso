import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { listHomes } from "@/lib/game/server";

export async function GET() {
  const supabase = await createClient();
  const homes = await listHomes(supabase);
  return NextResponse.json({ homes });
}
