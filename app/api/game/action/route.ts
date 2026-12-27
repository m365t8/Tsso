import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { applyAction, settle, toPublic } from "@/lib/game/engine";
import { claimLot, listHomes, loadRow, persistRow, releaseOtherLots } from "@/lib/game/server";

export async function POST(req: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  const row = await loadRow(supabase, user.id);
  if (!row) return NextResponse.json({ error: "no_profile" }, { status: 404 });

  const homes = await listHomes(supabase);
  const takenLots = new Set(homes.filter((h) => h.owner_id !== user.id).map((h) => h.lot_id));

  const outcome = applyAction(row, body, { now: Date.now(), takenLots });
  if (outcome.error) {
    const fresh = settle(row, Date.now());
    return NextResponse.json({ ok: false, error: outcome.error, player: toPublic(fresh), homes });
  }

  if (outcome.houseChanged) {
    if (outcome.row.state.home) {
      const claimError = await claimLot(supabase, outcome.row);
      if (claimError) {
        const fresh = settle(row, Date.now());
        return NextResponse.json({
          ok: false,
          error: claimError,
          player: toPublic(fresh),
          homes: await listHomes(supabase),
        });
      }
    }
    await releaseOtherLots(supabase, outcome.row);
  }

  await persistRow(supabase, outcome.row);
  const nextHomes = outcome.houseChanged ? await listHomes(supabase) : homes;
  return NextResponse.json({ ok: true, player: toPublic(outcome.row), homes: nextHomes });
}
